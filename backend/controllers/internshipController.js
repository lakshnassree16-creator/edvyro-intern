const db = require("../config/db");

const ALLOWED_MODES = ["Remote", "Hybrid", "On-site"];
const SUPPORTED_CATEGORIES = [
  "Frontend Development",
  "Full Stack Development",
  "Backend Development",
  "Cyber Security",
  "Data Analytics",
  "AI/ML",
  "Cloud Computing",
  "UI/UX Design",
  "Java Development",
  "Python Development",
  "Mobile App Development"
];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Parse and validate a route :id parameter as a positive integer.
 */
function parseId(rawId) {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId.trim())) {
    return null;
  }
  const parsed = Number(rawId.trim());
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

/**
 * Normalize skills from either an array of strings or a comma-separated string.
 */
function normalizeSkills(rawSkills) {
  if (Array.isArray(rawSkills)) {
    return rawSkills
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  if (typeof rawSkills === "string") {
    return rawSkills
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

/**
 * Validate and sanitize internship payload for POST and PUT requests.
 */
function validateInternshipInput(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const title = typeof data.title === "string" ? data.title.trim() : "";
  const company = typeof data.company === "string" ? data.company.trim() : "";
  const domain = typeof data.domain === "string" ? data.domain.trim() : "";
  const location = typeof data.location === "string" ? data.location.trim() : "";
  const mode = typeof data.mode === "string" ? data.mode.trim() : "";
  const duration = typeof data.duration === "string" ? data.duration.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const skills = normalizeSkills(data.skills);

  if (!title) {
    errors.push("Title is required.");
  } else if (title.length < 2 || title.length > 150) {
    errors.push("Title must be between 2 and 150 characters.");
  }

  if (!company) {
    errors.push("Company is required.");
  } else if (company.length < 2 || company.length > 150) {
    errors.push("Company must be between 2 and 150 characters.");
  }

  if (!domain) {
    errors.push("Domain is required.");
  } else if (domain.length < 2 || domain.length > 100) {
    errors.push("Domain must be between 2 and 100 characters.");
  }

  if (!location) {
    errors.push("Location is required.");
  } else if (location.length < 2 || location.length > 120) {
    errors.push("Location must be between 2 and 120 characters.");
  }

  if (!ALLOWED_MODES.includes(mode)) {
    errors.push("Mode must be Remote, Hybrid, or On-site.");
  }

  if (!duration) {
    errors.push("Duration is required.");
  } else if (duration.length < 2 || duration.length > 60) {
    errors.push("Duration must be between 2 and 60 characters.");
  }

  if (skills.length === 0) {
    errors.push("At least one valid skill is required.");
  } else if (skills.length > 15) {
    errors.push("Please provide no more than 15 skills.");
  } else if (skills.some((skill) => skill.length > 50)) {
    errors.push("Each skill must be 50 characters or fewer.");
  }

  if (!description) {
    errors.push("Description is required.");
  } else if (description.length < 10 || description.length > 2000) {
    errors.push("Description must be between 10 and 2000 characters.");
  }

  const rawOpenings = data.openings;
  const openingsNum =
    typeof rawOpenings === "number"
      ? rawOpenings
      : typeof rawOpenings === "string" && rawOpenings.trim() !== ""
      ? Number(rawOpenings)
      : NaN;

  if (!Number.isInteger(openingsNum) || openingsNum < 1 || openingsNum > 1000) {
    errors.push("Openings must be a positive whole number (1 to 1000).");
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      title,
      company,
      domain,
      location,
      mode,
      duration,
      skills,
      description,
      openings: openingsNum
    }
  };
}

/**
 * Validate and sanitize registration payload for POST /api/internships/:id/register.
 */
function validateRegistrationInput(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const applicantName = typeof data.applicant_name === "string" ? data.applicant_name.trim() : "";
  const applicantEmail =
    typeof data.applicant_email === "string" ? data.applicant_email.trim().toLowerCase() : "";
  const relevantSkills = normalizeSkills(data.relevant_skills).join(", ");
  const note = typeof data.note === "string" ? data.note.trim() : "";

  if (!applicantName) {
    errors.push("Applicant name is required.");
  } else if (applicantName.length < 2 || applicantName.length > 120) {
    errors.push("Applicant name must be between 2 and 120 characters.");
  }

  if (!applicantEmail) {
    errors.push("Email address is required.");
  } else if (applicantEmail.length > 180 || !EMAIL_REGEX.test(applicantEmail)) {
    errors.push("Please provide a valid email address.");
  }

  if (!relevantSkills) {
    errors.push("Relevant skills are required.");
  } else if (relevantSkills.length < 2 || relevantSkills.length > 300) {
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
      applicant_email: applicantEmail,
      relevant_skills: relevantSkills,
      note
    }
  };
}

/**
 * GET /api/internships/meta
 * Returns summary stats and distinct domains for filters and home page metrics.
 */
async function getInternshipMeta(req, res, next) {
  try {
    const statsResult = await db.query(
      `SELECT
         COUNT(*)::INT AS total_internships,
         COALESCE(SUM(openings), 0)::INT AS total_openings
       FROM internships`
    );

    const domainsResult = await db.query(
      `SELECT DISTINCT domain
       FROM internships
       ORDER BY domain ASC`
    );

    const stats = statsResult.rows[0] || { total_internships: 0, total_openings: 0 };
    const domains = domainsResult.rows.map((row) => row.domain);

    return res.status(200).json({
      success: true,
      message: "Internship metadata retrieved successfully",
      data: {
        totalInternships: stats.total_internships,
        totalOpenings: stats.total_openings,
        domains,
        supportedCategories: SUPPORTED_CATEGORIES
      }
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/internships
 * List internships with pagination, keyword search, and domain filtering.
 */
async function getAllInternships(req, res, next) {
  try {
    const rawPage = req.query.page !== undefined ? String(req.query.page).trim() : "1";
    const rawLimit = req.query.limit !== undefined ? String(req.query.limit).trim() : "6";

    if (!/^\d+$/.test(rawPage) || !/^\d+$/.test(rawLimit)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
        errors: ["Page and limit must be positive integers."]
      });
    }

    const page = Number(rawPage);
    const limit = Number(rawLimit);

    if (page < 1 || limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
        errors: ["Page must be at least 1 and limit must be between 1 and 50."]
      });
    }

    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const domain = typeof req.query.domain === "string" ? req.query.domain.trim() : "";

    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(title ILIKE $${idx}
          OR company ILIKE $${idx}
          OR domain ILIKE $${idx}
          OR location ILIKE $${idx}
          OR mode ILIKE $${idx}
          OR description ILIKE $${idx}
          OR array_to_string(skills, ' ') ILIKE $${idx})`
      );
    }

    if (domain && domain.toLowerCase() !== "all") {
      params.push(domain);
      conditions.push(`LOWER(domain) = LOWER($${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countSql = `SELECT COUNT(*)::INT AS total FROM internships ${whereClause}`;
    const countResult = await db.query(countSql, params);
    const total = countResult.rows[0].total;
    const totalPages = total === 0 ? 1 : Math.ceil(total / limit);

    const offset = (page - 1) * limit;
    const listParams = [...params, limit, offset];
    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const listSql = `
      SELECT id, title, company, domain, location, mode, duration, skills, description, openings, created_at, updated_at
      FROM internships
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const listResult = await db.query(listSql, listParams);

    return res.status(200).json({
      success: true,
      message: "Internships retrieved successfully",
      data: listResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/internships/:id
 * Retrieve a single internship record by numeric ID.
 */
async function getInternshipById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID",
        errors: ["Internship ID must be a positive integer."]
      });
    }

    const result = await db.query(
      `SELECT id, title, company, domain, location, mode, duration, skills, description, openings, created_at, updated_at
       FROM internships
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: "Internship retrieved successfully",
      data: result.rows[0]
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/internships
 * Create a new internship record after validation.
 */
async function createInternship(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateInternshipInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    const createdBy = req.user && req.user.id ? req.user.id : null;

    const result = await db.query(
      `INSERT INTO internships (title, company, domain, location, mode, duration, skills, description, openings, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, title, company, domain, location, mode, duration, skills, description, openings, created_by, created_at, updated_at`,
      [
        sanitized.title,
        sanitized.company,
        sanitized.domain,
        sanitized.location,
        sanitized.mode,
        sanitized.duration,
        sanitized.skills,
        sanitized.description,
        sanitized.openings,
        createdBy
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Internship created successfully",
      data: result.rows[0]
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Duplicate internship record",
        errors: ["An internship with the same title and company already exists."]
      });
    }
    return next(err);
  }
}

/**
 * PUT /api/internships/:id
 * Update an existing internship record by ID.
 */
async function updateInternship(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID",
        errors: ["Internship ID must be a positive integer."]
      });
    }

    const { isValid, errors, sanitized } = validateInternshipInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    const result = await db.query(
      `UPDATE internships
       SET title = $1,
           company = $2,
           domain = $3,
           location = $4,
           mode = $5,
           duration = $6,
           skills = $7,
           description = $8,
           openings = $9,
           updated_at = NOW()
       WHERE id = $10
       RETURNING id, title, company, domain, location, mode, duration, skills, description, openings, created_at, updated_at`,
      [
        sanitized.title,
        sanitized.company,
        sanitized.domain,
        sanitized.location,
        sanitized.mode,
        sanitized.duration,
        sanitized.skills,
        sanitized.description,
        sanitized.openings,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: "Internship updated successfully",
      data: result.rows[0]
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Duplicate internship record",
        errors: ["Another internship with the same title and company already exists."]
      });
    }
    return next(err);
  }
}

