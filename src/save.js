// src/save.js
// API de sauvegarde / reprise : GET (charger), PUT (sauvegarder), DELETE (repartir).

import { getSave, putSave, deleteSave } from "./store.js";

export function makeSaveHandlers() {
  return {
    load(req, res) {
      const save = getSave(req.user.sub);
      res.json({ save });
    },

    async store(req, res) {
      const state = req.body?.state;
      if (!state || typeof state !== "object" || Array.isArray(state) || state === null) {
        return res.status(400).json({ error: "état de partie invalide" });
      }
      if (typeof state.vehicles !== "number" || !Number.isFinite(state.vehicles)) {
        return res.status(400).json({ error: "état de partie invalide" });
      }
      await putSave(req.user.sub, { state, displayName: req.user.name });
      res.json({ ok: true, savedAt: new Date().toISOString() });
    },

    async remove(req, res) {
      await deleteSave(req.user.sub);
      res.json({ ok: true });
    },
  };
}