// defects.js
// Toutes les données des contrôles : lignes OK, défauts (mineur/majeur/critique),
// modifications absurdes, lignes "bruit" (info inutiles) et le calcul du verdict.

// ---------------------------------------------------------------
// Sévérités (utilisées pour la décision cachée du jeu)
//  mineur  -> n'empêche jamais la validation
//  majeur  -> 1 seul passe encore ; 2 ou + => refus
//  critique/absurde -> entraîne toujours un refus
// ---------------------------------------------------------------
const SEV = { OK: 0, MINEUR: 1, MAJEUR: 2, CRITIQUE: 3, ABSURDE: 4 };

// Icônes affichées selon la sévérité
const ICON = { OK: 'ok', MINEUR: 'warn', MAJEUR: 'warn', CRITIQUE: 'bad', ABSURDE: 'bad', INFO: 'info' };

// ---------------------------------------------------------------
// Lignes OK (aucun défaut)
// ---------------------------------------------------------------
const OK_LINES = [
  { text: 'Freins : corrects', severity: SEV.OK },
  { text: 'Pneus : bonne usure', severity: SEV.OK },
  { text: 'Éclairage : complet', severity: SEV.OK },
  { text: 'Pollution : normale', severity: SEV.OK },
  { text: 'Carrosserie : saine', severity: SEV.OK },
  { text: 'Direction : réactive', severity: SEV.OK },
  { text: 'Suspension : ferme', severity: SEV.OK },
  { text: 'Moteur : tourne rond', severity: SEV.OK },
  { text: 'Freinage : efficace', severity: SEV.OK },
  { text: 'Émissions : conformes', severity: SEV.OK },
  { text: 'Pneus : 5 mm de gomme', severity: SEV.OK },
  { text: 'Éclairage : rien à signaler', severity: SEV.OK },
];

// ---------------------------------------------------------------
// Défauts mineurs (⚠️ mais ne font pas échouer)
// ---------------------------------------------------------------
const DEFECTS_MINEUR = [
  { text: 'Pneus arrière légèrement usés', severity: SEV.MINEUR },
  { text: 'Rayure sur le pare-chocs avant', severity: SEV.MINEUR },
  { text: 'Peinture écaillée sur le capot', severity: SEV.MINEUR },
  { text: 'Rétroviseur côté passager fêlé', severity: SEV.MINEUR },
  { text: 'Amortisseur arrière droit un peu mou', severity: SEV.MINEUR },
  { text: 'Légère fumée au démarrage à froid', severity: SEV.MINEUR },
  { text: 'Silencieux percé (il chante)', severity: SEV.MINEUR },
  { text: 'Crevaison lente sur la roue de secours', severity: SEV.MINEUR },
  { text: 'Tapis de sol usé au niveau des pédales', severity: SEV.MINEUR },
  { text: 'Petite vibration du tableau de bord', severity: SEV.MINEUR },
  { text: 'Autocollant « J\'aime ma Twingo » à moitié décollé', severity: SEV.MINEUR },
  { text: 'Garniture de pavillon qui pend un peu', severity: SEV.MINEUR },
];

// ---------------------------------------------------------------
// Défauts majeurs (⚠️ 1 seul passe encore, 2 ou + => refus)
// ---------------------------------------------------------------
const DEFECTS_MAJEUR = [
  { text: 'Pneus avant usés à 94 %', severity: SEV.MAJEUR, visual: { wearTire: 'front' } },
  { text: 'Disque de frein avant voilé', severity: SEV.MAJEUR, visual: { discWarp: 'front' } },
  { text: 'Plaquettes de frein très usées', severity: SEV.MAJEUR, visual: { discWear: 'front' } },
  { text: 'Fuite d\'huile légère sous le moteur', severity: SEV.MAJEUR, visual: { oilLeak: true } },
  { text: 'Corrosion naissante sur les bas de caisse', severity: SEV.MAJEUR, visual: { rust: true } },
  { text: 'Jeu anormal dans la direction', severity: SEV.MAJEUR, visual: { steery: 'front' } },
  { text: 'Cardan avant qui claque en virage', severity: SEV.MAJEUR, visual: { clack: 'front' } },
  { text: 'Fumée noire au démarrage', severity: SEV.MAJEUR, visual: { smoke: true } },
  { text: 'Feu stop droit : éteint', severity: SEV.MAJEUR, visual: { noTaillight: true } },
  { text: 'Suspension avant droite affaissée', severity: SEV.MAJEUR, visual: { sag: 'front' } },
  { text: 'Courroie de distribution d\'origine (on prie)', severity: SEV.MAJEUR, visual: { pray: true } },
  { text: 'Échappement : fuite au niveau du collecteur', severity: SEV.MAJEUR, visual: { pipeLeak: true } },
];

// ---------------------------------------------------------------
// Défauts critiques (❌ => refus assuré)
// ---------------------------------------------------------------
const DEFECTS_CRITIQUE = [
  { text: 'Pneu avant gauche : absent', severity: SEV.CRITIQUE, visual: { missingWheel: 'front' } },
  { text: 'Freins : aucun freinage à l\'avant', severity: SEV.CRITIQUE, visual: { brakeX: 'front' } },
  { text: 'Phare gauche : absent', severity: SEV.CRITIQUE, visual: { noHeadlight: true } },
  { text: 'Direction : tendance à partir toute seule à droite', severity: SEV.CRITIQUE, visual: { steerDrift: 'rear' } },
  { text: 'Fuite de liquide de frein', severity: SEV.CRITIQUE, visual: { brakeLeak: true } },
  { text: 'Support moteur cassé (le moteur danse)', severity: SEV.CRITIQUE, visual: { engineShake: true } },
  { text: 'Roue avant droite : ne tient plus que par l\'axe', severity: SEV.CRITIQUE, visual: { wobblyWheel: true } },
  { text: 'Châssis : tôle oxydée traversante', severity: SEV.CRITIQUE, visual: { rust: true, rustBig: true } },
  { text: 'Frein à main : ne tient que sur les chapeaux', severity: SEV.CRITIQUE, visual: { brakeGlow: 'rear' } },
  { text: 'Le volant ne commande plus les roues', severity: SEV.CRITIQUE, visual: { steerOff: true } },
];