/**
 * DELETE /api/internships/:id
 * Delete an existing internship record by ID.
 */
async function deleteInternship(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID",
        errors: ["Internship ID must be a positive integer."]
      });
    }

    const result = await db.query(
      `DELETE FROM internships
       WHERE id = $1
       RETURNING id, title, company, domain, location, mode, duration, skills, description, openings, created_at, updated_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: "Internship deleted successfully",
      data: result.rows[0]
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/internships/:id/register
 * Register user interest in a specific internship without exposing applicant data publicly.
 */
async function createRegistration(req, res, next) {
  try {
    const internshipId = parseId(req.params.id);
    if (!internshipId) {
      return res.status(400).json({
        success: false,
        message: "Invalid internship ID",
        errors: ["Internship ID must be a positive integer."]
      });
    }

    const { isValid, errors, sanitized } = validateRegistrationInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Registration validation failed",
        errors
      });
    }

    const internshipCheck = await db.query(
      `SELECT id, title, company FROM internships WHERE id = $1`,
      [internshipId]
    );

    if (internshipCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Internship not found",
        errors: ["Cannot register because the selected internship does not exist."]
      });
    }

    const targetInternship = internshipCheck.rows[0];

    const insertResult = await db.query(
      `INSERT INTO registrations (internship_id, applicant_name, applicant_email, relevant_skills, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, internship_id, created_at`,
      [
        internshipId,
        sanitized.applicant_name,
        sanitized.applicant_email,
        sanitized.relevant_skills,
        sanitized.note || null
      ]
    );

    return res.status(201).json({
      success: true,
      message: `Interest registered for "${targetInternship.title}" at ${targetInternship.company}. Note: This is a demonstration platform and does not guarantee selection or employment.`,
      data: {
        registration_id: insertResult.rows[0].id,
        internship_id: targetInternship.id,
        internship_title: targetInternship.title,
        company: targetInternship.company,
        created_at: insertResult.rows[0].created_at
      }
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Already registered",
        errors: ["This email address has already registered interest for the selected internship."]
      });
    }
    return next(err);
  }
}

module.exports = {
  getInternshipMeta,
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
  createRegistration,
  validateInternshipInput,
  validateRegistrationInput,
  parseId
};
