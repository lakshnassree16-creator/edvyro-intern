"use strict";

/**
 * Runtime API configuration for FirstStep.
 * - Locally: uses the local Express server when served from localhost / 127.0.0.1.
 * - On Vercel: overwritten during build by frontend/build-config.js using API_BASE_URL.
 */
(function () {
  var host = window.location.hostname;
  var isLocalHost = host === "localhost" || host === "127.0.0.1";

  window.APP_CONFIG = {
    API_BASE_URL: isLocalHost ? "http://localhost:5000/api" : ""
  };
})();