// ---------------------------------------------------------------
// Modifications absurdes (❌ => refus, l'humour avant tout)
// ---------------------------------------------------------------
const DEFECTS_ABSURDE = [
  { text: 'Roue avant droite remplacée par une roue de brouette', severity: SEV.ABSURDE, visual: { brouette: true } },
  { text: 'Klaxon remplacé par une corne de brume', severity: SEV.ABSURDE, visual: { horn: true } },
  { text: 'Phare remplacé par une lampe de bureau', severity: SEV.ABSURDE, visual: { deskLamp: true } },
  { text: 'Moteur V12 dans une Twingo (le coffre est parti)', severity: SEV.ABSURDE, visual: { v8: true } },
  { text: 'Échappement qui sort du capot', severity: SEV.ABSURDE, visual: { exhaustHood: true } },
  { text: 'Aileron GT de 2 mètres fixé au scotch', severity: SEV.ABSURDE, visual: { aileron: true } },
  { text: 'Trois volants (au cas où)', severity: SEV.ABSURDE, visual: { steeringWheels: true } },
  { text: 'Suspension par ressorts de lit', severity: SEV.ABSURDE, visual: { coilSprings: true } },
  { text: 'Pédale d\'accélérateur en bois de palette', severity: SEV.ABSURDE, visual: { woodPedal: true } },
  { text: 'Frein à main relié à une ficelle qui passe par la vitre', severity: SEV.ABSURDE, visual: { rope: true } },
  { text: 'Moteur de tracteur boulonné en travers', severity: SEV.ABSURDE, visual: { v8: true, tractorEngine: true } },
  { text: 'Portière passager maintenue par du scotch industriel', severity: SEV.ABSURDE, visual: { tape: true } },
  { text: 'Volant remplacé par un manche à balai', severity: SEV.ABSURDE, visual: { broom: true } },
  { text: 'Un ventilateur de bureau en guise de climatisation', severity: SEV.ABSURDE, visual: { fan: true } },
  { text: 'Soufflage de lave-glace remplacé par un mini-ventilo', severity: SEV.ABSURDE, visual: { fan: true, miniFan: true } },
];

// ---------------------------------------------------------------
// Lignes "bruit" : infos inutiles qui n'affectent pas le verdict
// (servent à noyer l'information à difficulté élevée)
// ---------------------------------------------------------------
const NOISE_LINES = [
  'Le propriétaire a un porte-clés en forme de cochon',
  'Il y a un sac de pommes de terre sur la banquette arrière',
  'L\'autoradio joue encore la même chanson depuis 2003',
  'Odeur de kebab et d\'espoir à l\'intérieur',
  'Un coussin « massage lombaire » sur le siège conducteur',
  'Des tickets de péage de 2015 dans la boîte à gants',
  'Le rétroviseur intérieur est décoré de plumes',
  'Le coffre contient 3 pneus, dont un de tracteur',
  'Une enceinte Bluetooth collée au plafond',
  'Un bouquet de fleurs séchées sur le tableau de bord',
  'L\'odeur du désodorisant « Forêt de pin » est envahissante',
  'Un aimant « J\'aime mon garagiste » sur la portière',
];

// ---------------------------------------------------------------
// Catalogue officiel des points de contrôle (voir ct_points.js).
// Fusionné dans les pools pour couvrir TOUS les points, avec variantes.
// ---------------------------------------------------------------
function buildCtPools() {
  const pools = { ok: [], mineur: [], majeur: [], critique: [], absurde: [] };
  const sev = { mineur: SEV.MINEUR, majeur: SEV.MAJEUR, critique: SEV.CRITIQUE, absurde: SEV.ABSURDE };
  for (const cat of CT_POINTS) {
    for (const p of cat.points) {
      if (p.ok) pools.ok.push({ text: `${p.name} : ${p.ok}`, severity: SEV.OK });
      for (const key of Object.keys(sev)) {
        for (const d of p[key] || []) {
          const text = typeof d === 'string' ? d : d.t;
          pools[key].push({ text: `${p.name} : ${text}`, severity: sev[key], visual: (d && d.visual) || null });
        }
      }
    }
  }
  return pools;
}

const CT = buildCtPools();
OK_LINES.push(...CT.ok);
DEFECTS_MINEUR.push(...CT.mineur);
DEFECTS_MAJEUR.push(...CT.majeur);
DEFECTS_CRITIQUE.push(...CT.critique);
DEFECTS_ABSURDE.push(...CT.absurde);

// ---------------------------------------------------------------
// Calcul du verdict à partir des lignes de contrôle
// ---------------------------------------------------------------
function computeVerdict(lines) {
  let majors = 0;
  for (const line of lines) {
    if (line.severity >= SEV.CRITIQUE) return 'refuser';
    if (line.severity === SEV.MAJEUR) majors++;
  }
  return majors >= 2 ? 'refuser' : 'valider';
}

// ---------------------------------------------------------------
// Raccourcis pratiques
// ---------------------------------------------------------------
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
