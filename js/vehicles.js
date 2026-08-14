// vehicles.js
// Génération des véhicules : marques, modèles, commentaires de propriétaires,
// le générateur aléatoire (adapté à la difficulté) et les véhicules spéciaux
// écrits à la main.

// ---------------------------------------------------------------
// Marques & modèles (avec type de carrosserie pour l'illustration SVG)
// ---------------------------------------------------------------
const BODY = { BERLINE: 'berline', CITADINE: 'citadine', UTILITAIRE: 'utilitaire', SPORT: 'sport', LIMOUSINE: 'limousine', TRACTEUR: 'tracteur', CADDIE: 'caddie' };

const MODELS = [
  { brand: 'Renault', model: 'Clio', body: BODY.CITADINE },
  { brand: 'Renault', model: 'Mégane', body: BODY.BERLINE },
  { brand: 'Renault', model: 'Twingo', body: BODY.CITADINE },
  { brand: 'Renault', model: 'Espace', body: BODY.UTILITAIRE },
  { brand: 'Peugeot', model: '206', body: BODY.CITADINE },
  { brand: 'Peugeot', model: '208', body: BODY.CITADINE },
  { brand: 'Peugeot', model: 'Partner', body: BODY.UTILITAIRE },
  { brand: 'Citroën', model: 'C3', body: BODY.CITADINE },
  { brand: 'Citroën', model: 'Berlingo', body: BODY.UTILITAIRE },
  { brand: 'Toyota', model: 'Yaris', body: BODY.CITADINE },
  { brand: 'Toyota', model: 'Corolla', body: BODY.BERLINE },
  { brand: 'Volkswagen', model: 'Golf', body: BODY.BERLINE },
  { brand: 'Volkswagen', model: 'Combi', body: BODY.UTILITAIRE },
  { brand: 'Fiat', model: 'Panda', body: BODY.CITADINE },
  { brand: 'Fiat', model: '500', body: BODY.CITADINE },
  { brand: 'Dacia', model: 'Sandero', body: BODY.BERLINE },
  { brand: 'Dacia', model: 'Logan', body: BODY.BERLINE },
  { brand: 'Ford', model: 'Fiesta', body: BODY.CITADINE },
  { brand: 'Ford', model: 'Focus', body: BODY.BERLINE },
  { brand: 'Škoda', model: 'Fabia', body: BODY.CITADINE },
];

// Couleurs de carrosserie
const CAR_COLORS = ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#34495e', '#16a085', '#d35400', '#7f8c8d', '#cacaca'];

// ---------------------------------------------------------------
// Commentaires de propriétaires
// ---------------------------------------------------------------
const OWNER_COMMENTS = [
  '« Elle a toujours fait ça. »',
  '« C\'est ma femme qui conduit le plus. »',
  '« Le bruit est normal, c\'est une voiture de sport. »',
  '« J\'avais pas la bonne dimension mais ça roule pareil. »',
  '« Mon cousin est mécano, il a tout vérifié. »',
  '« Elle est garantie. Enfin, elle avait une garantie. »',
  '« Je l\'ai achetée comme ça, hein. »',
  '« C\'est un collector, dans 10 ans elle vaut une fortune. »',
  '« Le voyant moteur, c\'est juste une décoration. »',
  '« J\'ai prévu de m\'en occuper ce week-end. Depuis 3 ans. »',
  '« Elle a 300 000 bornes mais elle roule comme une neuve. Presque. »',
  '« Le garagiste m\'a dit que c\'était nickel. »',
  '« Elle consomme un peu d\'huile. Enfin, un peu beaucoup. »',
  '« Je l\'ai depuis 2007, on se connaît par cœur. »',
  '« La roue de secours est neuve. Les autres, on s\'en fiche. »',
  '« C\'est la voiture de ma grand-mère. Elle conduisait vite. »',
];

// Commentaires qui mentent (utilisés sur les pièges)
const OWNER_COMMENTS_LIAR = [
  '« Elle est parfaitement saine, juré sur la tête du contrôleur. »',
  '« Tout est d\'origine, c\'est un bijou. »',
  '« Je l\'ai fait réviser la semaine dernière. »',
  '« C\'est l\'exemplaire le plus propre de France. »',
  '« Le bruit ? Quel bruit ? »',
];

