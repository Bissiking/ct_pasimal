// server.js
// Serveur Express : présence public, SSO Kyros et API de sauvegarde.
// Le jeu (index.html) est protégé par le SSO ; les assets restent publics.

import express from "express";
import cookieParser from "cookie-parser";
import path from "node:path";
import { config } from "./src/config.js";
import { init } from "./src/store.js";
import { makeAuthHandlers, requireAuth, debugSso, cookieName } from "./src/auth.js";
import { makeSaveHandlers } from "./src/save.js";

async function main() {
  await init();

  const app = express();
  const auth = makeAuthHandlers();
  const saves = makeSaveHandlers();

  app.disable("x-powered-by");
  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // --- SSO ---
  app.get("/auth/login", auth.startLogin);
  app.get("/auth/callback", auth.callback);
  app.get("/auth/logout", auth.logout);

  // --- Page de connexion (publique) ---
  app.get("/login", (req, res) => {
    res.sendFile(path.join(config.root, "login.html"));
  });

  // --- Statique public (assets, pas le jeu) ---
  app.use("/css", express.static(path.join(config.root, "css")));
  app.use("/js", express.static(path.join(config.root, "js")));
  app.use("/assets", express.static(path.join(config.root, "assets")));

  // --- Healthcheck sans authentification ---
  app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

  // --- API authentifiée ---
  app.use("/api", (req, res, next) => requireAuth(auth)(req, res, next));

  app.get("/api/me", (req, res) => res.json({ user: req.user }));
  app.get("/api/save", saves.load);
  app.put("/api/save", saves.store);
  app.delete("/api/save", saves.remove);

  // --- Le jeu (derrière SSO) ---
  app.get("/", (req, res, next) => {
    requireAuth(auth)(req, res, next);
  }, (req, res) => {
    res.sendFile(path.join(config.root, "index.html"));
  });

  // --- Erreurs ---
  app.use((req, res) => res.status(404).json({ error: "route introuvable" }));
  app.use((err, req, res, next) => {
    console.error("server error:", err);
    res.status(err.status || 500).json({ error: "erreur serveur" });
  });

  console.log(`
  ╔══════════════════════════════════════╗
  ║   CT PASIMAL — contrôle technique    ║
  ╚══════════════════════════════════════╝
  ui   → ${config.publicBaseUrl}
  sso  → ${config.kyros.baseUrl || "(non configuré — voir .env)"}
  aud  → ${config.kyros.resourceAudience}`);
  if (!config.kyros.clientId) {
    if (config.env === "development") {
      console.log("  ⚠ en dev : SSO désactivé, utilisateur fictif (mode non configuré)");
    } else {
      console.warn("  ⚠ SSO Kyros non configuré en production : le jeu sera inaccessible. Voir sso-guide.md");
    }
  }

  app.listen(config.port, () => {
    console.log(`🚗 CT PASIMAL prêt sur http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error("fatal:", err);
  process.exit(1);
});