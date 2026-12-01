"use strict";

/**
 * Build-time configuration generator for Vercel static hosting.
 * Reads process.env.API_BASE_URL and writes frontend/js/config.js
 * so browser JavaScript can access the deployed Render API URL.
 */
const fs = require("node:fs");
const path = require("node:path");

function normalizeApiBaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return "";
  }
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return "";
  }
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const rawApiBaseUrl = process.env.API_BASE_URL || "";
const normalizedUrl = normalizeApiBaseUrl(rawApiBaseUrl);
const targetPath = path.join(__dirname, "js", "config.js");

if (!normalizedUrl) {
  console.warn(
    "Warning: API_BASE_URL environment variable is not set. Writing empty API_BASE_URL to js/config.js."
  );
}

const output = `"use strict";

// Generated at build time by build-config.js
window.APP_CONFIG = {
  API_BASE_URL: ${JSON.stringify(normalizedUrl)}
};
`;

fs.writeFileSync(targetPath, output, "utf8");
console.log(
  `Generated js/config.js with API_BASE_URL=${normalizedUrl ? normalizedUrl : "(empty)"}`
);