// ---------------------------------------------------------------
// Génération de la plaque, année, kilométrage cohérents
// ---------------------------------------------------------------
function randomPlate() {
  const l = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const p = () => l[Math.floor(Math.random() * l.length)];
  return `${p()}${p()}-${randInt(100, 999)}-${p()}${p()}`;
}

function randomYear() {
  return randInt(1988, 2024);
}

function mileageFromYear(year) {
  const base = (2024 - year) * randInt(9000, 16000);
  return Math.round((base + randInt(-8000, 40000)) / 1000) * 1000;
}

// ---------------------------------------------------------------
// LE GÉNÉRATEUR PRINCIPAL
// difficulty : 1 | 2 | 3
// ---------------------------------------------------------------
function generateVehicle(difficulty) {
  const mod = pick(MODELS);
  const year = randomYear();
  const mileage = mileageFromYear(year);
  const color = pick(CAR_COLORS);
  const plate = randomPlate();

  // Profil de la voiture : contrôle le verdict ET le style de génération
  const profile = pickProfile(difficulty);

  const lines = buildLines(profile, difficulty);

  return {
    brand: mod.brand,
    model: mod.model,
    body: mod.body,
    year,
    mileage,
    color,
    plate,
    lines,
    verdict: computeVerdict(lines),
    ownerComment: pickOwner(profile),
    visual: collectVisual(lines),
  };
}

// ---------------------------------------------------------------
// Choix du profil en fonction de la difficulté
// ---------------------------------------------------------------
function pickProfile(difficulty) {
  const profiles = [];
  // En difficulté 1 : cas limpides, très peu d'ambiguïté
  if (difficulty === 1) {
    profiles.push('clean', 'clean', 'clean', 'old-beater', 'critical', 'absurd', 'absurd');
  } else if (difficulty === 2) {
    profiles.push('clean', 'old-beater', 'one-major', 'one-major', 'two-major', 'critical', 'absurd', 'noise');
  } else {
    // Difficulté 3 : pièges, subtilités, infos inutiles
    profiles.push('old-beater', 'one-major', 'two-major', 'sneaky', 'sneaky', 'absurd', 'noise', 'noise', 'clean', 'critical');
  }
  return pick(profiles);
}

// ---------------------------------------------------------------
// Construit les lignes d'inspection selon le profil
// (sa : aucun texte dupliqué dans une même fiche)
// ---------------------------------------------------------------
function buildLines(profile, difficulty) {
  const noiseChance = difficulty >= 3 ? 0.35 : difficulty === 2 ? 0.15 : 0;
  const lines = [];
  const used = new Set();
  const okCount = randInt(2, 3);

  function addLineFrom(pool, severity, extra = {}) {
    const candidates = shuffle(pool).filter(d => !used.has(d.text));
    if (candidates.length === 0) return false;
    const def = candidates[0];
    used.add(def.text);
    const line = {
      text: def.text,
      severity,
      icon: extra.icon || (severity >= SEV.CRITIQUE ? 'bad' : severity === SEV.MAJEUR ? 'warn' : severity === SEV.MINEUR ? 'warn' : 'ok'),
      visual: def.visual || null,
    };
    lines.push(line);
    return true;
  }

  function addOk() {
    const candidates = shuffle(OK_LINES).filter(d => !used.has(d.text));
    if (candidates.length === 0) return;
    const def = candidates[0];
    used.add(def.text);
    lines.push({ text: def.text, severity: SEV.OK, icon: 'ok', visual: null });
  }

  function addNoise() {
    const candidates = shuffle(NOISE_LINES).filter(t => !used.has(t));
    if (candidates.length === 0) return;
    used.add(candidates[0]);
    lines.push({ text: candidates[0], severity: SEV.OK, icon: 'info', visual: null });
  }

  // Lignes OK de base
  for (let i = 0; i < okCount; i++) addOk();

  switch (profile) {
    case 'clean':
      addOk();
      break;

    case 'old-beater':
      for (let i = 0; i < randInt(2, 3); i++) addLineFrom(DEFECTS_MINEUR, SEV.MINEUR);
      break;

    case 'one-major':
      addLineFrom(DEFECTS_MAJEUR, SEV.MAJEUR);
      if (Math.random() < 0.5) addLineFrom(DEFECTS_MINEUR, SEV.MINEUR);
      break;

    case 'two-major':
      addLineFrom(DEFECTS_MAJEUR, SEV.MAJEUR);
      addLineFrom(DEFECTS_MAJEUR, SEV.MAJEUR);
      break;

    case 'critical':
      addLineFrom(DEFECTS_CRITIQUE, SEV.CRITIQUE);
      if (Math.random() < 0.5) addLineFrom(DEFECTS_MINEUR, SEV.MINEUR);
      break;

    case 'absurd': {
      const n = randInt(1, 2);
      for (let i = 0; i < n; i++) addLineFrom(DEFECTS_ABSURDE, SEV.ABSURDE);
      break;
    }

    case 'sneaky': {
      addLineFrom(DEFECTS_CRITIQUE, SEV.CRITIQUE, { icon: 'warn' });
      if (Math.random() < 0.6) addLineFrom(DEFECTS_MINEUR, SEV.MINEUR);
      break;
    }

    case 'noise': {
      const n = randInt(2, 4);
      for (let i = 0; i < n; i++) addNoise();
      if (Math.random() < 0.5) addLineFrom(DEFECTS_MINEUR, SEV.MINEUR);
      break;
    }
  }

  // Ajouter du bruit d'information selon la difficulté
  if (noiseChance > 0 && lines.length < 7) {
    const n = randInt(1, Math.min(2, 7 - lines.length));
    for (let i = 0; i < n; i++) addNoise();
  }

  return shuffle(lines);
}

