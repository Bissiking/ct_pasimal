// src/store.js
// Persistance des parties sauvegardées. Chaque partie est rattachée au `sub`
// Kyros de l'utilisateur (identifiant stable, indépendant de l'e-mail).
// Stockage : fichier JSON atomique (écriture tmp + rename).

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";

let db = { saves: {} };
const dbPath = path.join(config.dirs.data, "saves.json");

function ensureDirs() {
  if (!fs.existsSync(config.dirs.data)) {
    fs.mkdirSync(config.dirs.data, { recursive: true });
  }
}

async function load() {
  ensureDirs();
  try {
    db = JSON.parse(await fsp.readFile(dbPath, "utf8"));
  } catch {
    db = { saves: {} };
  }
  if (!db.saves || typeof db.saves !== "object") db.saves = {};
}

async function save() {
  ensureDirs();
  const tmp = `${dbPath}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(db, null, 2));
  await fsp.rename(tmp, dbPath);
}

export function getSave(userKey) {
  const entry = db.saves[userKey];
  if (!entry) return null;
  return {
    savedAt: entry.savedAt,
    updatedAt: entry.updatedAt,
    displayName: entry.displayName || null,
    state: entry.state || null,
  };
}

export async function putSave(userKey, { state, displayName }) {
  const now = new Date().toISOString();
  const previous = db.saves[userKey];
  db.saves[userKey] = {
    savedAt: previous?.savedAt || now,
    updatedAt: now,
    displayName: displayName || previous?.displayName || null,
    state,
  };
  await save();
  return db.saves[userKey];
}

export async function deleteSave(userKey) {
  if (!db.saves[userKey]) return false;
  delete db.saves[userKey];
  await save();
  return true;
}

export async function init() {
  await load();
}