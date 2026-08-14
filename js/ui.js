// ui.js
// Rendu de l'interface : illustration SVG du véhicule, fiche d'inspection,
// statistiques, réactions de Pasimal et flash info.

const UI = {
  // Références DOM (remplies au init)
  refs: {},

  init() {
    this.refs = {
      vehCounter: document.getElementById('vehCounter'),
      diffChip: document.getElementById('diffChip'),
      carSvg: document.getElementById('carSvg'),
      plate: document.getElementById('plate'),
      carTitle: document.getElementById('carTitle'),
      sheetNumber: document.getElementById('sheetNumber'),
      sheetBrand: document.getElementById('sheetBrand'),
      sheetYear: document.getElementById('sheetYear'),
      sheetMileage: document.getElementById('sheetMileage'),
      inspectionList: document.getElementById('inspectionList'),
      ownerComment: document.getElementById('ownerComment'),
      ownerBox: document.getElementById('ownerBox'),
      statMoney: document.getElementById('statMoney'),
      statScore: document.getElementById('statScore'),
      statVehicles: document.getElementById('statVehicles'),
      statGood: document.getElementById('statGood'),
      statBad: document.getElementById('statBad'),
      statStreak: document.getElementById('statStreak'),
      pasimalQuote: document.getElementById('pasimalQuote'),
      btnValidate: document.getElementById('btnValidate'),
      btnRefuse: document.getElementById('btnRefuse'),
      btnSave: document.getElementById('btnSave'),
      btnLogout: document.getElementById('btnLogout'),
      btnResume: document.getElementById('btnResume'),
      btnNewGame: document.getElementById('btnNewGame'),
      userChip: document.getElementById('userChip'),
      resumeOverlay: document.getElementById('resumeOverlay'),
      resumeSummary: document.getElementById('resumeSummary'),
      toast: document.getElementById('toast'),
      flashOverlay: document.getElementById('flashOverlay'),
      flashText: document.getElementById('flashText'),
      flashClose: document.getElementById('flashClose'),
    };
  },

  // ---------------------------------------------------------------
  // Profil connecté
  // ---------------------------------------------------------------
  setUser(user) {
    if (!user || !this.refs.userChip) return;
    const label = user.name || user.username || user.email || 'Connecté';
    this.refs.userChip.textContent = `👤 ${label}`;
    this.refs.userChip.classList.remove('hidden');
  },

  // ---------------------------------------------------------------
  // Toast discret
  // ---------------------------------------------------------------
  showToast(message) {
    if (!this.refs.toast) return;
    this.refs.toast.textContent = message;
    this.refs.toast.classList.remove('hidden');
    this.refs.toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.refs.toast.classList.remove('show');
      setTimeout(() => this.refs.toast.classList.add('hidden'), 300);
    }, 2500);
  },

  // ---------------------------------------------------------------
  // Écran de reprise (partie sauvegardée trouvée)
  // ---------------------------------------------------------------
  showResume(save) {
    Save.pendingSave = save;
    const s = save.state || {};
    const lines = [
      `🚗 ${s.vehicles || 0} véhicule(s) contrôlé(s)`,
      `💶 ${(s.money || 0).toLocaleString('fr-FR')} €`,
      `🏆 ${s.score || 0} points`,
    ];
    if (s.bestStreak) lines.push(`🔥 meilleure série ×${s.bestStreak}`);
    this.refs.resumeSummary.textContent = lines.join(' · ');
    this.refs.resumeOverlay.classList.remove('hidden');
  },

  hideResume() {
    this.refs.resumeOverlay.classList.add('hidden');
  },

  // ---------------------------------------------------------------
  // Rendu complet d'un véhicule
  // ---------------------------------------------------------------
  renderVehicle(vehicle, number, difficulty = 1) {
    this.refs.vehCounter.textContent = number;
    this.refs.carSvg.innerHTML = drawCarSVG(vehicle);
    this.refs.carSvg.classList.remove('car-drive-in');
    void this.refs.carSvg.offsetWidth; // relance l'animation
    this.refs.carSvg.classList.add('car-drive-in');

    this.refs.plate.textContent = vehicle.plate;
    this.refs.carTitle.textContent = `${vehicle.brand} ${vehicle.model}`;

    const specialLabel = vehicle.label ? ` — ${vehicle.label}` : '';
    this.refs.sheetNumber.textContent = `N° CT-${String(number).padStart(5, '0')}`;
    this.refs.sheetBrand.textContent = `${vehicle.brand} ${vehicle.model}${specialLabel}`;
    this.refs.sheetYear.textContent = vehicle.year;
    this.refs.sheetMileage.textContent = `${vehicle.mileage.toLocaleString('fr-FR')} km`;

    this.renderInspection(vehicle.lines, difficulty);

    if (vehicle.ownerComment) {
      this.refs.ownerBox.classList.add('visible');
      this.refs.ownerComment.textContent = vehicle.ownerComment;
    } else {
      this.refs.ownerBox.classList.remove('visible');
    }

    // Réinitialise l'état des boutons
    this.setControlsEnabled(true);
    this.refs.btnValidate.classList.remove('chosen');
    this.refs.btnRefuse.classList.remove('chosen');
    this.clearStamp();
  },

  // ---------------------------------------------------------------
  // Liste d'inspection (les indications dépendent de la difficulté)
  //  Débutant : couleurs + cartes rouges, tout est signalé
  //  Confirmé : seuls les avertissements restent visibles
  //  Vétéran  : aucune indication
  // ---------------------------------------------------------------
  renderInspection(lines, difficulty = 1) {
    const html = lines.map(line => {
      // Vétéran : texte brut, zéro indication
      if (difficulty >= 3) {
        return `<div class="inspection-line plain">
                  <span class="line-text">${line.text}</span>
                </div>`;
      }

      // Confirmé : uniquement les avertissements mineurs/majeurs
      if (difficulty === 2) {
        if (line.severity === SEV.MINEUR || line.severity === SEV.MAJEUR) {
          return `<div class="inspection-line warn">
                    <span class="line-icon">⚠️</span>
                    <span class="line-text">${line.text}</span>
                  </div>`;
        }
        return `<div class="inspection-line plain">
                  <span class="line-text">${line.text}</span>
                </div>`;
      }

      // Débutant : icônes + cartes colorées
      const icon = ICON_LABEL[line.icon] || { sym: 'ℹ️', cls: 'info' };
      let cls = icon.cls;
      if (line.severity >= SEV.CRITIQUE) cls = 'bad card-red';
      else if (line.severity === SEV.MAJEUR) cls = 'warn card-amber';
      else if (line.severity === SEV.MINEUR) cls = 'warn card-amber';
      else if (line.severity === SEV.OK) cls = 'ok card-ok';
      else cls = 'plain';

      return `<div class="inspection-line ${cls}">
                <span class="line-icon">${icon.sym}</span>
                <span class="line-text">${line.text}</span>
              </div>`;
    }).join('');
    this.refs.inspectionList.innerHTML = html;
  },

  // ---------------------------------------------------------------
  // Statistiques
  // ---------------------------------------------------------------
  updateStats(state) {
    this.refs.statMoney.textContent = `${state.money.toLocaleString('fr-FR')} €`;
    this.refs.statScore.textContent = state.score;
    this.refs.statVehicles.textContent = state.vehicles;
    this.refs.statGood.textContent = state.good;
    this.refs.statBad.textContent = state.bad;
    this.refs.statStreak.textContent = `×${state.streak}`;
    this.refs.diffChip.textContent = DIFF_LABEL[state.difficulty] || 'Débutant';
  },

  // ---------------------------------------------------------------
  // Verdict : tampon + message de Pasimal
  // ---------------------------------------------------------------
  showVerdict(vehicle, playerChoice, correct) {
    // Tampon sur la voiture
    const stamp = document.createElement('div');
    stamp.className = `stamp ${correct ? 'stamp-ok' : 'stamp-ko'}`;
    stamp.textContent = playerChoice === 'valider' ? 'VALIDÉ' : 'REFUSÉ';
    this.refs.carSvg.parentElement.appendChild(stamp);
    setTimeout(() => stamp.classList.add('show'), 50);

    // Surbrillance de la bonne réponse dans la liste
    this.highlightCorrect(vehicle);
  },

  highlightCorrect(vehicle) {
    const lines = document.querySelectorAll('.inspection-line');
    lines.forEach((el, i) => {
      const line = vehicle.lines[i];
      if (!line) return;
      if (line.severity >= 3) {
        el.classList.add('line-highlight-bad');
      } else if (line.severity === 2) {
        el.classList.add('line-highlight-warn');
      }
    });
  },

  clearStamp() {
    const stamps = this.refs.carSvg.parentElement.querySelectorAll('.stamp');
    stamps.forEach(s => s.remove());
    this.refs.carSvg.parentElement.classList.remove('shake');
  },

  setControlsEnabled(enabled) {
    this.refs.btnValidate.disabled = !enabled;
    this.refs.btnRefuse.disabled = !enabled;
  },

  // ---------------------------------------------------------------
  // Réaction de Pasimal
  // ---------------------------------------------------------------
  setPasimalQuote(text) {
    this.refs.pasimalQuote.textContent = text;
    this.refs.pasimalQuote.classList.remove('quote-pop');
    void this.refs.pasimalQuote.offsetWidth;
    this.refs.pasimalQuote.classList.add('quote-pop');
  },

  shakeCar() {
    this.refs.carSvg.parentElement.classList.add('shake');
  },

  // ---------------------------------------------------------------
  // Flash info (événements humoristiques)
  // ---------------------------------------------------------------
  showFlash(text) {
    this.refs.flashText.textContent = text;
    this.refs.flashOverlay.classList.add('show');
  },

  hideFlash() {
    this.refs.flashOverlay.classList.remove('show');
  },
};

