const db = require("../config/db");
const { parseId } = require("./internshipController");

const ALLOWED_STATUSES = ["Pending", "Under Review", "Accepted", "Rejected"];

function normalizeSkillsText(rawSkills) {
  if (Array.isArray(rawSkills)) {
    return rawSkills
      .filter((s) => typeof s === "string")
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ");
  }
  if (typeof rawSkills === "string") {
    return rawSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ");
  }
  return "";
}

function validateApplicationInput(body, fallbackName = "") {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const applicantName =
    typeof data.applicant_name === "string" && data.applicant_name.trim()
      ? data.applicant_name.trim()
      : fallbackName.trim();
  const relevantSkills = normalizeSkillsText(data.relevant_skills);
  const note = typeof data.note === "string" ? data.note.trim() : "";

  if (!applicantName || applicantName.length < 2 || applicantName.length > 120) {
    errors.push("Applicant name must be between 2 and 120 characters.");
  }
  if (!relevantSkills || relevantSkills.length < 2 || relevantSkills.length > 300) {
    errors.push("Relevant skills must be between 2 and 300 characters.");
  }
  if (note.length > 1000) {
    errors.push("Additional note must be 1000 characters or fewer.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      applicant_name: applicantName,
      relevant_skills: relevantSkills,
      note
    }
  };
}

/**
 * Shared handler to create an application for an authenticated student.
 */
async function submitApplicationForInternship(internshipId, req, res, next) {
  try {
    if (!internshipId) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID",
        errors: ["Internship ID must be a positive integer."]
      });
    }

    const { isValid, errors, sanitized } = validateApplicationInput(
      req.body,
      req.user?.full_name || ""
    );
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Application validation failed",
        errors
      });
    }

    const internshipCheck = await db.query(
      `SELECT id, title, company, domain, mode, location
       FROM public.internships
       WHERE id = $1`,
      [internshipId]
    );

    if (internshipCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
        errors: ["Cannot apply because the selected internship does not exist."]
      });
    }

    const targetInternship = internshipCheck.rows[0];

    const insertResult = await db.query(
      `INSERT INTO public.applications
         (internship_id, student_id, applicant_name, applicant_email, relevant_skills, note, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'Pending')
       RETURNING id, internship_id, student_id, applicant_name, applicant_email, relevant_skills, note, status, created_at, updated_at`,
      [
        internshipId,
        req.user.id,
        sanitized.applicant_name,
        req.user.email,
        sanitized.relevant_skills,
        sanitized.note || null
      ]
    );

    const created = insertResult.rows[0];

    return res.status(201).json({
      success: true,
      message: `Application submitted for "${targetInternship.title}" at ${targetInternship.company}.`,
      data: {
        ...created,
        internship_title: targetInternship.title,
        company: targetInternship.company,
        domain: targetInternship.domain,
        mode: targetInternship.mode,
        location: targetInternship.location,
        email_sent: false,
        email_confirmation_status: "not_configured",
        email_note:
          "Email confirmation is not configured in this project yet; your application is saved in your dashboard."
      }
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Already applied",
        errors: ["You have already submitted an application for this internship."]
      });
    }
    return next(err);
  }
}

/**
 * POST /api/applications
 */
async function createApplication(req, res, next) {
  const rawInternshipId = req.body && req.body.internship_id;
  const internshipId =
    typeof rawInternshipId === "number" && Number.isSafeInteger(rawInternshipId) && rawInternshipId > 0
      ? rawInternshipId
      : parseId(String(rawInternshipId || ""));

  return submitApplicationForInternship(internshipId, req, res, next);
}

/**
 * GET /api/applications/my
 * Returns only applications belonging to the authenticated student.
 */
async function getMyApplications(req, res, next) {
  try {
    const result = await db.query(
      `SELECT
         a.id,
         a.internship_id,
         a.student_id,
         a.applicant_name,
         a.applicant_email,
         a.relevant_skills,
         a.note,
         a.status,
         a.created_at,
         a.updated_at,
         i.title AS internship_title,
         i.company,
         i.domain,
         i.location,
         i.mode,
         i.duration
       FROM public.applications a
       JOIN public.internships i ON i.id = a.internship_id
       WHERE a.student_id = $1
       ORDER BY a.created_at DESC, a.id DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: "Student applications retrieved successfully",
      data: result.rows
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/applications
 * Admin-only endpoint to view all student applications with optional filters.
 */
async function getAllApplications(req, res, next) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const conditions = [];
    const params = [];

    if (status && status.toLowerCase() !== "all") {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter",
          errors: [`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`]
        });
      }
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(a.applicant_name ILIKE $${idx}
          OR a.applicant_email ILIKE $${idx}
          OR a.relevant_skills ILIKE $${idx}
          OR i.title ILIKE $${idx}
          OR i.company ILIKE $${idx}
          OR i.domain ILIKE $${idx})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await db.query(
      `SELECT
         a.id,
         a.internship_id,
         a.student_id,
         a.applicant_name,
         a.applicant_email,
         a.relevant_skills,
         a.note,
         a.status,
         a.created_at,
         a.updated_at,
         i.title AS internship_title,
         i.company,
         i.domain,
         i.location,
         i.mode,
         i.duration
       FROM public.applications a
       JOIN public.internships i ON i.id = a.internship_id
       ${whereClause}
       ORDER BY a.created_at DESC, a.id DESC`,
      params
    );

    return res.status(200).json({
      success: true,
      message: "Applications retrieved successfully",
      data: result.rows
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/applications/:id/status (and PUT /api/applications/:id/status)
 * Admin-only endpoint to update an application status.
 */
async function updateApplicationStatus(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
        errors: ["Application ID must be a positive integer."]
      });
    }

    const status = req.body && typeof req.body.status === "string" ? req.body.status.trim() : "";
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
        errors: [`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`]
      });
    }

    const result = await db.query(
      `UPDATE public.applications
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, internship_id, student_id, applicant_name, applicant_email, relevant_skills, note, status, created_at, updated_at`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: `Application status updated to ${status}.`,
      data: result.rows[0]
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  ALLOWED_STATUSES,
  validateApplicationInput,
  submitApplicationForInternship,
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus
};
