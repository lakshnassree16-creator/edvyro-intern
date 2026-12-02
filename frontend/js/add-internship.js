"use strict";

(function () {
  const form = document.querySelector("#add-internship-form");
  const statusBanner = document.querySelector("#form-status");
  const submitBtn = document.querySelector("#submit-internship-btn");
  const descInput = document.querySelector("#description");
  const charCount = document.querySelector("#description-count");

  const formLayout = document.querySelector(".form-layout");

  if (!form) return;

  (async function guardAdminAccess() {
    if (formLayout) formLayout.hidden = true;
    const authCheck = await window.FirstStep.requirePageRole("admin", {
      loginUrl: "admin-login.html"
    });
    if (!authCheck.authorized) {
      if (authCheck.reason === "forbidden") {
        window.FirstStep.showStatusBanner(
          statusBanner,
          "error",
          "Administrator access required.",
          ["Students cannot create internship listings. Please return to Browse Internships or My Dashboard."]
        );
      }
      return;
    }
    if (formLayout) formLayout.hidden = false;
  })();

  function updateCharCount() {
    if (!descInput || !charCount) return;
    const len = descInput.value.trim().length;
    charCount.textContent = `${len} / 2000 characters`;
  }

  if (descInput) {
    descInput.addEventListener("input", updateCharCount);
    updateCharCount();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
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
        statusBanner,
        "error",
        "Please fix the highlighted issues before saving:",
        validation.errors
      );
      statusBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Saving internship…";

    try {
      const result = await window.FirstStep.apiRequest("/internships", {
        method: "POST",
        body: JSON.stringify(validation.payload)
      });

      const created = result.data;
      window.FirstStep.showStatusBanner(
        statusBanner,
        "success",
        `Saved "${created.title}" at ${created.company} (ID #${created.id}).`,
        ["You can view it on Browse Internships or update it anytime on Manage Internships."]
      );
      form.reset();
      updateCharCount();
      statusBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (error) {
      window.FirstStep.showStatusBanner(
        statusBanner,
        "error",
        error.message || "Could not create internship.",
        error.errors && error.errors.length > 0
          ? error.errors
          : ["Verify the backend API server is running and connected to PostgreSQL."]
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
