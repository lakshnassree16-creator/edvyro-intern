"use strict";

(function () {
  const PAGE_LIMIT = 6;

  const elements = {
    list: document.querySelector("#manage-list"),
    searchForm: document.querySelector("#manage-search-form"),
    searchInput: document.querySelector("#manage-search-input"),
    statusBanner: document.querySelector("#manage-status"),
    errorState: document.querySelector("#manage-error"),
    emptyState: document.querySelector("#manage-empty"),
    retryBtn: document.querySelector("#manage-retry-btn"),
    pagination: document.querySelector("#manage-pagination"),
    paginationInfo: document.querySelector("#manage-pagination-info"),
    paginationControls: document.querySelector("#manage-pagination-controls"),

    // Edit modal
    editModal: document.querySelector("#edit-modal"),
    editForm: document.querySelector("#edit-internship-form"),
    editBanner: document.querySelector("#edit-status"),
    editSaveBtn: document.querySelector("#edit-save-btn"),
    editCloseBtns: document.querySelectorAll("[data-close-edit]"),

    // Delete modal
    deleteModal: document.querySelector("#delete-modal"),
    deleteTargetText: document.querySelector("#delete-target-text"),
    deleteConfirmBtn: document.querySelector("#confirm-delete-btn"),
    deleteCloseBtns: document.querySelectorAll("[data-close-delete]")
  };

  let state = {
    page: 1,
    search: "",
    editingId: null,
    deletingItem: null
  };

  let debounceTimer = null;

  async function loadInternships() {
    elements.errorState.hidden = true;
    elements.emptyState.hidden = true;
    elements.pagination.hidden = true;
    elements.list.innerHTML =
      '<p class="loading-state">Loading internship records<span class="loading-dots">...</span></p>';

    const params = new URLSearchParams({
      page: String(state.page),
      limit: String(PAGE_LIMIT)
    });
    if (state.search) {
      params.set("search", state.search);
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

      if (items.length === 0) {
        if (state.page > 1) {
          state.page -= 1;
          return loadInternships();
        }
        elements.emptyState.hidden = false;
        return;
      }

      items.forEach((item) => {
        elements.list.append(createManageRow(item));
      });

      renderPagination(pagination);
    } catch (error) {
      console.error("Failed to load internships for management:", error);
      elements.list.replaceChildren();
      elements.errorState.hidden = false;
    }
  }

  function createManageRow(item) {
    const row = document.createElement("article");
    row.className = "manage-row";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = `${item.title}`;

    const sub = document.createElement("p");
    sub.className = "manage-sub";
    sub.textContent = `${item.company} • ${item.location} • Updated ${window.FirstStep.formatDate(
      item.updated_at || item.created_at
    )}`;

    const badges = document.createElement("div");
    badges.className = "manage-badges";

    const domainBadge = document.createElement("span");
    domainBadge.className = "badge";
    domainBadge.textContent = item.domain;

    const modeBadge = document.createElement("span");
    modeBadge.className = "badge";
    modeBadge.textContent = item.mode;

    const durationBadge = document.createElement("span");
    durationBadge.className = "badge";
    durationBadge.textContent = item.duration;

    const openingsBadge = document.createElement("span");
    openingsBadge.className = "badge badge-accent";
    openingsBadge.textContent = `${item.openings} opening${item.openings === 1 ? "" : "s"}`;

    badges.append(domainBadge, modeBadge, durationBadge, openingsBadge);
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

  function renderPagination(pagination) {
    const { page, total, totalPages } = pagination;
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
      if (num === page) pageBtn.setAttribute("aria-current", "page");
      pageBtn.addEventListener("click", () => {
        state.page = num;
        loadInternships();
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

  async function openEditModal(id) {
    state.editingId = id;
    elements.editBanner.hidden = true;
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
      elements.editForm.elements.skills.value = Array.isArray(item.skills)
        ? item.skills.join(", ")
        : "";
      elements.editForm.elements.description.value = item.description || "";
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.editBanner,
        "error",
        error.message || "Could not load internship for editing."
      );
    }
  }

  function closeEditModal() {
    elements.editModal.hidden = true;
    state.editingId = null;
  }

  function openDeleteModal(item) {
    state.deletingItem = item;
    elements.deleteTargetText.textContent = `Are you sure you want to delete "${item.title}" at ${item.company}? This action permanently removes the record from PostgreSQL.`;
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
        elements.editBanner,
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
        {
          method: "PUT",
          body: JSON.stringify(validation.payload)
        }
      );

      closeEditModal();
      window.FirstStep.showStatusBanner(
        elements.statusBanner,
        "success",
        `Updated "${result.data.title}" successfully.`
      );
      loadInternships();
    } catch (error) {
      window.FirstStep.showStatusBanner(
        elements.editBanner,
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

  elements.searchInput.addEventListener("input", () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      state.search = elements.searchInput.value.trim();
      state.page = 1;
      loadInternships();
    }, 250);
  });

  if (elements.searchForm) {
    elements.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
    });
  }

  elements.retryBtn.addEventListener("click", loadInternships);
  elements.editCloseBtns.forEach((btn) => btn.addEventListener("click", closeEditModal));
  elements.deleteCloseBtns.forEach((btn) => btn.addEventListener("click", closeDeleteModal));

  elements.editModal.addEventListener("click", (event) => {
    if (event.target === elements.editModal) closeEditModal();
  });

  elements.deleteModal.addEventListener("click", (event) => {
    if (event.target === elements.deleteModal) closeDeleteModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!elements.editModal.hidden) closeEditModal();
      if (!elements.deleteModal.hidden) closeDeleteModal();
    }
  });

  const params = new URLSearchParams(window.location.search);
  const editId = params.get("edit");
  const toolbar = document.querySelector(".manage-toolbar");

  (async function guardAdminManage() {
    if (toolbar) toolbar.hidden = true;
    elements.list.replaceChildren();

    const authCheck = await window.FirstStep.requirePageRole("admin", {
      loginUrl: "admin-login.html"
    });

    if (!authCheck.authorized) {
      if (authCheck.reason === "forbidden") {
        window.FirstStep.showStatusBanner(
          elements.statusBanner,
          "error",
          "Administrator access required.",
          ["Students cannot edit or delete internship listings."]
        );
      }
      return;
    }

    if (toolbar) toolbar.hidden = false;
    loadInternships();
    if (editId && /^\d+$/.test(editId)) {
      openEditModal(editId);
    }
  })();
})();
