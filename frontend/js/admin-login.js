"use strict";

(function () {
  const form = document.querySelector("#admin-login-form");
  const statusBanner = document.querySelector("#admin-login-status");
  const submitBtn = document.querySelector("#admin-login-btn");

  const urlParams = new URLSearchParams(window.location.search);
  const redirectTarget = window.FirstStep.sanitizeRedirectUrl(
    urlParams.get("redirect"),
    "admin.html"
  );

  (async function checkExistingAdminSession() {
    const user = await window.FirstStep.verifySessionWithServer();
    if (!user) return;
    if (user.role === "admin") {
      window.location.href = redirectTarget;
      return;
    }
    window.FirstStep.showStatusBanner(
      statusBanner,
      "error",
      "You are currently signed in as a student.",
      ["Student accounts cannot access the Admin Dashboard. Log out first to sign in as an administrator."]
    );
  })();

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBanner.hidden = true;

    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      window.FirstStep.showStatusBanner(
        statusBanner,
        "error",
        "Please enter both administrator email and password."
      );
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Verifying…";

    try {
      const result = await window.FirstStep.apiRequest("/auth/admin/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password })
      });

      window.FirstStep.setAuthSession(result.data);
      window.location.href = redirectTarget;
    } catch (error) {
      window.FirstStep.showStatusBanner(
        statusBanner,
        "error",
        error.message || "Administrator login failed.",
        error.errors || []
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
})();