// ---------------------------------------------------------------
// Labels d'icônes d'inspection
// ---------------------------------------------------------------
const ICON_LABEL = {
  ok: { sym: '✅', cls: 'ok' },
  warn: { sym: '⚠️', cls: 'warn' },
  bad: { sym: '❌', cls: 'bad' },
  info: { sym: 'ℹ️', cls: 'info' },
};

// ---------------------------------------------------------------
// Libellés de difficulté
// ---------------------------------------------------------------
const DIFF_LABEL = { 1: 'Débutant', 2: 'Confirmé', 3: 'Vétéran' };

// ===============================================================
// ILLUSTRATION SVG DU VÉHICULE
// ===============================================================

// Dimension du monde : largeur 420, hauteur 230, sol à y=195
const GROUND_Y = 195;
const WHEEL_R = 26;

function drawCarSVG(v) {
  const shape = BODY_SHAPES[v.body] || BODY_SHAPES.berline;
  const color = v.color || '#7f8c8d';
  const vis = v.visual || {};
  const parts = [];

  parts.push(`<svg viewBox="0 0 420 230" xmlns="http://www.w3.org/2000/svg">`);

  // ---- couche sol : ombre + flaques ----
  parts.push(`<ellipse cx="210" cy="${GROUND_Y + 14}" rx="170" ry="8" fill="rgba(0,0,0,0.35)"/>`);
  if (vis.oilLeak) parts.push(drawOilLeak(shape));
  if (vis.brakeLeak) parts.push(drawBrakeLeak(shape));
  if (vis.pipeLeak) parts.push(drawPipeLeak(shape));

  // ---- roues (avec leurs petits tracas personnels) ----
  const wFront = shape.wheels.find(w => w.pos === 'front') || shape.wheels[0];
  const wRear = shape.wheels.find(w => w.pos === 'rear') || shape.wheels[shape.wheels.length - 1];

  shape.wheels.forEach(w => {
    const isMissing = (vis.missingWheel === 'front' && w.pos === 'front') ||
                      (vis.missingWheel === 'rear' && w.pos === 'rear');
    if (isMissing) {
      parts.push(drawMissingWheel(w));
    } else if (vis.brouette && w.pos === 'front') {
      parts.push(drawBrouetteWheel(w));
    } else if (vis.wobblyWheel && w.pos === 'front') {
      parts.push(drawWheel(w.x, w.y, w.r));
      parts.push(`<path d="M ${w.x} ${w.y - w.r} q 8 -18 -6 -24" stroke="#c0392b" stroke-width="3" fill="none"/>`);
    } else {
      parts.push(drawWheel(w.x, w.y, w.r));
    }

    // pneus usés / disques / freins : sur la roue concernée
    if (w.pos === 'front') {
      if (vis.wearTire === 'front') parts.push(drawWornWheel(w));
      if (vis.discWarp === 'front') parts.push(drawDiscStatus(w, 'warp'));
      if (vis.discWear === 'front') parts.push(drawDiscStatus(w, 'wear'));
      if (vis.brakeX === 'front') parts.push(drawDiscStatus(w, 'x'));
      if (vis.brakeGlow === 'front') parts.push(drawDiscStatus(w, 'glow'));
      if (vis.clack === 'front') parts.push(drawClack(w));
    }
    if (w.pos === 'rear') {
      if (vis.wearTire === 'rear') parts.push(drawWornWheel(w));
      if (vis.discWarp === 'rear') parts.push(drawDiscStatus(w, 'warp'));
      if (vis.discWear === 'rear') parts.push(drawDiscStatus(w, 'wear'));
      if (vis.brakeX === 'rear') parts.push(drawDiscStatus(w, 'x'));
      if (vis.brakeGlow === 'rear') parts.push(drawDiscStatus(w, 'glow'));
    }
  });

  // dérapages / direction folle (traces au sol devant la roue avant)
  if (vis.steery === 'front') parts.push(drawDriftMarks(wFront, 0.7));
  if (vis.steerDrift === 'rear') parts.push(drawDriftMarks(wFront, 1, '#e74c3c'));
  if (vis.steerOff) parts.push(drawSteerOff(wFront));

  // ---- corps + cabine (le fond) ----
  parts.push(shape.body(color));
  parts.push(shape.details ? shape.details(color) : '');

  // rouille sur la carrosserie
  if (vis.rust) parts.push(drawRust(shape, vis.rustBig));

  // ---- phares ----
  if (vis.noHeadlight) {
    parts.push(`<path d="M ${shape.headlight.x - 10} ${shape.headlight.y - 10} l 20 20 m 0 -20 l -20 20" stroke="#666" stroke-width="3"/>`);
  } else if (!vis.deskLamp) {
    parts.push(`<circle cx="${shape.headlight.x}" cy="${shape.headlight.y}" r="6" fill="#ffeaa7" stroke="#d68910" stroke-width="2"/>`);
  }
  if (vis.noTaillight) {
    parts.push(`<circle cx="${shape.taillight.x}" cy="${shape.taillight.y}" r="5" fill="#3a3f45"/>`);
  } else {
    parts.push(`<circle cx="${shape.taillight.x}" cy="${shape.taillight.y}" r="5" fill="#c0392b"/>`);
  }

  // ---- accessoires PAR-DESSUS la carrosserie ----
  if (vis.v8) parts.push(drawV8(shape));
  if (vis.tractorEngine) parts.push(drawTractorEngine(shape));
  if (vis.exhaustHood) parts.push(drawExhaustHood(shape));
  if (vis.aileron) parts.push(drawAileron(shape));
  if (vis.deskLamp) parts.push(drawDeskLamp(shape));
  if (vis.smoke) parts.push(drawTailSmoke(shape));
  if (vis.engineShake) parts.push(drawEngineShake(shape));
  if (vis.pray) parts.push(drawPray(shape));
  if (vis.rope) parts.push(drawRope(shape));
  if (vis.tape) parts.push(drawTape(shape));
  if (vis.broom) parts.push(drawBroom(shape));
  if (vis.fan) parts.push(drawFan(shape, vis.miniFan));
  if (vis.steeringWheels) parts.push(drawSteeringWheels(shape));
  if (vis.horn) parts.push(drawHorn(shape));
  if (vis.coilSprings) parts.push(drawCoilSprings(shape));
  if (vis.woodPedal) parts.push(drawWoodPedal(shape));

  parts.push(`</svg>`);
  return parts.join('');
}

