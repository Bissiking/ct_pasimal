// save.js
// Sauvegarde / reprise de partie, rattachée au compte SSO Kyros de l'utilisateur.
// Au chargement : on propose de reprendre la partie en cours si elle existe.

const Save = {
  // ---------------------------------------------------------------
  // Initialisation : profil + partie en cours éventuelle
  // ---------------------------------------------------------------
  async init() {
    try {
      const res = await fetch('/api/me');
      if (res.ok) {
        const { user } = await res.json();
        UI.setUser(user);
      }
    } catch {
      // silencieux : la sauvegarde reste en local
    }

    let save = null;
    try {
      const res = await fetch('/api/save');
      if (res.ok) save = (await res.json()).save || null;
    } catch {
      save = null;
    }

    if (save && save.state) {
      UI.showResume(save);
    } else {
      Game.startNew();
    }
  },

  // ---------------------------------------------------------------
  // Sauvegarder la partie en cours
  // ---------------------------------------------------------------
  async save() {
    const state = Game.snapshot();
    try {
      const res = await fetch('/api/save', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state }),
      });
      if (res.ok) UI.showToast('💾 Partie sauvegardée');
      else UI.showToast('❌ Échec de la sauvegarde');
    } catch {
      UI.showToast('❌ Sauvegarde impossible (serveur injoignable)');
    }
  },

  // ---------------------------------------------------------------
  // Reprendre la partie sauvegardée
  // ---------------------------------------------------------------
  async resume(save) {
    UI.hideResume();
    Game.restore(save.state);
  },

  // ---------------------------------------------------------------
  // Jeter la partie en cours et en recommencer une
  // ---------------------------------------------------------------
  async discard() {
    try {
      await fetch('/api/save', { method: 'DELETE' });
    } catch {
      // silencieux
    }
    UI.hideResume();
    Game.startNew();
  },
};