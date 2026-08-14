// game.js
// Logique du jeu : état, difficulté, décisions, score, série,
// événements humoristiques et lancement.

const Game = {
  state: {
    money: 0,
    score: 0,
    vehicles: 0,
    good: 0,
    bad: 0,
    streak: 0,
    bestStreak: 0,
    difficulty: 1,
    locked: false,
    current: null,
  },

  init() {
    UI.init();
    this.bindControls();
    this.state.difficulty = 1;
    UI.updateStats(this.state);
    // Démarre en proposant une éventuelle partie sauvegardée
    Save.init();
  },

  // ---------------------------------------------------------------
  // Liaison des boutons (et raccourcis clavier)
  // ---------------------------------------------------------------
  bindControls() {
    UI.refs.btnValidate.addEventListener('click', () => this.answer('valider'));
    UI.refs.btnRefuse.addEventListener('click', () => this.answer('refuser'));
    UI.refs.btnSave.addEventListener('click', () => Save.save());
    UI.refs.btnResume.addEventListener('click', () => Save.resume(Save.pendingSave));
    UI.refs.btnNewGame.addEventListener('click', () => Save.discard());
    UI.refs.flashClose.addEventListener('click', () => {
      UI.hideFlash();
      this.nextVehicle();
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (this.state.locked) return;
      if (e.key === 'v' || e.key === 'V') this.answer('valider');
      if (e.key === 'r' || e.key === 'R') this.answer('refuser');
    });
  },

  // ---------------------------------------------------------------
  // Nouvelle partie (état remis à zéro)
  // ---------------------------------------------------------------
  startNew() {
    this.state = {
      money: 0,
      score: 0,
      vehicles: 0,
      good: 0,
      bad: 0,
      streak: 0,
      bestStreak: 0,
      difficulty: 1,
      locked: false,
      current: null,
    };
    this.nextVehicle();
  },

  // ---------------------------------------------------------------
  // Copie sérialisable de l'état courant (pour la sauvegarde)
  // ---------------------------------------------------------------
  snapshot() {
    return JSON.parse(JSON.stringify(this.state));
  },

  // ---------------------------------------------------------------
  // Reprise : restaure l'état (statistiques + véhicule en cours)
  // ---------------------------------------------------------------
  restore(saved) {
    const wasLocked = saved.locked === true;
    Object.assign(this.state, saved);
    this.state.locked = false;
    UI.updateStats(this.state);

    if (this.state.current && !wasLocked) {
      UI.renderVehicle(this.state.current, this.state.vehicles, this.state.difficulty);
      UI.setPasimalQuote('«\u00A0On reprend où on s\'est arrêté. Inspectons.\u00A0»');
    } else {
      // La sauvegarde était en pleine transition (décision rendue) : véhicule suivant
      this.nextVehicle();
    }
  },

  // ---------------------------------------------------------------
  // Véhicule suivant
  // ---------------------------------------------------------------
  nextVehicle() {
    this.state.locked = false;
    this.state.vehicles += 1;

    // Le 1er véhicule est toujours une voiture parfaitement normale (tuto)
    let vehicle;
    if (this.state.vehicles === 1) {
      vehicle = takeSpecial('Voiture normale');
    } else {
      vehicle = spawnVehicle(this.state.difficulty, this.specialChance());
    }

    this.state.current = vehicle;
    UI.renderVehicle(vehicle, this.state.vehicles, this.state.difficulty);
    UI.updateStats(this.state);
    UI.setPasimalQuote('«\u00A0Véhicule arrivé. On inspire, on expire, on inspecte.\u00A0»');
  },

  // ---------------------------------------------------------------
  // Probabilité qu'un véhicule spécial arrive
  // ---------------------------------------------------------------
  specialChance() {
    // Un spécial toutes les 5-6 voitures en moyenne
    return this.state.vehicles % 6 === 0 ? 0.9 : 0.18;
  },

  // ---------------------------------------------------------------
  // Niveau de difficulté basé sur la série de bonnes décisions.
  // Un échec casse la série → retombe en Débutant.
  // ---------------------------------------------------------------
  computeDifficulty() {
    const s = this.state.streak;
    if (s >= 10) return 3;
    if (s >= 5) return 2;
    return 1;
  },

  // ---------------------------------------------------------------
  // Décision du joueur
  // ---------------------------------------------------------------
  answer(choice) {
    if (this.state.locked) return;
    this.state.locked = true;
    UI.setControlsEnabled(false);

    const vehicle = this.state.current;
    const correct = vehicle.verdict === choice;

    // Score & série
    if (correct) {
      this.state.money += 100;
      this.state.good += 1;
      this.state.streak += 1;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      this.state.score += 100 + (this.state.streak - 1) * 10;
    } else {
      this.state.money -= 150;
      this.state.bad += 1;
      this.state.streak = 0;
    }

    // La difficulté suit la série : un échec retombe en Débutant
    this.state.difficulty = this.computeDifficulty();

    // Feedback visuel
    UI.showVerdict(vehicle, choice, correct);
    UI.updateStats(this.state);

    if (correct) {
      UI.setPasimalQuote(pick(PASIMAL_GOOD));
      this.scheduleNext(1400);
    } else {
      UI.shakeCar();
      UI.setPasimalQuote(pick(PASIMAL_BAD));
      // Événement humoristique
      setTimeout(() => {
        const evt = pick(vehicle.verdict === 'refuser' ? EVENTS_VALIDATED : EVENTS_REFUSED);
        UI.showFlash(evt);
      }, 800);
    }
  },

  scheduleNext(delay) {
    setTimeout(() => this.nextVehicle(), delay);
  },
};

