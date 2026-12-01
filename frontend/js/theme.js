"use strict";

(function () {
  const THEME_STORAGE_KEY = "firststep-theme";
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

  applyTheme(getSavedTheme());

  function initNavigationAndTheme() {
    applyTheme(getSavedTheme());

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
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    };

    const response = await fetch(url, config);
    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    if (!response.ok || !payload || payload.success === false) {
      const error = new Error(
        (payload && payload.message) || `Request failed (${response.status})`
      );
      error.status = response.status;
      error.errors = (payload && Array.isArray(payload.errors) && payload.errors) || [];
      throw error;
    }

    return payload;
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
    if (!EMAIL_REGEX.test(applicantEmail) || applicantEmail.length > 180) {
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

  window.FirstStep = {
    getApiBaseUrl,
    apiRequest,
    createInternshipCard,
    formatDate,
    validateInternshipForm,
    validateRegistrationForm,
    showStatusBanner
  };
})();
