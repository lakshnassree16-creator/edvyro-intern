"use strict";

(function () {
  const elements = {
    welcome: document.querySelector("#student-welcome"),
    content: document.querySelector("#dashboard-content"),
    errorPanel: document.querySelector("#dashboard-error"),
    errorText: document.querySelector("#dashboard-error-text"),
    retryBtn: document.querySelector("#dashboard-retry-btn"),
    statTotal: document.querySelector("#stat-my-total"),
    statReview: document.querySelector("#stat-my-review"),
    statAccepted: document.querySelector("#stat-my-accepted"),
    count: document.querySelector("#my-apps-count"),
    empty: document.querySelector("#my-apps-empty"),
    list: document.querySelector("#my-apps-list")
  };

  function createApplicationRow(app) {
    const row = document.createElement("article");
    row.className = "manage-row";

    const info = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = app.internship_title || "Internship";

    const sub = document.createElement("p");
    sub.className = "manage-sub";
    sub.textContent = `${app.company} • ${app.location} • Applied ${window.FirstStep.formatDate(
      app.created_at
    )}`;

    const badges = document.createElement("div");
    badges.className = "manage-badges";

    const statusBadge = document.createElement("span");
    statusBadge.className = window.FirstStep.getStatusBadgeClass(app.status);
    statusBadge.textContent = app.status || "Pending";

    const domainBadge = document.createElement("span");
    domainBadge.className = "badge";
    domainBadge.textContent = app.domain;

    const modeBadge = document.createElement("span");
    modeBadge.className = "badge";
    modeBadge.textContent = app.mode;

    const durationBadge = document.createElement("span");
    durationBadge.className = "badge";
    durationBadge.textContent = app.duration;

    badges.append(statusBadge, domainBadge, modeBadge, durationBadge);

    const skillsNote = document.createElement("p");
    skillsNote.className = "application-note";
    skillsNote.textContent = `Skills submitted: ${app.relevant_skills}`;

    info.append(title, sub, badges, skillsNote);

    if (app.note) {
      const noteEl = document.createElement("p");
      noteEl.className = "application-note";
      noteEl.textContent = `Note: ${app.note}`;
      info.append(noteEl);
    }

    const actions = document.createElement("div");
    actions.className = "manage-actions";

    const viewLink = document.createElement("a");
    viewLink.className = "btn-secondary btn-sm";
    viewLink.href = `internships.html?id=${encodeURIComponent(app.internship_id)}`;
    viewLink.textContent = "View Internship";

    actions.append(viewLink);
    row.append(info, actions);
    return row;
  }

  async function loadMyApplications() {
    elements.errorPanel.hidden = true;
    elements.empty.hidden = true;
    elements.list.innerHTML =
      '<p class="loading-state">Loading your applications<span class="loading-dots">...</span></p>';

    try {
      const result = await window.FirstStep.apiRequest("/applications/my");
      const apps = Array.isArray(result.data) ? result.data : [];

      elements.list.replaceChildren();
      elements.statTotal.textContent = String(apps.length);
      elements.statReview.textContent = String(
        apps.filter((a) => a.status === "Pending" || a.status === "Under Review").length
      );
      elements.statAccepted.textContent = String(
        apps.filter((a) => a.status === "Accepted").length
      );
      elements.count.textContent = `${apps.length} application${apps.length === 1 ? "" : "s"}`;

      if (apps.length === 0) {
        elements.empty.hidden = false;
        return;
      }

      apps.forEach((app) => {
        elements.list.append(createApplicationRow(app));
      });
    } catch (error) {
      elements.list.replaceChildren();
      elements.errorText.textContent = error.message || "Could not load your applications.";
      elements.errorPanel.hidden = false;
    }
  }

  async function initDashboard() {
    const authCheck = await window.FirstStep.requirePageRole("student", {
      loginUrl: "login.html"
    });

    if (!authCheck.authorized) {
      if (authCheck.reason === "forbidden" && authCheck.user?.role === "admin") {
        window.location.href = "admin.html";
      }
      return;
    }

    const user = authCheck.user;
    elements.welcome.textContent = `Signed in as ${user.full_name || user.email} (${user.email}). Track all internship applications submitted from your account.`;
    elements.content.hidden = false;
    loadMyApplications();
  }

  if (elements.retryBtn) {
    elements.retryBtn.addEventListener("click", loadMyApplications);
  }

  initDashboard();
})();