// ---------------------------------------------------------------
// Réactions de Pasimal
// ---------------------------------------------------------------
const PASIMAL_GOOD = [
  '« Bon… c\'est pas idéal. Mais c\'est Pasimal. »',
  '« Très bien. Vous signez où ? »',
  '« La bonne réponse, comme d\'habitude. Modeste. »',
  '« Pas mal du tout. Presque un compliment. »',
  '« Une décision digne d\'un vrai contrôleur. »',
  '« Exact. Vous pouvez rentrer chez vous, fièrement. »',
];

const PASIMAL_BAD = [
  '« Bon. On va dire qu\'on a raté le diagnostic. »',
  '« Même moi, contrôleur depuis beaucoup trop longtemps, j\'ai un doute. »',
  '« Franchement, ça arrive aux meilleurs. Surtout aux autres. »',
  '« Hmm. On va revoir la fiche. Encore. »',
  '« Le client me regarde avec un air mauvais. »',
];

// ---------------------------------------------------------------
// Événements humoristiques (déclenchés sur une mauvaise décision)
// ---------------------------------------------------------------
const EVENTS_VALIDATED = [
  'Le véhicule que vous venez de valider a traversé la clôture du centre commercial voisin.',
  'Le propriétaire souhaite vous remercier. Sa roue est tombée 14 mètres après la sortie du centre.',
  'Le véhicule validé est actuellement en train de faire des donuts dans le rond-point de la mairie. Sans conducteur.',
  'Les pompiers viennent de signaler un début d\'incendie de moteur. Le véhicule que vous avez validé est en cause. « C\'était pas dans la fiche » dit le propriétaire.',
  'Le véhicule validé a été immobilisé 3 minutes après le départ pour un motif mystérieux. Les témoins parlent d\'un bruit de casserole géant.',
  'Un enjoliveur du véhicule validé vient d\'atterrir dans la vitrine du boulanger. Le propriétaire le réclame.',
];

const EVENTS_REFUSED = [
  'Le propriétaire est parti en pleurant. Sa voiture était pourtant parfaitement saine.',
  'Le véhicule refusé vient d\'être validé chez le concurrent. Vous perdez un client et une blague.',
  'Le propriétaire vous a laissé un message vocal de 42 secondes, uniquement des jurons fleuris.',
  'Le véhicule refusé a été réparé devant vous en 3 minutes par un passant. Il vous salue au passage.',
  'Vous avez refusé une voiture qui aurait passé haut la main. Pasimal vous regarde avec un air entendu.',
];

// ---------------------------------------------------------------
// Lancement
// ---------------------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