// ---------------------------------------------------------------
// Roue standard
// ---------------------------------------------------------------
function drawWheel(cx, cy, r) {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#2c3e50" stroke="#111" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="#95a5a6" stroke="#555" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.15}" fill="#333"/>
    <line x1="${cx - r * 0.5}" y1="${cy}" x2="${cx + r * 0.5}" y2="${cy}" stroke="#555" stroke-width="2"/>
    <line x1="${cx}" y1="${cy - r * 0.5}" x2="${cx}" y2="${cy + r * 0.5}" stroke="#555" stroke-width="2"/>
  </g>`;
}

function drawBrouetteWheel(w) {
  return `<g>
    <circle cx="${w.x}" cy="${w.y + 4}" r="${w.r * 0.55}" fill="#a0522d" stroke="#5d2e0b" stroke-width="3"/>
    <circle cx="${w.x}" cy="${w.y + 4}" r="${w.r * 0.28}" fill="#d2b48c"/>
    <text x="${w.x}" y="${w.y - 14}" font-size="11" text-anchor="middle" fill="#e67e22" font-weight="bold">?!</text>
  </g>`;
}

function drawMissingWheel(w) {
  // roue absente : cale + marquage rouge
  return `<g>
    <rect x="${w.x - 8}" y="${GROUND_Y + 2}" width="16" height="10" rx="2" fill="#666" transform="rotate(-6 ${w.x} ${GROUND_Y + 6})"/>
    <path d="M ${w.x} ${w.y - w.r - 8} l 8 14 h -16 z" fill="#e74c3c"/>
  </g>`;
}

// ---- pneus usés : bande de roulement lisse + marquage ----
function drawWornWheel(w) {
  return `<g opacity="0.95">
    <path d="M ${w.x - w.r} ${w.y} A ${w.r} ${w.r} 0 0 1 ${w.x + w.r} ${w.y}" fill="none" stroke="#c08a3e" stroke-width="3"/>
    <path d="M ${w.x - w.r * 0.75} ${w.y - w.r * 0.6} l -2 -8 M ${w.x + w.r * 0.75} ${w.y - w.r * 0.6} l 2 -8" stroke="#eee" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

// ---- disque voilé / plaquettes usées / freins KO ----
function drawDiscStatus(w, kind) {
  const cx = w.x, cy = w.y, r = w.r * 0.55;
  let inner = '';
  if (kind === 'warp') {
    inner = `<path d="M ${cx - r} ${cy} q ${r * 0.5} ${-r * 0.7} ${r * 1.2} 0" fill="none" stroke="#f39c12" stroke-width="3"/>`;
  } else if (kind === 'wear') {
    inner = `<rect x="${cx - r}" y="${cy - 2.5}" width="${r * 2}" height="5" fill="#f39c12" opacity="0.9"/>`;
  } else if (kind === 'x') {
    inner = `<path d="M ${cx - 9} ${cy - 9} L ${cx + 9} ${cy + 9} M ${cx + 9} ${cy - 9} L ${cx - 9} ${cy + 9}" stroke="#e74c3c" stroke-width="5" stroke-linecap="round"/>`;
  } else if (kind === 'glow') {
    inner = `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#ffd700" opacity="0.5">
      <animate attributeName="opacity" values="0.5;0.9;0.5" dur="1.1s" repeatCount="indefinite"/></circle>`;
  }
  return `<g>${inner}</g>`;
}

// ---- traces de dérapage / direction folle ----
function drawDriftMarks(w, scale = 1, col = '#c0392b') {
  const off = w.r * 1.1;
  return `<g fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" opacity="0.8">
    <path d="M ${w.x + off} ${w.y - 4} q ${14 * scale} -4 ${20 * scale} 6"/>
    <path d="M ${w.x + off - 2} ${w.y + 6} q ${12 * scale} 2 ${18 * scale} -6"/>
  </g>`;
}

// ---- volant qui ne commande plus : volant détaché + clé ----
function drawSteerOff(w) {
  const x = w.x + w.r + 12, y = w.y - w.r - 10;
  return `<g>
    <circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#c0392b" stroke-width="3"/>
    <circle cx="${x}" cy="${y}" r="2.5" fill="#c0392b"/>
    <line x1="${x}" y1="0" x2="${x}" y2="${w.y}" stroke="#888" stroke-width="2" stroke-dasharray="4 3"/>
  </g>`;
}

// ---- cardan qui claque : petits impacts ----
function drawClack(w) {
  const x = w.x + w.r + 2;
  return `<g>
    <path d="M ${x} ${w.y - 12} l 14 -14 M ${x + 2} ${w.y - 8} l 3 -18" stroke="#f1c40f" stroke-width="3" fill="none"/>
    <text x="${x + 18}" y="${w.y - 16}" font-size="11" font-weight="bold" fill="#f1c40f">CLAC!</text>
  </g>`;
}

// ---- flaques ----
function drawOilLeak(shape) {
  const x = shape.hood.x + 34;
  return `<g>
    <ellipse cx="${x}" cy="${GROUND_Y + 9}" rx="34" ry="7" fill="#14171c" opacity="0.9"/>
    <ellipse cx="${x + 10}" cy="${GROUND_Y + 12}" rx="12" ry="3.5" fill="#0d0f12"/>
    <ellipse cx="${x - 12}" cy="${GROUND_Y + 11}" rx="8" ry="3" fill="#0d0f12"/>
  </g>`;
}
function drawBrakeLeak(shape) {
  const x = shape.hood.x + 16;
  return `<g>
    <ellipse cx="${x}" cy="${GROUND_Y + 9}" rx="22" ry="5" fill="#6d2323" opacity="0.55"/>
    <ellipse cx="${x + 8}" cy="${GROUND_Y + 11}" rx="11" ry="3.5" fill="#a93226" opacity="0.8"/>
    <path d="M ${x - 4} 150 q 4 10 8 34 M ${x + 6} 150 q -3 10 -4 36" stroke="#a93226" stroke-width="3" fill="none"/>
  </g>`;
}
function drawPipeLeak(shape) {
  const x = shape.taillight.x - 6;
  return `<g>
    <ellipse cx="${x}" cy="${GROUND_Y + 8}" rx="16" ry="4" fill="#1f4f2c" opacity="0.5"/>
    <path d="M ${x} 142 q 2 8 0 46" stroke="#2e7d4f" stroke-width="2.5" fill="none" stroke-dasharray="3 3"/>
  </g>`;
}

// ---------------------------------------------------------------
// Moteur V8 / V12 visible (bloc moteur qui dépasse du capot)
// ---------------------------------------------------------------
function drawV8(shape) {
  const hx = shape.hood.x, hy = shape.hood.y;
  return `<g>
    <rect x="${hx}" y="${hy - 12}" width="52" height="26" rx="4" fill="#444" stroke="#222" stroke-width="2"/>
    <rect x="${hx + 4}" y="${hy - 8}" width="44" height="8" rx="2" fill="#666"/>
    <text x="${hx + 26}" y="${hy + 10}" font-size="14" text-anchor="middle" fill="#ffd700" font-weight="bold">V8</text>
    <rect x="${hx + 2}" y="${hy - 18}" width="10" height="8" rx="2" fill="#666"/>
    <rect x="${hx + 40}" y="${hy - 18}" width="10" height="8" rx="2" fill="#666"/>
  </g>`;
}

// Moteur de tracteur (vert, verni)
function drawTractorEngine(shape) {
  const hx = shape.hood.x - 6;
  return `<g>
    <rect x="${hx}" y="${shape.hood.y - 4}" width="44" height="18" rx="3" fill="#27ae60" stroke="#14532d" stroke-width="2"/>
    <text x="${hx + 22}" y="${shape.hood.y + 7}" font-size="9" text-anchor="middle" fill="#fff" font-weight="bold">DIESEL</text>
  </g>`;
}

// Échappement qui sort du capot
function drawExhaustHood(shape) {
  const hx = shape.hood.x, hy = shape.hood.y;
  return `<g>
    <rect x="${hx + 30}" y="${hy - 34}" width="12" height="30" rx="5" fill="#888" stroke="#444" stroke-width="2"/>
    <circle cx="${hx + 36}" cy="${hy - 44}" r="5" fill="#ddd" opacity="0.7"/>
    <circle cx="${hx + 30}" cy="${hy - 54}" r="7" fill="#ccc" opacity="0.5"/>
    <circle cx="${hx + 40}" cy="${hy - 62}" r="9" fill="#bbb" opacity="0.35"/>
  </g>`;
}

// Fumée à l'échappement arrière
function drawTailSmoke(shape) {
  const x = shape.taillight.x - 8, y = shape.taillight.y + 6;
  return `<g>
    <rect x="${x}" y="${y}" width="12" height="16" rx="3" fill="#555" stroke="#333" stroke-width="2"/>
    <circle cx="${x}" cy="${y - 8}" r="5" fill="#999" opacity="0.7"/>
    <circle cx="${x + 7}" cy="${y - 18}" r="7" fill="#aaa" opacity="0.5"/>
    <circle cx="${x - 2}" cy="${y - 30}" r="9" fill="#bbb" opacity="0.32"/>
  </g>`;
}

// Aileron GT géant
function drawAileron(shape) {
  const cx = shape.cabin.x, cy = shape.cabin.y;
  return `<g>
    <rect x="${cx - 30}" y="${cy - 34}" width="110" height="10" rx="4" fill="#c0392b" stroke="#7a1d12" stroke-width="2"/>
    <rect x="${cx - 16}" y="${cy - 28}" width="6" height="12" fill="#444"/>
    <rect x="${cx + 40}" y="${cy - 28}" width="6" height="12" fill="#444"/>
  </g>`;
}

// Phare remplacé par une lampe de bureau
function drawDeskLamp(shape) {
  const hx = shape.headlight.x, hy = shape.headlight.y;
  return `<g>
    <rect x="${hx - 2}" y="${hy}" width="5" height="20" fill="#888" transform="rotate(-8 ${hx} ${hy + 10})"/>
    <path d="M ${hx + 14} ${hy - 2} L ${hx - 14} ${hy - 2} L ${hx - 6} ${hy + 6} L ${hx + 6} ${hy + 6} Z" fill="#f1c40f" stroke="#b7950b" stroke-width="2"/>
    <line x1="${hx}" y1="${hy + 20}" x2="${hx + 6}" y2="${hy - 2}" stroke="#888" stroke-width="3"/>
  </g>`;
}

// Klaxon remplacé par une corne de brume
function drawHorn(shape) {
  const cx = shape.cabin.x - 34, cy = shape.cabin.y - 12;
  return `<g transform="translate(${cx},${cy})">
    <rect x="4" y="-2" width="20" height="8" rx="3" fill="#666" stroke="#333" stroke-width="1.5"/>
    <path d="M24 -2 L46 4 L24 10 Z" fill="#f1c40f" stroke="#b7950b" stroke-width="2"/>
    <text x="18" y="-10" font-size="10" font-weight="bold" fill="#f1c40f">TUUUT!</text>
  </g>`;
}

// Trois volants empilés sur le tableau de bord
function drawSteeringWheels(shape) {
  let out = '';
  for (let i = 0; i < 3; i++) {
    const x = shape.cabin.x + 14 + i * 13;
    const y = shape.cabin.y - 18;
    out += `<g transform="translate(${x},${y})">
      <circle r="8" fill="none" stroke="#333" stroke-width="3"/>
      <circle r="2.5" fill="#333"/>
      <line x1="-8" y1="0" x2="8" y2="0" stroke="#333" stroke-width="3"/>
      <line x1="0" y1="-8" x2="0" y2="8" stroke="#333" stroke-width="3"/>
      <rect x="-2" y="6" width="4" height="7" fill="#555"/>
    </g>`;
  }
  return `<g>${out}</g>`;
}

// Ressorts de lit en guise de suspension
function drawCoilSprings(shape) {
  const w1 = shape.wheels[0], w2 = shape.wheels[shape.wheels.length - 1];
  const spring = (cx) => `<path d="M ${cx} 168 q 7 -16 14 0 q 7 -16 14 0 q 7 -16 14 0" fill="none" stroke="#d8dbe0" stroke-width="4" stroke-linecap="round"/>`;
  return `<g>${spring(w1.x - 14)}${spring(w2.x - 14)}</g>`;
}

// Pédale d'accélérateur en bois
function drawWoodPedal(shape) {
  const x = shape.cabin.x - 34;
  return `<g>
    <rect x="${x}" y="162" width="30" height="9" rx="2" fill="#a8793b" stroke="#6e4d1f" stroke-width="2"/>
    <line x1="${x + 8}" y1="162" x2="${x + 8}" y2="171" stroke="#6e4d1f"/>
    <line x1="${x + 15}" y1="162" x2="${x + 15}" y2="171" stroke="#6e4d1f"/>
    <line x1="${x + 22}" y1="162" x2="${x + 22}" y2="171" stroke="#6e4d1f"/>
    <text x="${x + 15}" y="157" font-size="9" text-anchor="middle" fill="#a8793b">bois</text>
  </g>`;
}

// Ficelle reliée à la vitre pour le frein à main
function drawRope(shape) {
  const x1 = shape.cabin.x + 46, y1 = shape.cabin.y + 8;
  const x2 = shape.taillight.x - 12, y2 = 138;
  return `<path d="M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 + 18} ${x2} ${y2}" stroke="#d4a017" stroke-width="2.5" fill="none" stroke-dasharray="4 2"/>`;
}

// Portière maintenue par de l'adhésif (bec en croix)
function drawTape(shape) {
  const x = shape.cabin.x - 8, y = shape.cabin.y + 40;
  return `<g opacity="0.9">
    <path d="M ${x - 20} ${y - 20} L ${x + 20} ${y + 20} M ${x + 20} ${y - 20} L ${x - 20} ${y + 20}" stroke="#e2d7b4" stroke-width="11" opacity="0.85"/>
    <path d="M ${x - 20} ${y - 20} L ${x + 20} ${y + 20} M ${x + 20} ${y - 20} L ${x - 20} ${y + 20}" stroke="#8d8570" stroke-width="1" opacity="0.5"/>
  </g>`;
}

// Manche à balai en guise de volant (dépasse de la vitre)
function drawBroom(shape) {
  const x = shape.cabin.x - 2, y = shape.cabin.y + 2;
  return `<g transform="rotate(18 ${x} ${y})">
    <rect x="${x}" y="${y - 3}" width="92" height="6" rx="3" fill="#c9a06c" stroke="#8b6a3b" stroke-width="2"/>
    <path d="M ${x} ${y - 3} L ${x - 14} ${y + 2} L ${x - 6} ${y + 12} L ${x + 8} ${y + 6} Z" fill="#7fbf4d" stroke="#4c7a28" stroke-width="2"/>
  </g>`;
}

// Ventilateur de bureau en climatisation
function drawFan(shape, mini) {
  const r = mini ? 8 : 11;
  const x = shape.cabin.x - 8, y = shape.cabin.y - r - 10;
  return `<g>
    <line x1="${x}" y1="${y - r}" x2="${x}" y2="${shape.cabin.y - 2}" stroke="#666" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#e8e8e8" stroke="#666" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="2.5" fill="#444"/>
    <path d="M ${x} ${y - r + 2} q 6 4 1 7 q -5 -1 -1 -7 Z" fill="#888"/>
    <path d="M ${x - r + 2} ${y} q -1 -7 6 -2 q -1 5 -6 2 Z" fill="#888"/>
    <path d="M ${x + r - 2} ${y} q 1 -7 -6 -2 q 1 5 6 2 Z" fill="#888"/>
  </g>`;
}

// Moteur qui danse (support cassé)
function drawEngineShake(shape) {
  const hx = shape.hood.x + 46, hy = shape.hood.y - 8;
  return `<g fill="none" stroke="#e67e22" stroke-width="2.5" stroke-linecap="round">
    <path d="M ${hx} ${hy} q 8 -8 16 0"/>
    <path d="M ${hx} ${hy + 7} q 10 7 20 0"/>
  </g>`;
}

// Petit geste désespéré quand la courroie est d'origine
function drawPray(shape) {
  return `<text x="${shape.cabin.x - 62}" y="${shape.cabin.y + 14}" font-size="18" opacity="0.95">🙏</text>`;
}

// Rouille
function drawRust(shape, big) {
  const y = 156;
  const blobs = big
    ? `<ellipse cx="140" cy="${y - 6}" rx="30" ry="9" fill="#8c4a1f" opacity="0.85"/>
       <ellipse cx="220" cy="${y}" rx="38" ry="10" fill="#7a3d16" opacity="0.9"/>
       <ellipse cx="310" cy="${y - 4}" rx="26" ry="8" fill="#8c4a1f" opacity="0.85"/>
       <circle cx="170" cy="${y - 10}" r="5" fill="#5f3010" opacity="0.9"/>`
    : `<ellipse cx="165" cy="${y - 4}" rx="16" ry="5" fill="#9a5b25" opacity="0.7"/>
       <ellipse cx="260" cy="${y - 2}" rx="14" ry="5" fill="#9a5b25" opacity="0.7"/>
       <circle cx="195" cy="${y - 6}" r="4" fill="#7a3d16" opacity="0.8"/>`;
  return `<g>${blobs}</g>`;
}

// ===============================================================
// LES CARROSSERIES
// ===============================================================
const BODY_SHAPES = {
  berline: {
    wheels: [
      { x: 95, y: GROUND_Y - 6, r: WHEEL_R, pos: 'front' },
      { x: 325, y: GROUND_Y - 6, r: WHEEL_R, pos: 'rear' },
    ],
    hood: { x: 55, y: 130 },
    headlight: { x: 60, y: 128 },
    taillight: { x: 362, y: 128 },
    cabin: { x: 180, y: 80 },
    body(color) {
      return `<path d="M48 150 L48 115 Q48 95 70 95 L350 95 Q372 95 372 115 L372 150 Q372 166 352 166 L68 166 Q48 166 48 150 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M128 95 L145 52 Q150 42 168 42 L258 42 Q276 42 280 56 L298 95 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M140 92 L152 58 Q155 52 168 52 L224 52 Q236 52 239 60 L252 92 Z" fill="#b8d4e3"/>
      <path d="M244 92 L252 62 Q255 56 262 56 L282 56 Q290 56 292 62 L296 92 Z" fill="#b8d4e3"/>`;
    },
    details(color) {
      return `<line x1="230" y1="52" x2="225" y2="160" stroke="#1a1a1a" stroke-width="2" opacity="0.3"/>`;
    },
  },

  citadine: {
    wheels: [
      { x: 85, y: GROUND_Y - 6, r: WHEEL_R, pos: 'front' },
      { x: 335, y: GROUND_Y - 6, r: WHEEL_R, pos: 'rear' },
    ],
    hood: { x: 62, y: 125 },
    headlight: { x: 66, y: 126 },
    taillight: { x: 358, y: 126 },
    cabin: { x: 195, y: 70 },
    body(color) {
      return `<path d="M55 148 L55 115 Q55 98 75 98 L345 98 Q365 98 365 115 L365 148 Q365 164 345 164 L75 164 Q55 164 55 148 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M120 98 L138 55 Q143 45 162 45 L252 45 Q270 45 276 58 L292 98 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M132 95 L146 62 Q149 55 162 55 L220 55 Q232 55 236 62 L248 95 Z" fill="#b8d4e3"/>
      <path d="M240 95 L250 64 Q253 58 260 58 L278 58 Q287 58 289 64 L292 95 Z" fill="#b8d4e3"/>`;
    },
    details(color) {
      return `<line x1="240" y1="56" x2="236" y2="158" stroke="#1a1a1a" stroke-width="2" opacity="0.3"/>`;
    },
  },

  utilitaire: {
    wheels: [
      { x: 100, y: GROUND_Y - 6, r: WHEEL_R, pos: 'front' },
      { x: 330, y: GROUND_Y - 6, r: WHEEL_R, pos: 'rear' },
    ],
    hood: { x: 55, y: 110 },
    headlight: { x: 62, y: 118 },
    taillight: { x: 362, y: 118 },
    cabin: { x: 210, y: 60 },
    body(color) {
      return `<path d="M50 150 L50 70 Q50 55 70 55 L250 55 L250 42 Q250 34 262 34 L300 34 Q318 34 326 50 L352 70 Q366 78 366 96 L366 150 Q366 164 348 164 L68 164 Q50 164 50 150 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M248 60 L262 46 Q272 38 286 38 L322 38 Q338 38 342 52 L352 70 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M256 64 L268 50 Q276 44 286 44 L320 44 Q332 44 335 54 L344 68 Z" fill="#b8d4e3"/>`;
    },
    details(color) {
      return `<line x1="210" y1="60" x2="210" y2="158" stroke="#1a1a1a" stroke-width="2" opacity="0.3"/>
              <line x1="110" y1="70" x2="110" y2="158" stroke="#1a1a1a" stroke-width="2" opacity="0.15"/>`;
    },
  },

  sport: {
    wheels: [
      { x: 100, y: GROUND_Y - 6, r: WHEEL_R, pos: 'front' },
      { x: 320, y: GROUND_Y - 6, r: WHEEL_R, pos: 'rear' },
    ],
    hood: { x: 60, y: 138 },
    headlight: { x: 66, y: 136 },
    taillight: { x: 358, y: 136 },
    cabin: { x: 185, y: 96 },
    body(color) {
      return `<path d="M55 152 L55 125 Q55 108 78 108 L342 108 Q360 108 364 125 L364 152 Q364 166 344 166 L76 166 Q55 166 55 152 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M150 108 L162 82 Q167 74 182 74 L228 74 Q243 74 248 82 L260 108 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M158 106 L168 84 Q171 78 182 78 L224 78 Q234 78 238 84 L248 106 Z" fill="#b8d4e3"/>`;
    },
    details(color) {
      return `<path d="M362 126 L382 116 L382 128 Z" fill="#c0392b" stroke="#7a1d12" stroke-width="1"/>`;
    },
  },

  limousine: {
    wheels: [
      { x: 85, y: GROUND_Y - 6, r: WHEEL_R, pos: 'front' },
      { x: 170, y: GROUND_Y - 6, r: WHEEL_R, pos: 'mid' },
      { x: 340, y: GROUND_Y - 6, r: WHEEL_R, pos: 'rear' },
    ],
    hood: { x: 55, y: 128 },
    headlight: { x: 62, y: 128 },
    taillight: { x: 362, y: 128 },
    cabin: { x: 200, y: 78 },
    body(color) {
      return `<path d="M42 150 L42 112 Q42 95 65 95 L355 95 Q378 95 378 112 L378 150 Q378 166 358 166 L62 166 Q42 166 42 150 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M150 95 L162 58 Q166 48 182 48 L240 48 Q256 48 260 58 L272 95 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M158 92 L168 62 Q171 54 182 54 L232 54 Q242 54 246 62 L258 92 Z" fill="#b8d4e3"/>
      <rect x="150" y="72" width="80" height="4" rx="2" fill="rgba(0,0,0,0.25)"/>`;
    },
    details(color) {
      return `<line x1="240" y1="54" x2="235" y2="160" stroke="#1a1a1a" stroke-width="2" opacity="0.3"/>`;
    },
  },

  tracteur: {
    wheels: [
      { x: 90, y: GROUND_Y - 2, r: 20, pos: 'front' },
      { x: 300, y: GROUND_Y - 14, r: 42, pos: 'rear' },
    ],
    hood: { x: 50, y: 128 },
    headlight: { x: 58, y: 128 },
    taillight: { x: 330, y: 140 },
    cabin: { x: 230, y: 62 },
    body(color) {
      return `<path d="M55 145 L55 115 Q55 100 72 100 L140 100 L140 62 Q140 50 155 50 L245 50 Q260 50 260 62 L260 145 Z"
              fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <path d="M120 100 L120 70 Q120 58 135 58 L245 58 L245 100 Z" fill="${color}" stroke="#1a1a1a" stroke-width="2"/>
      <rect x="130" y="66" width="100" height="26" rx="4" fill="#b8d4e3"/>
      <rect x="160" y="108" width="10" height="42" rx="3" fill="#666"/>
      <circle cx="165" cy="108" r="5" fill="#333"/>`;
    },
    details(color) {
      return `<line x1="245" y1="60" x2="245" y2="140" stroke="#1a1a1a" stroke-width="2" opacity="0.25"/>`;
    },
  },

  caddie: {
    wheels: [
      { x: 90, y: GROUND_Y - 4, r: 14, pos: 'front' },
      { x: 130, y: GROUND_Y - 4, r: 14, pos: 'front2' },
      { x: 290, y: GROUND_Y - 4, r: 14, pos: 'rear' },
      { x: 330, y: GROUND_Y - 4, r: 14, pos: 'rear2' },
    ],
    hood: { x: 130, y: 70 },
    headlight: { x: 100, y: 150 },
    taillight: { x: 340, y: 150 },
    cabin: { x: 210, y: 60 },
    body(color) {
      return `<path d="M110 62 L130 120 L300 120 L320 62 Z" fill="#95a5a6" stroke="#4a5560" stroke-width="2"/>
      <path d="M110 62 L100 50 L108 42 L130 58 Z" fill="#95a5a6" stroke="#4a5560" stroke-width="2"/>
      <line x1="140" y1="120" x2="290" y2="120" stroke="#4a5560" stroke-width="3"/>
      <path d="M120 62 L140 118 M170 62 L180 118 M230 62 L228 118 M290 62 L282 118" stroke="#4a5560" stroke-width="2"/>
      <path d="M100 50 Q95 30 78 26 M80 30 Q95 34 100 46" stroke="#4a5560" stroke-width="4" fill="none"/>
      <rect x="120" y="120" width="170" height="40" rx="6" fill="#7f8c8d" stroke="#4a5560" stroke-width="2"/>`;
    },
    details(color) {
      return `<text x="210" y="70" font-size="12" text-anchor="middle" fill="#fff" font-weight="bold">MOTEUR</text>`;
    },
  },
};
