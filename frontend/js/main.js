"use strict";

(function () {
  const elements = {
    totalInternships: document.querySelector("#stat-total-internships"),
    totalOpenings: document.querySelector("#stat-total-openings"),
    domainsCount: document.querySelector("#stat-domains-count"),
    domainPills: document.querySelector("#stat-domain-pills"),
    featuredList: document.querySelector("#featured-list"),
    featuredEmpty: document.querySelector("#featured-empty"),
    featuredError: document.querySelector("#featured-error"),
    retryBtn: document.querySelector("#home-retry-btn")
  };

  async function loadHomeStats() {
    try {
      const result = await window.FirstStep.apiRequest("/internships/meta");
      const { totalInternships, totalOpenings, domains } = result.data;

      if (elements.totalInternships) {
        elements.totalInternships.textContent = String(totalInternships ?? 0);
      }
      if (elements.totalOpenings) {
        elements.totalOpenings.textContent = String(totalOpenings ?? 0);
      }
      if (elements.domainsCount) {
        elements.domainsCount.textContent = String(Array.isArray(domains) ? domains.length : 0);
      }

      if (elements.domainPills && Array.isArray(domains)) {
        elements.domainPills.replaceChildren();
        domains.slice(0, 6).forEach((domain) => {
          const pill = document.createElement("span");
          pill.className = "domain-pill";
          pill.textContent = domain;
          elements.domainPills.append(pill);
        });
      }
    } catch (error) {
      console.error("Failed to load home stats:", error);
      if (elements.totalInternships) elements.totalInternships.textContent = "—";
      if (elements.totalOpenings) elements.totalOpenings.textContent = "—";
      if (elements.domainsCount) elements.domainsCount.textContent = "—";
    }
  }

  async function loadFeaturedInternships() {
    if (!elements.featuredList) return;

    if (elements.featuredError) elements.featuredError.hidden = true;
    if (elements.featuredEmpty) elements.featuredEmpty.hidden = true;
    elements.featuredList.innerHTML =
      '<p class="loading-state">Loading featured internships<span class="loading-dots">...</span></p>';

    try {
      const result = await window.FirstStep.apiRequest("/internships?page=1&limit=3");
      const items = Array.isArray(result.data) ? result.data : [];
      elements.featuredList.replaceChildren();

      if (items.length === 0) {
        if (elements.featuredEmpty) elements.featuredEmpty.hidden = false;
        return;
      }

      const cards = items.map((item, index) =>
        window.FirstStep.createInternshipCard(item, index, {
          onView: (selected) => {
            window.location.href = `internships.html?id=${encodeURIComponent(selected.id)}`;
          },
          onRegister: (selected) => {
            window.location.href = `internships.html?register=${encodeURIComponent(selected.id)}`;
          }
        })
      );

      elements.featuredList.append(...cards);
    } catch (error) {
      console.error("Failed to load featured internships:", error);
      elements.featuredList.replaceChildren();
      if (elements.featuredError) elements.featuredError.hidden = false;
    }
  }

  if (elements.retryBtn) {
    elements.retryBtn.addEventListener("click", () => {
      loadHomeStats();
      loadFeaturedInternships();
    });
  }

  loadHomeStats();
  loadFeaturedInternships();
})();
