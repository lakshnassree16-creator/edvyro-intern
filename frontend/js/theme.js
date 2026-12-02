"use strict";

(function () {
  const THEME_STORAGE_KEY = "firststep-theme";
  const AUTH_STORAGE_KEY = "firststep-auth";
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function getApiBaseUrl() {
    const fromAppConfig =
      window.APP_CONFIG && typeof window.APP_CONFIG.API_BASE_URL === "string"
        ? window.APP_CONFIG.API_BASE_URL.trim()
        : "";
    const fromOverride =
      typeof window.FIRSTSTEP_API_URL === "string" ? window.FIRSTSTEP_API_URL.trim() : "";
    const resolved = (fromOverride || fromAppConfig).replace(/\/+$/, "");
    return resolved;
  }

  const ACCENTS = [
    { accent: "#d8f36a", mark: "#edf4d2" },
    { accent: "#f28c72", mark: "#fbe6df" },
    { accent: "#b9a1d1", mark: "#eee7f4" },
    { accent: "#83b8aa", mark: "#e2f0eb" },
    { accent: "#e6bc68", mark: "#f7efd9" }
  ];

  function getSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_) {
      // Ignore storage access errors in restricted environments
    }
    return "dark";
  }

  function applyTheme(theme) {
    const safeTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", safeTheme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", safeTheme === "light" ? "#f5f2ec" : "#201b2c");
    }

    const toggleBtn = document.querySelector("#theme-toggle");
    if (toggleBtn) {
      const nextMode = safeTheme === "dark" ? "light" : "dark";
      const iconEl = toggleBtn.querySelector(".theme-icon");
      const labelEl = toggleBtn.querySelector(".theme-label");
      if (iconEl) {
        iconEl.textContent = safeTheme === "dark" ? "☀" : "☾";
      }
      if (labelEl) {
        labelEl.textContent = safeTheme === "dark" ? "Light mode" : "Dark mode";
      }
      toggleBtn.setAttribute("aria-label", `Switch to ${nextMode} mode`);
      toggleBtn.setAttribute("aria-pressed", String(safeTheme === "light"));
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {
      // Ignore storage access errors
    }
  }

  function getAuthSession() {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function setAuthSession(data) {
    if (!data || !data.session || !data.session.access_token || !data.user) {
      return;
    }
    const payload = {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token || "",
      expires_at: data.session.expires_at || null,
      user: data.user
    };
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage access errors
    }
    renderAuthNavigation();
  }

  function clearAuthSession() {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (_) {
      // Ignore storage access errors
    }
    renderAuthNavigation();
  }

  function getAccessToken() {
    const session = getAuthSession();
    return session && typeof session.access_token === "string" ? session.access_token : "";
  }

  function getCurrentUser() {
    const session = getAuthSession();
    return session && session.user ? session.user : null;
  }

  function sanitizeRedirectUrl(rawUrl, fallback = "dashboard.html") {
    if (!rawUrl || typeof rawUrl !== "string") return fallback;
    const trimmed = rawUrl.trim();
    if (!trimmed) return fallback;
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("//") ||
      trimmed.toLowerCase().startsWith("javascript:") ||
      trimmed.toLowerCase().startsWith("data:")
    ) {
      return fallback;
    }
    return trimmed;
  }

  function currentPageFile() {
    const parts = (window.location.pathname || "").split("/");
    return parts[parts.length - 1] || "index.html";
  }

  function createNavLink(label, href, activePage) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "nav-link";
    a.href = href;
    a.textContent = label;
    if (activePage === href) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
    li.append(a);
    return li;
  }

  function renderAuthNavigation() {
    const user = getCurrentUser();
    const role = user && user.role ? user.role : null;
    const activePage = currentPageFile();

    const navList = document.querySelector(".nav-links");
    if (navList) {
      navList.replaceChildren();
      navList.append(createNavLink("Home", "index.html", activePage));
      navList.append(createNavLink("Browse Internships", "internships.html", activePage));

      if (role === "admin") {
        navList.append(createNavLink("Admin Dashboard", "admin.html", activePage));
        navList.append(createNavLink("Add Internship", "add-internship.html", activePage));
        navList.append(createNavLink("Manage Internships", "manage-internships.html", activePage));
      } else if (role === "student") {
        navList.append(createNavLink("My Dashboard", "dashboard.html", activePage));
      }

      navList.append(createNavLink("About", "about.html", activePage));

      if (user) {
        const li = document.createElement("li");
        const logoutBtn = document.createElement("button");
        logoutBtn.type = "button";
        logoutBtn.className = "nav-link nav-logout-btn";
        logoutBtn.textContent = "Logout";
        logoutBtn.addEventListener("click", () => logout());
        li.append(logoutBtn);
        navList.append(li);
      } else {
        navList.append(createNavLink("Student Login", "login.html", activePage));
      }
    }

    const footerNav = document.querySelector(".footer-nav");
    if (footerNav) {
      footerNav.replaceChildren();
      const footerLinks = [
        { label: "Home", href: "index.html" },
        { label: "Browse Internships", href: "internships.html" },
        role === "student"
          ? { label: "My Dashboard", href: "dashboard.html" }
          : role === "admin"
          ? { label: "Admin Dashboard", href: "admin.html" }
          : { label: "Student Login", href: "login.html" },
        { label: "Admin Login", href: "admin-login.html" },
        { label: "About", href: "about.html" }
      ];
      footerLinks.forEach((item) => {
        const a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.label;
        footerNav.append(a);
      });
    }

    // Preserve Home hero secondary button cleanly for each role
    const heroSecondary = document.querySelector(".hero-button-secondary");
    if (heroSecondary) {
      if (role === "admin") {
        heroSecondary.href = "add-internship.html";
        heroSecondary.innerHTML = 'Add Internship <span aria-hidden="true">+</span>';
      } else if (role === "student") {
        heroSecondary.href = "dashboard.html";
        heroSecondary.innerHTML = 'My Dashboard <span aria-hidden="true">→</span>';
      } else {
        heroSecondary.href = "login.html";
        heroSecondary.innerHTML = 'Student Login <span aria-hidden="true">→</span>';
      }
    }

    const featuredEmptyAdd = document.querySelector("#featured-empty a");
    if (featuredEmptyAdd && role !== "admin") {
      featuredEmptyAdd.href = "internships.html";
      featuredEmptyAdd.textContent = "Browse Internships";
    }
  }

  applyTheme(getSavedTheme());

  function initNavigationAndTheme() {
    applyTheme(getSavedTheme());
    renderAuthNavigation();

    const toggleBtn = document.querySelector("#theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "light" ? "dark" : "light";
        applyTheme(next);
        saveTheme(next);
      });
    }

    const menuToggle = document.querySelector("#menu-toggle");
    const menuWrap = document.querySelector("#nav-menu-wrap");
    if (menuToggle && menuWrap) {
      menuToggle.addEventListener("click", () => {
        const isOpen = menuWrap.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavigationAndTheme);
  } else {
    initNavigationAndTheme();
  }

  async function refreshStoredSession() {
    const session = getAuthSession();
    const baseUrl = getApiBaseUrl();
    if (!session || !session.refresh_token || !baseUrl) {
      return false;
    }

    try {
      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload || payload.success === false || !payload.data?.session) {
        clearAuthSession();
        return false;
      }
      setAuthSession(payload.data);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function apiRequest(endpoint, options = {}) {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      const configError = new Error(
        "API_BASE_URL is not configured. Set API_BASE_URL in deployment settings or frontend/js/config.js."
      );
      configError.status = 0;
      configError.errors = [];
      throw configError;
    }

    const url = `${baseUrl}${endpoint}`;
    const token = options.skipAuth ? "" : getAccessToken();

    const buildConfig = (bearerToken) => ({
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        ...(options.headers || {})
      }
    });

    let response = await fetch(url, buildConfig(token));

    const isAuthEndpoint =
      endpoint.startsWith("/auth/login") ||
      endpoint.startsWith("/auth/signup") ||
      endpoint.startsWith("/auth/admin/login") ||
      endpoint.startsWith("/auth/refresh");

    if (response.status === 401 && !options._retried && !options.skipAuth && !isAuthEndpoint) {
      const refreshed = await refreshStoredSession();
      if (refreshed) {
        response = await fetch(url, buildConfig(getAccessToken()));
      }
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    if (!response.ok || !payload || payload.success === false) {
      if (response.status === 401 && !isAuthEndpoint) {
        clearAuthSession();
      }
      const error = new Error(
        (payload && payload.message) || `Request failed (${response.status})`
      );
      error.status = response.status;
      error.errors = (payload && Array.isArray(payload.errors) && payload.errors) || [];
      throw error;
    }

    return payload;
  }

  async function verifySessionWithServer() {
    const token = getAccessToken();
    if (!token) return null;

    try {
      const result = await apiRequest("/auth/me");
      const user = result.data && result.data.user ? result.data.user : null;
      if (user) {
        const current = getAuthSession();
        if (current) {
          current.user = user;
          try {
            window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(current));
          } catch (_) {
            // Ignore
          }
          renderAuthNavigation();
        }
      }
      return user;
    } catch (_) {
      return null;
    }
  }

  async function logout(redirectTo = "index.html") {
    try {
      if (getAccessToken()) {
        await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
      }
    } finally {
      clearAuthSession();
      window.location.href = redirectTo;
    }
  }

  /**
   * Protect pages that require a specific role ('student' or 'admin').
   * Returns { authorized: true, user } or redirects/returns { authorized: false, reason }.
   */
  async function requirePageRole(expectedRole, options = {}) {
    const loginUrl = options.loginUrl || (expectedRole === "admin" ? "admin-login.html" : "login.html");
    const currentRelative = `${currentPageFile()}${window.location.search || ""}`;
    const user = await verifySessionWithServer();

    if (!user) {
      window.location.href = `${loginUrl}?redirect=${encodeURIComponent(currentRelative)}`;
      return { authorized: false, reason: "unauthenticated", user: null };
    }

    if (expectedRole && user.role !== expectedRole) {
      return { authorized: false, reason: "forbidden", user };
    }

    return { authorized: true, reason: "ok", user };
  }

  function createMetaItem(value) {
    const item = document.createElement("span");
    item.className = "meta-item";
    const dot = document.createElement("span");
    dot.className = "meta-dot";
    dot.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = value;
    item.append(dot, text);
    return item;
  }

  /**
   * Build an internship card preserving FirstStep's visual card identity,
   * with clear View More Info and Register action buttons.
   */
  function createInternshipCard(item, index, handlers = {}) {
    const card = document.createElement("article");
    card.className = "internship-card";

    const palette = ACCENTS[index % ACCENTS.length];
    card.style.setProperty("--card-accent", palette.accent);
    card.style.setProperty("--mark-bg", palette.mark);
    card.style.animationDelay = `${Math.min(index * 55, 220)}ms`;

    const top = document.createElement("div");
    top.className = "card-top";

    const mark = document.createElement("span");
    mark.className = "company-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = (item.company || item.title || "I").trim().charAt(0).toUpperCase();

    const openings = document.createElement("span");
    openings.className = "openings";
    const openingCount = Number(item.openings);
    openings.textContent = `${Number.isFinite(openingCount) ? openingCount : 0} opening${
      openingCount === 1 ? "" : "s"
    }`;
    top.append(mark, openings);

    const title = document.createElement("h3");
    title.textContent = item.title || "Internship opportunity";

    const company = document.createElement("p");
    company.className = "company-name";
    company.textContent = item.company || "Company not specified";

    const domainLabel = document.createElement("span");
    domainLabel.className = "card-domain";
    domainLabel.textContent = item.domain || "General";

    const meta = document.createElement("div");
    meta.className = "card-meta";
    meta.append(
      createMetaItem(item.mode || "Mode not specified"),
      createMetaItem(item.location || "Location not specified"),
      createMetaItem(item.duration || "Duration flexible")
    );

    const skills = document.createElement("div");
    skills.className = "skills";
    skills.setAttribute("aria-label", "Skills");
    (Array.isArray(item.skills) ? item.skills : []).slice(0, 4).forEach((skillName) => {
      const skill = document.createElement("span");
      skill.className = "skill";
      skill.textContent = skillName;
      skills.append(skill);
    });

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn-secondary btn-sm";
    viewBtn.textContent = "View More Info";
    if (typeof handlers.onView === "function") {
      viewBtn.addEventListener("click", () => handlers.onView(item));
    }

    const registerBtn = document.createElement("button");
    registerBtn.type = "button";
    registerBtn.className = "btn-primary btn-sm";
    registerBtn.textContent = "Register";
    if (typeof handlers.onRegister === "function") {
      registerBtn.addEventListener("click", () => handlers.onRegister(item));
    }

    actions.append(viewBtn, registerBtn);

    card.append(top, title, company, domainLabel, meta, skills, actions);
    return card;
  }

  function formatDate(isoString) {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function validateInternshipForm(values) {
    const errors = [];
    const title = (values.title || "").trim();
    const company = (values.company || "").trim();
    const domain = (values.domain || "").trim();
    const location = (values.location || "").trim();
    const mode = (values.mode || "").trim();
    const duration = (values.duration || "").trim();
    const description = (values.description || "").trim();
    const skills = String(values.skills || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const openings = Number(values.openings);

    if (title.length < 2 || title.length > 150) {
      errors.push("Title must be between 2 and 150 characters.");
    }
    if (company.length < 2 || company.length > 150) {
      errors.push("Company must be between 2 and 150 characters.");
    }
    if (domain.length < 2 || domain.length > 100) {
      errors.push("Domain must be between 2 and 100 characters.");
    }
    if (location.length < 2 || location.length > 120) {
      errors.push("Location must be between 2 and 120 characters.");
    }
    if (!["Remote", "Hybrid", "On-site"].includes(mode)) {
      errors.push("Please choose a valid work mode (Remote, Hybrid, or On-site).");
    }
    if (duration.length < 2 || duration.length > 60) {
      errors.push("Duration must be between 2 and 60 characters.");
    }
    if (skills.length === 0) {
      errors.push("Enter at least one skill (comma-separated).");
    }
    if (!Number.isInteger(openings) || openings < 1 || openings > 1000) {
      errors.push("Openings must be a positive whole number (1 to 1000).");
    }
    if (description.length < 10 || description.length > 2000) {
      errors.push("Description must be between 10 and 2000 characters.");
    }

    return {
      isValid: errors.length === 0,
      errors,
      payload: {
        title,
        company,
        domain,
        location,
        mode,
        duration,
        skills,
        openings,
        description
      }
    };
  }

  function validateRegistrationForm(values) {
    const errors = [];
    const applicantName = (values.applicant_name || "").trim();
    const applicantEmail = (values.applicant_email || "").trim().toLowerCase();
    const relevantSkills = (values.relevant_skills || "").trim();
    const note = (values.note || "").trim();

    if (applicantName.length < 2 || applicantName.length > 120) {
      errors.push("Your name must be between 2 and 120 characters.");
    }
    if (applicantEmail && (!EMAIL_REGEX.test(applicantEmail) || applicantEmail.length > 180)) {
      errors.push("Please enter a valid email address.");
    }
    if (relevantSkills.length < 2 || relevantSkills.length > 300) {
      errors.push("Please enter your relevant skills (2 to 300 characters).");
    }
    if (note.length > 1000) {
      errors.push("Additional note must be 1000 characters or fewer.");
    }

    return {
      isValid: errors.length === 0,
      errors,
      payload: {
        applicant_name: applicantName,
        applicant_email: applicantEmail,
        relevant_skills: relevantSkills,
        note
      }
    };
  }

  function showStatusBanner(container, type, title, details = []) {
    if (!container) return;
    container.hidden = false;
    container.className = `status-banner ${type === "success" ? "is-success" : "is-error"}`;
    container.replaceChildren();

    const heading = document.createElement("strong");
    heading.textContent = title;
    container.append(heading);

    if (Array.isArray(details) && details.length > 0) {
      const list = document.createElement("ul");
      details.forEach((msg) => {
        const li = document.createElement("li");
        li.textContent = msg;
        list.append(li);
      });
      container.append(list);
    }
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case "Accepted":
        return "status-pill status-accepted";
      case "Rejected":
        return "status-pill status-rejected";
      case "Under Review":
        return "status-pill status-review";
      default:
        return "status-pill status-pending";
    }
  }

  window.FirstStep = {
    getApiBaseUrl,
    apiRequest,
    getAuthSession,
    setAuthSession,
    clearAuthSession,
    getAccessToken,
    getCurrentUser,
    verifySessionWithServer,
    requirePageRole,
    logout,
    sanitizeRedirectUrl,
    renderAuthNavigation,
    createInternshipCard,
    formatDate,
    validateInternshipForm,
    validateRegistrationForm,
    showStatusBanner,
    getStatusBadgeClass
  };
})();
