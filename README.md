# ct_pasimal

**CT PASIMAL** — jeu Web humoristique : tu incarne Pasimal, contrôleur technique automobile.

## Lancer en local

```bash
npm install
npm start        # ou : npm run dev
```

Puis ouvre **http://localhost:3020**.

Le jeu est protégé par **SSO Kyros** (voir `sso-guide.md` et `.env`) :
tu es redirigé vers le hub Kyros (`KYROS_BASE_URL`) pour te connecter, puis de retour sur le jeu.

## Sauvegarde / reprise

- **💾 Sauvegarder** (en haut à droite) : sauvegarde l'état complet de la partie sur le serveur,
  rattaché au `sub` Kyros de l'utilisateur (identifiants stables, voir `sso-guide.md`).
- À la connexion, si une partie existe, un écran propose **▶ Reprendre** (reprend exactement là où
  tu t'es arrêté, véhicule en cours compris) ou **🔄 Nouvelle partie**.
- Les sauvegardes sont stockées dans `data/saves.json` (fichier JSON, écriture atomique).

## Configuration

```env
# Contrat SSO Kyros (clés identiques pour toutes les applications)
KYROS_BASE_URL=http://localhost:3001
KYROS_AUTHORIZE_URL=http://localhost:3001/authorize
KYROS_TOKEN_URL=http://localhost:3001/token
KYROS_CLIENT_ID=cli_x
KYROS_CLIENT_SECRET=...
KYROS_JWT_SECRET=...
KYROS_ISSUER=kyros
KYROS_AUDIENCE=kyros-modules
KYROS_RESOURCE_AUDIENCE=kyros:sso:ctpasimal
KYROS_REQUESTED_SCOPE=profile
KYROS_SSO_VERSION=4.4.0
KYROS_EDITION=standard
KYROS_APPLICATION_SCOPE=standard

PORT=3020
PUBLIC_BASE_URL=http://localhost:3020
```

En développement sans Kyros configuré (pas de `KYROS_CLIENT_ID`/`KYROS_JWT_SECRET`),
le SSO est désactivé et un utilisateur fictif est utilisé.

## Structure des fichiers

```
├── server.js          # Serveur Express : static, SSO, API de sauvegarde
├── login.html         # Page "Connexion avec Kyros"
├── src/
│   ├── config.js      # Lecture du .env + contrat SSO
│   ├── auth.js        # Flow SSO (state, échange de code, JWT, session)
│   ├── store.js       # Persistance JSON des sauvegardes
│   └── save.js        # API GET/PUT/DELETE /api/save
├── js/
│   ├── defects.js     # Données des contrôles + verdict
│   ├── vehicles.js    # Génération des véhicules + spéciaux
│   ├── ui.js          # Rendu SVG, fiche, stats, overlay reprise
│   ├── save.js        # Client de sauvegarde / reprise
│   └── game.js        # Logique du jeu, décisions, score
├── css/game.css
└── index.html         # Le jeu (protégé par le SSO)
```