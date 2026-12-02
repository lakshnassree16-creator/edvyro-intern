"use strict";

(function () {
  const PAGE_LIMIT = 6;
  const STATUS_OPTIONS = ["Pending", "Under Review", "Accepted", "Rejected"];

  const elements = {
    welcome: document.querySelector("#admin-welcome"),
    deniedPanel: document.querySelector("#admin-denied"),
    workspace: document.querySelector("#admin-workspace"),
    statusBanner: document.querySelector("#admin-status"),

    statInternships: document.querySelector("#admin-stat-internships"),
    statOpenings: document.querySelector("#admin-stat-openings"),
    statApplications: document.querySelector("#admin-stat-applications"),
    statPending: document.querySelector("#admin-stat-pending"),

    tabInternships: document.querySelector("#admin-tab-internships"),
    tabApplications: document.querySelector("#admin-tab-applications"),
    panelInternships: document.querySelector("#panel-internships"),
    panelApplications: document.querySelector("#panel-applications"),

    internshipSearchForm: document.querySelector("#admin-internship-search-form"),
    internshipSearch: document.querySelector("#admin-internship-search"),
    internshipsList: document.querySelector("#admin-internships-list"),
    internshipsPagination: document.querySelector("#admin-internships-pagination"),
    internshipsPageInfo: document.querySelector("#admin-internships-page-info"),
    internshipsPageControls: document.querySelector("#admin-internships-page-controls"),

    appSearchForm: document.querySelector("#admin-app-search-form"),
    appSearch: document.querySelector("#admin-app-search"),
    appStatusFilter: document.querySelector("#admin-app-status-filter"),
    appsEmpty: document.querySelector("#admin-apps-empty"),
    appsList: document.querySelector("#admin-apps-list"),

    editModal: document.querySelector("#admin-edit-modal"),
    editForm: document.querySelector("#admin-edit-form"),
    editStatus: document.querySelector("#admin-edit-status"),
    editSaveBtn: document.querySelector("#admin-edit-save-btn"),
    editCloseBtns: document.querySelectorAll("[data-close-admin-edit]"),

    deleteModal: document.querySelector("#admin-delete-modal"),
    deleteTargetText: document.querySelector("#admin-delete-target-text"),
    deleteConfirmBtn: document.querySelector("#admin-confirm-delete-btn"),
    deleteCloseBtns: document.querySelectorAll("[data-close-admin-delete]")
  };

  let state = {
    internshipPage: 1,
    internshipSearch: "",
    appSearch: "",
    appStatus: "all",
    editingId: null,
    deletingItem: null
  };

  let internshipDebounce = null;
  let appDebounce = null;

  function switchTab(tabName) {
    const isApps = tabName === "applications";
    elements.tabInternships.classList.toggle("is-active", !isApps);
    elements.tabApplications.classList.toggle("is-active", isApps);
    elements.tabInternships.setAttribute("aria-selected", String(!isApps));
    elements.tabApplications.setAttribute("aria-selected", String(isApps));
    elements.panelInternships.hidden = isApps;
    elements.panelApplications.hidden = !isApps;
  }

  elements.tabInternships.addEventListener("click", () => switchTab("internships"));
  elements.tabApplications.addEventListener("click", () => switchTab("applications"));

  async function loadStats() {
    try {
      const [metaRes, appsRes] = await Promise.all([
        window.FirstStep.apiRequest("/internships/meta"),
        window.FirstStep.apiRequest("/applications")
      ]);
      const meta = metaRes.data || {};
      const apps = Array.isArray(appsRes.data) ? appsRes.data : [];
      elements.statInternships.textContent = String(meta.totalInternships ?? 0);
      elements.statOpenings.textContent = String(meta.totalOpenings ?? 0);
      elements.statApplications.textContent = String(apps.length);
      elements.statPending.textContent = String(
        apps.filter((a) => a.status === "Pending" || a.status === "Under Review").length
      );
    } catch (_) {
      // Non-fatal stats error
    }
  }

  async function loadInternships() {
    elements.internshipsPagination.hidden = true;
    elements.internshipsList.innerHTML =
      '<p class="loading-state">Loading internships<span class="loading-dots">...</span></p>';

    const params = new URLSearchParams({
      page: String(state.internshipPage),
      limit: String(PAGE_LIMIT)
    });
    if (state.internshipSearch) {
      params.set("search", state.internshipSearch);
    }

    try {
      const result = await window.FirstStep.apiRequest(`/internships?${params.toString()}`);
      const items = Array.isArray(result.data) ? result.data : [];
      const pagination = result.pagination || { page: 1, limit: PAGE_LIMIT, total: items.length, totalPages: 1 };

      elements.internshipsList.replaceChildren();
      if (items.length === 0) {
        elements.internshipsList.innerHTML = '<p class="loading-state">No internship listings matched your filter.</p>';
        return;
      }

      items.forEach((item) => {
        elements.internshipsList.append(createInternshipRow(item));
      });
      renderInternshipsPagination(pagination);
    } catch (error) {
      elements.internshipsList.replaceChildren();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        error.message || "Could not load internships."
      );
    }
  }

  function createInternshipRow(item) {
    const row = document.createElement("article");
    row.className = "manage-row";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.title;

    const sub = document.createElement("p");
    sub.className = "manage-sub";
    sub.textContent = `${item.company} • ${item.location} • Updated ${window.FirstStep.formatDate(
      item.updated_at || item.created_at
    )}`;

    const badges = document.createElement("div");
    badges.className = "manage-badges";
    [item.domain, item.mode, item.duration].forEach((text) => {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = text;
      badges.append(b);
    });
    const openings = document.createElement("span");
    openings.className = "badge badge-accent";
    openings.textContent = `${item.openings} opening${item.openings === 1 ? "" : "s"}`;
    badges.append(openings);

    info.append(title, sub, badges);

    const actions = document.createElement("div");
    actions.className = "manage-actions";

    const viewLink = document.createElement("a");
    viewLink.className = "btn-secondary btn-sm";
    viewLink.href = `internships.html?id=${encodeURIComponent(item.id)}`;
    viewLink.textContent = "View";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-secondary btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditModal(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-danger btn-sm";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => openDeleteModal(item));

    actions.append(viewLink, editBtn, deleteBtn);
    row.append(info, actions);
    return row;
  }

  function renderInternshipsPagination(pagination) {
    const { page, total, totalPages } = pagination;
    elements.internshipsPagination.hidden = false;
    elements.internshipsPageInfo.textContent = `Page ${page} of ${totalPages} (${total} total records)`;
    elements.internshipsPageControls.replaceChildren();

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "page-btn";
    prevBtn.textContent = "← Previous";
    prevBtn.disabled = page <= 1;
    prevBtn.addEventListener("click", () => {
      if (state.internshipPage > 1) {
        state.internshipPage -= 1;
        loadInternships();
      }
    });
    elements.internshipsPageControls.append(prevBtn);

    for (let num = 1; num <= totalPages; num += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `page-btn${num === page ? " is-active" : ""}`;
      btn.textContent = String(num);
      btn.addEventListener("click", () => {
        state.internshipPage = num;
        loadInternships();
      });
      elements.internshipsPageControls.append(btn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "Next →";
    nextBtn.disabled = page >= totalPages;
    nextBtn.addEventListener("click", () => {
      if (state.internshipPage < totalPages) {
        state.internshipPage += 1;
        loadInternships();
      }
    });
    elements.internshipsPageControls.append(nextBtn);
  }

  async function loadApplications() {
    elements.appsEmpty.hidden = true;
    elements.appsList.innerHTML =
      '<p class="loading-state">Loading student applications<span class="loading-dots">...</span></p>';

    const params = new URLSearchParams();
    if (state.appStatus && state.appStatus !== "all") {
      params.set("status", state.appStatus);
    }
    if (state.appSearch) {
      params.set("search", state.appSearch);
    }

    const query = params.toString();
    try {
      const result = await window.FirstStep.apiRequest(`/applications${query ? `?${query}` : ""}`);
      const apps = Array.isArray(result.data) ? result.data : [];

      elements.appsList.replaceChildren();
      if (apps.length === 0) {
        elements.appsEmpty.hidden = false;
        return;
      }

      apps.forEach((app) => {
        elements.appsList.append(createApplicationAdminRow(app));
      });
    } catch (error) {
      elements.appsList.replaceChildren();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        error.message || "Could not load student applications."
      );
    }
  }

  function createApplicationAdminRow(app) {
    const row = document.createElement("article");
    row.className = "manage-row";

    const info = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = `${app.applicant_name} — ${app.internship_title}`;

    const sub = document.createElement("p");
    sub.className = "manage-sub";
    sub.textContent = `${app.applicant_email} • ${app.company} (${app.domain}) • Applied ${window.FirstStep.formatDate(
      app.created_at
    )}`;

    const badges = document.createElement("div");
    badges.className = "manage-badges";

    const statusBadge = document.createElement("span");
    statusBadge.className = window.FirstStep.getStatusBadgeClass(app.status);
    statusBadge.textContent = app.status;

    const skillsBadge = document.createElement("span");
    skillsBadge.className = "badge";
    skillsBadge.textContent = `Skills: ${app.relevant_skills}`;

    badges.append(statusBadge, skillsBadge);
    info.append(title, sub, badges);

    if (app.note) {
      const note = document.createElement("p");
      note.className = "application-note";
      note.textContent = `Note: ${app.note}`;
      info.append(note);
    }

    const controls = document.createElement("div");
    controls.className = "admin-status-control";

    const select = document.createElement("select");
    select.setAttribute("aria-label", `Application status for ${app.applicant_name}`);
    STATUS_OPTIONS.forEach((opt) => {
      const option = new Option(opt, opt);
      option.selected = opt === app.status;
      select.add(option);
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-primary btn-sm";
    saveBtn.textContent = "Update Status";
    saveBtn.addEventListener("click", async () => {
      const nextStatus = select.value;
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving…";
      try {
        await window.FirstStep.apiRequest(`/applications/${encodeURIComponent(app.id)}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus })
        });
        statusBadge.className = window.FirstStep.getStatusBadgeClass(nextStatus);
        statusBadge.textContent = nextStatus;
        window.FirstStep.showStatusBanner(
          elements.statusBanner,
          "success",
          `Updated ${app.applicant_name}'s application status to "${nextStatus}".`
        );
        loadStats();
      } catch (error) {
        window.FirstStep.showStatusBanner(
          elements.statusBanner,
          "error",
          error.message || "Could not update status.",
          error.errors || []
        );
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Update Status";
      }
    });

    controls.append(select, saveBtn);
    row.append(info, controls);
    return row;
  }

  async function openEditModal(id) {
    state.editingId = id;
    elements.editStatus.hidden = true;
    elements.editModal.hidden = false;

    try {
      const result = await window.FirstStep.apiRequest(`/internships/${encodeURIComponent(id)}`);
      const item = result.data;
      elements.editForm.elements.title.value = item.title || "";
      elements.editForm.elements.company.value = item.company || "";
      elements.editForm.elements.domain.value = item.domain || "";
      elements.editForm.elements.location.value = item.location || "";
      elements.editForm.elements.mode.value = item.mode || "Remote";
      elements.editForm.elements.duration.value = item.duration || "";
      elements.editForm.elements.openings.value = item.openings || 1;
      elements.editForm.elements.skills.value = Array.isArray(item.skills) ? item.skills.join(", ") : "";
      elements.editForm.elements.description.value = item.description || "";
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.editStatus,
        "error",
        error.message || "Could not load internship details."
      );
    }
  }

  function closeEditModal() {
    elements.editModal.hidden = true;
    state.editingId = null;
  }

  function openDeleteModal(item) {
    state.deletingItem = item;
    elements.deleteTargetText.textContent = `Are you sure you want to delete "${item.title}" at ${item.company}?`;
    elements.deleteModal.hidden = false;
  }

  function closeDeleteModal() {
    elements.deleteModal.hidden = true;
    state.deletingItem = null;
  }

  elements.editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.editingId) return;

    const formData = new FormData(elements.editForm);
    const values = {
      title: formData.get("title"),
      company: formData.get("company"),
      domain: formData.get("domain"),
      location: formData.get("location"),
      mode: formData.get("mode"),
      duration: formData.get("duration"),
      openings: formData.get("openings"),
      skills: formData.get("skills"),
      description: formData.get("description")
    };

    const validation = window.FirstStep.validateInternshipForm(values);
    if (!validation.isValid) {
      window.FirstStep.showStatusBanner(
        elements.editStatus,
        "error",
        "Please fix the validation errors:",
        validation.errors
      );
      return;
    }

    elements.editSaveBtn.disabled = true;
    elements.editSaveBtn.textContent = "Updating…";
    try {
      const result = await window.FirstStep.apiRequest(
        `/internships/${encodeURIComponent(state.editingId)}`,
        { method: "PUT", body: JSON.stringify(validation.payload) }
      );
      closeEditModal();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "success",
        `Updated "${result.data.title}" successfully.`
      );
      loadInternships();
      loadStats();
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.editStatus,
        "error",
        error.message || "Update failed.",
        error.errors || []
      );
    } finally {
      elements.editSaveBtn.disabled = false;
      elements.editSaveBtn.textContent = "Save Changes";
    }
  });

  elements.deleteConfirmBtn.addEventListener("click", async () => {
    if (!state.deletingItem) return;
    const target = state.deletingItem;
    elements.deleteConfirmBtn.disabled = true;
    elements.deleteConfirmBtn.textContent = "Deleting…";

    try {
      await window.FirstStep.apiRequest(`/internships/${encodeURIComponent(target.id)}`, {
        method: "DELETE"
      });
      closeDeleteModal();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "success",
        `Deleted "${target.title}" at ${target.company}.`
      );
      loadInternships();
      loadStats();
    } catch (error) {
      closeDeleteModal();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "error",
        error.message || "Could not delete internship.",
        error.errors || []
      );
    } finally {
      elements.deleteConfirmBtn.disabled = false;
      elements.deleteConfirmBtn.textContent = "Confirm Delete";
    }
  });

  elements.internshipSearch.addEventListener("input", () => {
    window.clearTimeout(internshipDebounce);
    internshipDebounce = window.setTimeout(() => {
      state.internshipSearch = elements.internshipSearch.value.trim();
      state.internshipPage = 1;
      loadInternships();
    }, 250);
  });

  elements.appSearch.addEventListener("input", () => {
    window.clearTimeout(appDebounce);
    appDebounce = window.setTimeout(() => {
      state.appSearch = elements.appSearch.value.trim();
      loadApplications();
    }, 250);
  });

  elements.appStatusFilter.addEventListener("change", () => {
    state.appStatus = elements.appStatusFilter.value;
    loadApplications();
  });

  if (elements.internshipSearchForm) {
    elements.internshipSearchForm.addEventListener("submit", (e) => e.preventDefault());
  }
  if (elements.appSearchForm) {
    elements.appSearchForm.addEventListener("submit", (e) => e.preventDefault());
  }

  elements.editCloseBtns.forEach((btn) => btn.addEventListener("click", closeEditModal));
  elements.deleteCloseBtns.forEach((btn) => btn.addEventListener("click", closeDeleteModal));

  elements.editModal.addEventListener("click", (e) => {
    if (e.target === elements.editModal) closeEditModal();
  });
  elements.deleteModal.addEventListener("click", (e) => {
    if (e.target === elements.deleteModal) closeDeleteModal();
  });

  async function initAdminDashboard() {
    const authCheck = await window.FirstStep.requirePageRole("admin", {
      loginUrl: "admin-login.html"
    });

    if (!authCheck.authorized) {
      if (authCheck.reason === "forbidden") {
        elements.welcome.textContent = "Access denied.";
        elements.deniedPanel.hidden = false;
      }
      return;
    }

    elements.welcome.textContent = `Signed in as ${authCheck.user.full_name || "Admin"} (${authCheck.user.email}). Manage internship postings and review student applications.`;
    elements.workspace.hidden = false;

    loadStats();
    loadInternships();
    loadApplications();
  }

  initAdminDashboard();
})();
