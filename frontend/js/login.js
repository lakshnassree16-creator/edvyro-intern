"use strict";

(function () {
  const elements = {
    tabLogin: document.querySelector("#tab-login"),
    tabSignup: document.querySelector("#tab-signup"),
    loginForm: document.querySelector("#login-form"),
    signupForm: document.querySelector("#signup-form"),
    loginSubmitBtn: document.querySelector("#login-submit-btn"),
    signupSubmitBtn: document.querySelector("#signup-submit-btn"),
    statusBanner: document.querySelector("#auth-status"),
    redirectNotice: document.querySelector("#auth-redirect-notice")
  };

  const urlParams = new URLSearchParams(window.location.search);
  const rawRedirect = urlParams.get("redirect");
  const redirectTarget = window.FirstStep.sanitizeRedirectUrl(rawRedirect, "dashboard.html");

  if (rawRedirect && elements.redirectNotice) {
    window.FirstStep.showStatusBanner(
      elements.redirectNotice,
      "success",
      "Please log in or sign up as a student to continue to your selected internship."
    );
  }

  function switchTab(mode) {
    const isSignup = mode === "signup";
    elements.tabLogin.classList.toggle("is-active", !isSignup);
    elements.tabSignup.classList.toggle("is-active", isSignup);
    elements.tabLogin.setAttribute("aria-selected", String(!isSignup));
    elements.tabSignup.setAttribute("aria-selected", String(isSignup));
    elements.loginForm.hidden = isSignup;
    elements.signupForm.hidden = !isSignup;
    elements.statusBanner.hidden = true;
  }

  elements.tabLogin.addEventListener("click", () => switchTab("login"));
  elements.tabSignup.addEventListener("click", () => switchTab("signup"));

  if (urlParams.get("mode") === "signup") {
    switchTab("signup");
  }

  // Redirect already-authenticated users cleanly
  (async function checkExistingSession() {
    const user = await window.FirstStep.verifySessionWithServer();
    if (!user) return;
    if (user.role === "admin") {
      window.location.href = "admin.html";
      return;
    }
    window.location.href = redirectTarget;
  })();

  elements.loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    elements.statusBanner.hidden = true;

    const formData = new FormData(elements.loginForm);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        "Please enter both email and password."
      );
      return;
    }

    elements.loginSubmitBtn.disabled = true;
    const originalText = elements.loginSubmitBtn.textContent;
    elements.loginSubmitBtn.textContent = "Signing in…";

    try {
      const result = await window.FirstStep.apiRequest("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password })
      });

      window.FirstStep.setAuthSession(result.data);
      window.location.href = redirectTarget;
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        error.message || "Could not sign in.",
        error.errors || []
      );
    } finally {
      elements.loginSubmitBtn.disabled = false;
      elements.loginSubmitBtn.textContent = originalText;
    }
  });

  elements.signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    elements.statusBanner.hidden = true;

    const formData = new FormData(elements.signupForm);
    const fullName = String(formData.get("full_name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    const errors = [];
    if (fullName.length < 2 || fullName.length > 120) {
      errors.push("Full name must be between 2 and 120 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.push("Please enter a valid email address.");
    }
    if (password.length < 8) {
      errors.push("Password must be at least 8 characters long.");
    }

    if (errors.length > 0) {
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        "Please fix the highlighted issues:",
        errors
      );
      return;
    }

    elements.signupSubmitBtn.disabled = true;
    const originalText = elements.signupSubmitBtn.textContent;
    elements.signupSubmitBtn.textContent = "Creating account…";

    try {
      const result = await window.FirstStep.apiRequest("/auth/signup", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ full_name: fullName, email, password })
      });

      if (result.data && result.data.session) {
        window.FirstStep.setAuthSession(result.data);
        window.location.href = redirectTarget;
        return;
      }

      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "success",
        result.message || "Account created! Please check your email to confirm your account before logging in."
      );
      elements.signupForm.reset();
      switchTab("login");
      elements.statusBanner.hidden = false;
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        error.message || "Could not create account.",
        error.errors || []
      );
    } finally {
      elements.signupSubmitBtn.disabled = false;
      elements.signupSubmitBtn.textContent = originalText;
    }
  });
})();
