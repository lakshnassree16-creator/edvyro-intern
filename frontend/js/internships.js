"use strict";

(function () {
  const PAGE_LIMIT = 6;

  const elements = {
    list: document.querySelector("#internship-list"),
    search: document.querySelector("#search-input"),
    domain: document.querySelector("#domain-filter"),
    form: document.querySelector("#filter-form"),
    count: document.querySelector("#result-count"),
    empty: document.querySelector("#empty-state"),
    error: document.querySelector("#error-state"),
    errorText: document.querySelector("#error-message"),
    retry: document.querySelector("#retry-button"),
    emptyReset: document.querySelector("#empty-reset"),
    quickFilters: document.querySelector("#quick-filters"),
    pagination: document.querySelector("#pagination"),
    paginationInfo: document.querySelector("#pagination-info"),
    paginationControls: document.querySelector("#pagination-controls"),

    // View More Info modal
    detailModal: document.querySelector("#detail-modal"),
    detailTitle: document.querySelector("#detail-title"),
    detailCompany: document.querySelector("#detail-company"),
    detailDomain: document.querySelector("#detail-domain"),
    detailMode: document.querySelector("#detail-mode"),
    detailLocation: document.querySelector("#detail-location"),
    detailDuration: document.querySelector("#detail-duration"),
    detailOpenings: document.querySelector("#detail-openings"),
    detailUpdated: document.querySelector("#detail-updated"),
    detailDescription: document.querySelector("#detail-description"),
    detailSkills: document.querySelector("#detail-skills"),
    detailEditLink: document.querySelector("#detail-edit-link"),
    detailRegisterBtn: document.querySelector("#detail-register-btn"),
    detailCloseBtns: document.querySelectorAll("[data-close-detail]"),

    // Register modal
    registerModal: document.querySelector("#register-modal"),
    registerForm: document.querySelector("#register-form"),
    registerStatus: document.querySelector("#register-status"),
    registerRoleTitle: document.querySelector("#register-role-title"),
    registerRoleMeta: document.querySelector("#register-role-meta"),
    registerSubmitBtn: document.querySelector("#register-submit-btn"),
    registerCloseBtns: document.querySelectorAll("[data-close-register]")
  };

  let state = {
    page: 1,
    search: "",
    domain: "all",
    selectedInternship: null
  };

  let debounceTimer = null;
  let lastFocusedEl = null;

  async function loadDomains() {
    try {
      const result = await window.FirstStep.apiRequest("/internships/meta");
      const activeDomains = Array.isArray(result.data?.domains) ? result.data.domains : [];
      const supported = Array.isArray(result.data?.supportedCategories)
        ? result.data.supportedCategories
        : [];
      const merged = Array.from(new Set([...supported, ...activeDomains])).sort((a, b) =>
        a.localeCompare(b)
      );
      populateDomainControls(merged);
    } catch (error) {
      console.error("Failed to load domain metadata:", error);
    }
  }

  function populateDomainControls(domains) {
    const currentValue = elements.domain.value || "all";
    elements.domain.replaceChildren(new Option("All domains", "all"));
    elements.quickFilters.replaceChildren();

    addQuickChip("All roles", "all");
    domains.forEach((domain) => {
      elements.domain.add(new Option(domain, domain));
      addQuickChip(domain, domain);
    });

    elements.domain.value = domains.includes(currentValue) ? currentValue : "all";
    syncQuickChips();
  }

  function addQuickChip(label, domain) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quick-chip";
    button.dataset.domain = domain;
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      state.domain = domain;
      state.page = 1;
      elements.domain.value = domain;
      syncQuickChips();
      loadInternships();
    });
    elements.quickFilters.append(button);
  }

  function syncQuickChips() {
    elements.quickFilters.querySelectorAll(".quick-chip").forEach((chip) => {
      const active = chip.dataset.domain === state.domain;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  async function loadInternships() {
    elements.error.hidden = true;
    elements.empty.hidden = true;
    elements.pagination.hidden = true;
    elements.list.innerHTML =
      '<p class="loading-state">Finding opportunities<span class="loading-dots">...</span></p>';
    elements.count.textContent = "Loading opportunities…";

    const params = new URLSearchParams({
      page: String(state.page),
      limit: String(PAGE_LIMIT)
    });

    if (state.search) {
      params.set("search", state.search);
    }
    if (state.domain && state.domain !== "all") {
      params.set("domain", state.domain);
    }

    try {
      const result = await window.FirstStep.apiRequest(`/internships?${params.toString()}`);
      const items = Array.isArray(result.data) ? result.data : [];
      const pagination = result.pagination || {
        page: 1,
        limit: PAGE_LIMIT,
        total: items.length,
        totalPages: 1
      };

      elements.list.replaceChildren();
      elements.count.textContent = `${pagination.total} ${
        pagination.total === 1 ? "opportunity" : "opportunities"
      } found`;

      if (items.length === 0) {
        elements.empty.hidden = false;
        return;
      }

      const cards = items.map((item, index) =>
        window.FirstStep.createInternshipCard(item, index, {
          onView: (selected) => openInternshipDetails(selected.id),
          onRegister: (selected) => openRegisterModal(selected)
        })
      );
      elements.list.append(...cards);
      renderPagination(pagination);
    } catch (error) {
      console.error("Failed to fetch internships:", error);
      elements.list.replaceChildren();
      elements.count.textContent = "Opportunities unavailable";
      if (elements.errorText) {
        elements.errorText.textContent =
          "Unable to reach the internship API server. Please check your connection and try again.";
      }
      elements.error.hidden = false;
    }
  }

  function renderPagination(pagination) {
    const { page, total, totalPages } = pagination;
    if (total === 0) {
      elements.pagination.hidden = true;
      return;
    }

    elements.pagination.hidden = false;
    elements.paginationInfo.textContent = `Page ${page} of ${totalPages} (${total} total ${
      total === 1 ? "record" : "records"
    })`;
    elements.paginationControls.replaceChildren();

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "page-btn";
    prevBtn.textContent = "← Previous";
    prevBtn.disabled = page <= 1;
    prevBtn.addEventListener("click", () => {
      if (state.page > 1) {
        state.page -= 1;
        loadInternships();
      }
    });
    elements.paginationControls.append(prevBtn);

    for (let num = 1; num <= totalPages; num += 1) {
      const pageBtn = document.createElement("button");
      pageBtn.type = "button";
      pageBtn.className = `page-btn${num === page ? " is-active" : ""}`;
      pageBtn.textContent = String(num);
      pageBtn.setAttribute("aria-label", `Go to page ${num}`);
      if (num === page) {
        pageBtn.setAttribute("aria-current", "page");
      }
      pageBtn.addEventListener("click", () => {
        if (state.page !== num) {
          state.page = num;
          loadInternships();
        }
      });
      elements.paginationControls.append(pageBtn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "Next →";
    nextBtn.disabled = page >= totalPages;
    nextBtn.addEventListener("click", () => {
      if (state.page < totalPages) {
        state.page += 1;
        loadInternships();
      }
    });
    elements.paginationControls.append(nextBtn);
  }

  async function openInternshipDetails(id) {
    lastFocusedEl = document.activeElement;
    elements.detailModal.hidden = false;
    elements.detailTitle.textContent = "Loading internship…";
    elements.detailCompany.textContent = "";
    elements.detailDescription.textContent = "Fetching details from the API…";
    elements.detailSkills.replaceChildren();
    state.selectedInternship = null;

    try {
      const result = await window.FirstStep.apiRequest(`/internships/${encodeURIComponent(id)}`);
      const item = result.data;
      state.selectedInternship = item;

      elements.detailTitle.textContent = item.title;
      elements.detailCompany.textContent = item.company;
      elements.detailDomain.textContent = item.domain;
      elements.detailMode.textContent = item.mode;
      elements.detailLocation.textContent = item.location;
      elements.detailDuration.textContent = item.duration;
      elements.detailOpenings.textContent = `${item.openings} opening${
        item.openings === 1 ? "" : "s"
      }`;
      elements.detailUpdated.textContent = window.FirstStep.formatDate(
        item.updated_at || item.created_at
      );
      elements.detailDescription.textContent = item.description;

      elements.detailSkills.replaceChildren();
      (Array.isArray(item.skills) ? item.skills : []).forEach((skillName) => {
        const chip = document.createElement("span");
        chip.className = "skill";
        chip.textContent = skillName;
        elements.detailSkills.append(chip);
      });

      if (elements.detailEditLink) {
        const currentUser = window.FirstStep.getCurrentUser();
        const isAdmin = Boolean(currentUser && currentUser.role === "admin");
        elements.detailEditLink.hidden = !isAdmin;
        elements.detailEditLink.href = `manage-internships.html?edit=${encodeURIComponent(item.id)}`;
      }
    } catch (error) {
      elements.detailTitle.textContent = "Could not load details";
      elements.detailDescription.textContent =
        error.message || "Internship details are unavailable.";
    }
  }

  function closeDetailModal() {
    elements.detailModal.hidden = true;
    if (lastFocusedEl instanceof HTMLElement) {
      lastFocusedEl.focus();
    }
  }

  async function openRegisterModalById(id) {
    try {
      const user = await window.FirstStep.verifySessionWithServer();
      if (!user) {
        window.location.href = `login.html?redirect=${encodeURIComponent(
          `internships.html?register=${id}`
        )}`;
        return;
      }
      const result = await window.FirstStep.apiRequest(`/internships/${encodeURIComponent(id)}`);
      await openRegisterModal(result.data, user);
    } catch (error) {
      console.error("Failed to fetch internship for registration:", error);
    }
  }

  async function openRegisterModal(item, verifiedUser = null) {
    if (!item) return;

    const user = verifiedUser || (await window.FirstStep.verifySessionWithServer());
    if (!user) {
      window.location.href = `login.html?redirect=${encodeURIComponent(
        `internships.html?register=${item.id}`
      )}`;
      return;
    }

    lastFocusedEl = document.activeElement;
    state.selectedInternship = item;
    elements.detailModal.hidden = true;

    elements.registerForm.reset();
    elements.registerStatus.hidden = true;
    elements.registerRoleTitle.textContent = item.title;
    elements.registerRoleMeta.textContent = `${item.company} • ${item.domain} • ${item.mode} (${item.location})`;

    const nameInput = elements.registerForm.elements.applicant_name;
    const emailInput = elements.registerForm.elements.applicant_email;

    if (user.role === "admin") {
      elements.registerModal.hidden = false;
      elements.registerForm.hidden = true;
      window.FirstStep.showStatusBanner(
        elements.registerStatus,
        "error",
        "Student account required to apply.",
        ["Administrator accounts cannot submit student internship applications."]
      );
      return;
    }

    elements.registerForm.hidden = false;
    if (nameInput && user.full_name) {
      nameInput.value = user.full_name;
    }
    if (emailInput && user.email) {
      emailInput.value = user.email;
      emailInput.readOnly = true;
    }

    elements.registerModal.hidden = false;

    const skillsInput = elements.registerForm.elements.relevant_skills;
    if (skillsInput) skillsInput.focus();
  }

  function closeRegisterModal() {
    elements.registerModal.hidden = true;
    if (lastFocusedEl instanceof HTMLElement) {
      lastFocusedEl.focus();
    }
  }

  if (elements.detailRegisterBtn) {
    elements.detailRegisterBtn.addEventListener("click", () => {
      if (state.selectedInternship) {
        openRegisterModal(state.selectedInternship);
      }
    });
  }

  if (elements.registerForm) {
    elements.registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!state.selectedInternship) return;

      const formData = new FormData(elements.registerForm);
      const values = {
        applicant_name: formData.get("applicant_name"),
        applicant_email: formData.get("applicant_email"),
        relevant_skills: formData.get("relevant_skills"),
        note: formData.get("note")
      };

      const validation = window.FirstStep.validateRegistrationForm(values);
      if (!validation.isValid) {
        window.FirstStep.showStatusBanner(
          elements.registerStatus,
          "error",
          "Please review your registration details:",
          validation.errors
        );
        return;
      }

      elements.registerSubmitBtn.disabled = true;
      const originalText = elements.registerSubmitBtn.textContent;
      elements.registerSubmitBtn.textContent = "Submitting…";

      try {
        const result = await window.FirstStep.apiRequest("/applications", {
          method: "POST",
          body: JSON.stringify({
            internship_id: state.selectedInternship.id,
            applicant_name: validation.payload.applicant_name,
            relevant_skills: validation.payload.relevant_skills,
            note: validation.payload.note
          })
        });

        const details = [];
        if (result.data && result.data.email_note) {
          details.push(result.data.email_note);
        }
        details.push("You can view and track this application in My Dashboard.");

        window.FirstStep.showStatusBanner(
          elements.registerStatus,
          "success",
          result.message || "Application submitted successfully.",
          details
        );

        const viewAppsLink = document.createElement("a");
        viewAppsLink.href = "dashboard.html";
        viewAppsLink.className = "btn-secondary btn-sm";
        viewAppsLink.style.marginTop = "10px";
        viewAppsLink.textContent = "Go to My Applications →";
        elements.registerStatus.append(viewAppsLink);

        elements.registerForm.reset();
        const user = window.FirstStep.getCurrentUser();
        if (user) {
          if (elements.registerForm.elements.applicant_name && user.full_name) {
            elements.registerForm.elements.applicant_name.value = user.full_name;
          }
          if (elements.registerForm.elements.applicant_email && user.email) {
            elements.registerForm.elements.applicant_email.value = user.email;
          }
        }
      } catch (error) {
        if (error.status === 401) {
          window.location.href = `login.html?redirect=${encodeURIComponent(
            `internships.html?register=${state.selectedInternship.id}`
          )}`;
          return;
        }
        window.FirstStep.showStatusBanner(
          elements.registerStatus,
          "error",
          error.message || "Could not submit application.",
          error.errors && error.errors.length > 0
            ? error.errors
            : ["Ensure you are signed in as a student and connected to the API server."]
        );
      } finally {
        elements.registerSubmitBtn.disabled = false;
        elements.registerSubmitBtn.textContent = originalText;
      }
    });
  }

  elements.search.addEventListener("input", () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      state.search = elements.search.value.trim();
      state.page = 1;
      loadInternships();
    }, 250);
  });

  elements.domain.addEventListener("change", () => {
    state.domain = elements.domain.value;
    state.page = 1;
    syncQuickChips();
    loadInternships();
  });

  elements.form.addEventListener("reset", () => {
    window.requestAnimationFrame(() => {
      state.search = "";
      state.domain = "all";
      state.page = 1;
      syncQuickChips();
      loadInternships();
    });
  });

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  elements.retry.addEventListener("click", () => {
    loadDomains();
    loadInternships();
  });

  elements.emptyReset.addEventListener("click", () => {
    elements.form.reset();
    elements.search.focus();
  });

  elements.detailCloseBtns.forEach((btn) => btn.addEventListener("click", closeDetailModal));
  elements.registerCloseBtns.forEach((btn) => btn.addEventListener("click", closeRegisterModal));

  elements.detailModal.addEventListener("click", (event) => {
    if (event.target === elements.detailModal) closeDetailModal();
  });

  elements.registerModal.addEventListener("click", (event) => {
    if (event.target === elements.registerModal) closeRegisterModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!elements.detailModal.hidden) closeDetailModal();
      if (!elements.registerModal.hidden) closeRegisterModal();
      return;
    }

    const target = event.target;
    const isTyping =
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

    if (event.key === "/" && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      elements.search.focus();
    }
  });

  const urlParams = new URLSearchParams(window.location.search);
  const initialId = urlParams.get("id");
  const initialRegisterId = urlParams.get("register");

  loadDomains();
  loadInternships();

  if (initialId && /^\d+$/.test(initialId)) {
    openInternshipDetails(initialId);
  } else if (initialRegisterId && /^\d+$/.test(initialRegisterId)) {
    openRegisterModalById(initialRegisterId);
  }
})();
