// src/config.js
// Configuration de l'application : chargement du .env et contrat SSO Kyros.
// Le même contrat de clés KYROS_* est partagé par toutes les applications.

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(root, ".env") });

const port = Number(process.env.PORT || 3020);

export const config = {
  root,
  port,
  env: process.env.NODE_ENV || "development",
  publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${port}`,
  dirs: {
    data: path.resolve(process.env.DATA_DIR || path.join(root, "data")),
  },
  kyros: {
    provider: process.env.KYROS_AUTH_PROVIDER || process.env.AUTH_PROVIDER || "kyros",
    baseUrl: process.env.KYROS_BASE_URL || process.env.PASIMAL_KYROS_BASE_URL || "",
    authorizeUrl: process.env.KYROS_AUTHORIZE_URL || process.env.PASIMAL_KYROS_AUTHORIZE_URL || "",
    tokenUrl: process.env.KYROS_TOKEN_URL || process.env.PASIMAL_KYROS_TOKEN_URL || "",
    clientId: process.env.KYROS_CLIENT_ID || process.env.PASIMAL_KYROS_CLIENT_ID || "",
    clientSecret: process.env.KYROS_CLIENT_SECRET || process.env.PASIMAL_KYROS_CLIENT_SECRET || "",
    jwtSecret: process.env.KYROS_JWT_SECRET || process.env.PASIMAL_KYROS_JWT_SECRET || "",
    issuer: process.env.KYROS_ISSUER || process.env.PASIMAL_KYROS_ISSUER || "kyros",
    audience: process.env.KYROS_AUDIENCE || process.env.PASIMAL_KYROS_AUDIENCE || "kyros-modules",
    resourceAudience: process.env.KYROS_RESOURCE_AUDIENCE || process.env.PASIMAL_KYROS_RESOURCE_AUDIENCE || "kyros:sso:ctpasimal",
    scope: process.env.KYROS_REQUESTED_SCOPE || process.env.PASIMAL_KYROS_REQUESTED_SCOPE || "profile",
    ssoVersion: process.env.KYROS_SSO_VERSION || process.env.PASIMAL_KYROS_SSO_VERSION || "4.4.0",
    edition: process.env.KYROS_EDITION || process.env.PASIMAL_KYROS_EDITION || "standard",
    applicationScope: process.env.KYROS_APPLICATION_SCOPE || process.env.PASIMAL_KYROS_APPLICATION_SCOPE || "standard",
  },
};