// ---------------------------------------------------------------
// Commentaire du propriétaire selon le profil
// ---------------------------------------------------------------
function pickOwner(profile) {
  if (profile === 'sneaky' || (profile === 'clean' && Math.random() < 0.4)) {
    return pick(OWNER_COMMENTS_LIAR);
  }
  return pick(OWNER_COMMENTS);
}

// ---------------------------------------------------------------
// Collecte les flags visuels des lignes pour l'illustration SVG
// ---------------------------------------------------------------
function collectVisual(lines) {
  const v = {};
  for (const line of lines) {
    if (line.visual) Object.assign(v, line.visual);
  }
  return v;
}

// ---------------------------------------------------------------
// VÉHICULES SPÉCIAUX (écrits à la main)
// ---------------------------------------------------------------
const SPECIAL_VEHICLES = [
  {
    label: 'Twingo V12', brand: 'Renault', model: 'Twingo', body: BODY.CITADINE,
    year: 2001, mileage: 128500, color: '#c0392b', plate: 'TW1-V12-01',
    lines: [
      { text: 'Freins : corrects (enfin, on croise les doigts)', severity: SEV.OK, icon: 'ok' },
      { text: 'Moteur V12 dans une Twingo (le coffre est parti)', severity: SEV.ABSURDE, icon: 'bad', visual: { v8: true } },
      { text: 'Échappement qui sort du capot', severity: SEV.ABSURDE, icon: 'bad', visual: { exhaustHood: true } },
      { text: 'Pneus : excellents, ça fait durer le suspens', severity: SEV.OK, icon: 'ok' },
    ],
    ownerComment: '« Elle a 500 chevaux. Enfin, 500 chevaux d\'espoir. »',
    verdict: 'refuser',
  },
  {
    label: 'Tracteur GT', brand: 'John deere qui', model: 'Tracteur 450', body: BODY.TRACTEUR,
    year: 1995, mileage: 64000, color: '#27ae60', plate: 'TT-GT2-M',
    lines: [
      { text: 'Aileron GT de 2 mètres fixé au scotch', severity: SEV.ABSURDE, icon: 'bad', visual: { aileron: true } },
      { text: 'Pneus : crantés, parfaits pour le labourage', severity: SEV.OK, icon: 'ok' },
      { text: 'Klaxon remplacé par une corne de brume', severity: SEV.ABSURDE, icon: 'bad' },
      { text: 'Freins : fonctionnent, mais pour s\'arrêter dans un champ', severity: SEV.OK, icon: 'ok' },
    ],
    ownerComment: '« Il passe les dos d\'âne à fond. »',
    verdict: 'refuser',
  },
  {
    label: 'Le Caddie V8', brand: 'Auchan', model: 'Caddie 4×4', body: BODY.CADDIE,
    year: 2020, mileage: 450, color: '#7f8c8d', plate: 'CAD-V8-24',
    lines: [
      { text: 'Moteur V8 dans un caddie de supermarché', severity: SEV.ABSURDE, icon: 'bad', visual: { v8: true } },
      { text: 'Roues : 4, toutes de la même taille (progrès)', severity: SEV.OK, icon: 'ok' },
      { text: 'Direction : non, il n\'y a pas de direction', severity: SEV.CRITIQUE, icon: 'bad' },
    ],
    ownerComment: '« Il fait le 0 à 50 en 3 secondes. On ne sait pas pourquoi. »',
    verdict: 'refuser',
  },
  {
    label: 'La Limousine 2m', brand: 'Limouzin', model: 'LS 2M', body: BODY.LIMOUSINE,
    year: 2018, mileage: 22000, color: '#34495e', plate: 'LMO-2M-66',
    lines: [
      { text: 'Longueur : 2 mètres (c\'est une limousine pour nains de jardin)', severity: SEV.MINEUR, icon: 'warn' },
      { text: 'Freins : corrects', severity: SEV.OK, icon: 'ok' },
      { text: 'Éclairage : complet (les 4 ampoules)', severity: SEV.OK, icon: 'ok' },
      { text: 'Pollution : normale', severity: SEV.OK, icon: 'ok' },
      { text: 'Le propriétaire insiste : « C\'est une vraie limousine »', severity: SEV.INFO, icon: 'info' },
    ],
    ownerComment: '« La plus petite limousine du monde. Je l\'ai fait construire. »',
    verdict: 'valider',
  },
  {
    label: 'Voiture normale', brand: 'Renault', model: 'Clio', body: BODY.CITADINE,
    year: 2022, mileage: 18500, color: '#cacaca', plate: 'RN-2022-CL',
    lines: [
      { text: 'Freins : corrects', severity: SEV.OK, icon: 'ok' },
      { text: 'Pneus : bonne usure', severity: SEV.OK, icon: 'ok' },
      { text: 'Éclairage : complet', severity: SEV.OK, icon: 'ok' },
      { text: 'Pollution : normale', severity: SEV.OK, icon: 'ok' },
      { text: 'Carrosserie : saine', severity: SEV.OK, icon: 'ok' },
    ],
    ownerComment: '« Elle est parfaitement normale. C\'est ça le problème. »',
    verdict: 'valider',
  },
  {
    label: 'Les 3 volants', brand: 'Peugeot', model: '206', body: BODY.CITADINE,
    year: 2004, mileage: 214854, color: '#2980b9', plate: 'PG-3V-206',
    lines: [
      { text: 'Freins : OK', severity: SEV.OK, icon: 'ok' },
      { text: 'Pollution : OK', severity: SEV.OK, icon: 'ok' },
      { text: 'Trois volants (un de secours, un pour les copains)', severity: SEV.ABSURDE, icon: 'bad' },
      { text: 'Pneus arrière légèrement usés', severity: SEV.MINEUR, icon: 'warn' },
    ],
    ownerComment: '« Comme ça, on peut être trois à conduire. »',
    verdict: 'refuser',
  },
  {
    label: 'Phare lampe de bureau', brand: 'Citroën', model: 'C3', body: BODY.CITADINE,
    year: 2010, mileage: 98000, color: '#f39c12', plate: 'CT-LM-34',
    lines: [
      { text: 'Freins : OK', severity: SEV.OK, icon: 'ok' },
      { text: 'Phare remplacé par une lampe de bureau', severity: SEV.ABSURDE, icon: 'bad', visual: { deskLamp: true } },
      { text: 'Éclairage : la lampe éclaire très bien, surtout le trottoir de droite', severity: SEV.MINEUR, icon: 'warn' },
      { text: 'Pollution : normale', severity: SEV.OK, icon: 'ok' },
    ],
    ownerComment: '« C\'est mieux qu\'un phare, on peut régler l\'intensité. »',
    verdict: 'refuser',
  },
  {
    label: 'Le tacot honnête', brand: 'Renault', model: '4L', body: BODY.BERLINE,
    year: 1978, mileage: 312000, color: '#d35400', plate: '4L-1978-OK',
    lines: [
      { text: 'Carrosserie : rouillée mais digne', severity: SEV.MINEUR, icon: 'warn' },
      { text: 'Freins : refaits l\'an dernier, nickel', severity: SEV.OK, icon: 'ok' },
      { text: 'Peinture écaillée partout', severity: SEV.MINEUR, icon: 'warn' },
      { text: 'Moteur : tourne comme une horloge', severity: SEV.OK, icon: 'ok' },
      { text: 'Rétroviseur côté passager fêlé', severity: SEV.MINEUR, icon: 'warn' },
    ],
    ownerComment: '« Elle a plus de vécu que moi. Et elle freine mieux. »',
    verdict: 'valider',
  },
  {
    label: 'Le bruit normal', brand: 'Ford', model: 'Focus', body: BODY.BERLINE,
    year: 2019, mileage: 45000, color: '#34495e', plate: 'FRD-NRM-19',
    lines: [
      { text: 'Pneus : bonne usure', severity: SEV.OK, icon: 'ok' },
      { text: 'Freins : corrects', severity: SEV.OK, icon: 'ok' },
      { text: 'Le moteur fait un bruit énorme à chaque tour', severity: SEV.CRITIQUE, icon: 'warn' },
      { text: 'Éclairage : complet', severity: SEV.OK, icon: 'ok' },
    ],
    ownerComment: '« Le bruit est normal, c\'est un moteur bruyant. »',
    verdict: 'refuser',
  },
  {
    label: 'Roue de brouette', brand: 'Peugeot', model: '206', body: BODY.CITADINE,
    year: 2004, mileage: 214854, color: '#16a085', plate: 'PG-BRR-206',
    lines: [
      { text: 'Freins : OK', severity: SEV.OK, icon: 'ok' },
      { text: 'Pollution : OK', severity: SEV.OK, icon: 'ok' },
      { text: 'Roue avant droite remplacée par une roue de brouette', severity: SEV.ABSURDE, icon: 'bad', visual: { brouette: true } },
      { text: 'Pneus arrière légèrement usés', severity: SEV.MINEUR, icon: 'warn' },
    ],
    ownerComment: '« J\'avais pas la bonne dimension mais ça roule pareil. »',
    verdict: 'refuser',
  },
  {
    label: 'La belle piégée', brand: 'BMW', model: 'Série 3', body: BODY.BERLINE,
    year: 2023, mileage: 3200, color: '#2c3e50', plate: 'BMW-2023-X',
    lines: [
      { text: 'Carrosserie : impeccable, on s\'y reflète', severity: SEV.OK, icon: 'ok' },
      { text: 'Pneus : neufs', severity: SEV.OK, icon: 'ok' },
      { text: 'Frein à main : ne tient que sur les chapeaux', severity: SEV.CRITIQUE, icon: 'warn' },
      { text: 'Éclairage : parfait', severity: SEV.OK, icon: 'ok' },
      { text: 'Le propriétaire porte des lunettes de soleil à 200 €', severity: SEV.INFO, icon: 'info' },
    ],
    ownerComment: '« Elle est neuve, c\'est une pure. »',
    verdict: 'refuser',
  },
  {
    label: 'Sans roue avant gauche', brand: 'Dacia', model: 'Sandero', body: BODY.BERLINE,
    year: 2015, mileage: 88000, color: '#8e44ad', plate: 'DAC-NRG-15',
    lines: [
      { text: 'Pneu avant gauche : absent', severity: SEV.CRITIQUE, icon: 'bad', visual: { missingWheel: 'front' } },
      { text: 'Freins : corrects (pour les 3 roues restantes)', severity: SEV.OK, icon: 'ok' },
      { text: 'Pollution : normale', severity: SEV.OK, icon: 'ok' },
      { text: 'Le propriétaire a un plan pour le pneu', severity: SEV.INFO, icon: 'info' },
    ],
    ownerComment: '« Le pneu est en commande. Depuis mars. En 2015. »',
    verdict: 'refuser',
  },
];

// ---------------------------------------------------------------
// Pick des véhicules spéciaux restants (ou un véhicule généré)
// ---------------------------------------------------------------
let specialsRemaining = [];

function spawnVehicle(difficulty, specialChance = 0.25) {
  // On réinitialise les spéciaux quand ils sont épuisés
  if (specialsRemaining.length === 0) {
    specialsRemaining = shuffle(SPECIAL_VEHICLES.slice());
  }

  // Chance d'un véhicule spécial
  if (Math.random() < specialChance) {
    return specialsRemaining.pop();
  }
  return generateVehicle(difficulty);
}

// Retire un véhicule spécial précis (utilisé pour le véhicule tutoriel)
function takeSpecial(label) {
  const idx = specialsRemaining.findIndex(v => v.label === label);
  if (idx >= 0) return specialsRemaining.splice(idx, 1)[0];
  return SPECIAL_VEHICLES.find(v => v.label === label);
}
