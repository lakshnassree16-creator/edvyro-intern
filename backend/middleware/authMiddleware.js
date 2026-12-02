const db = require("../config/db");
const { getSupabaseAnonClient } = require("../config/supabase");

function extractBearerToken(req) {
  const header = req.headers && req.headers.authorization;
  if (!header || typeof header !== "string") return "";
  const parts = header.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
    return "";
  }
  return parts[1].trim();
}

/**
 * Ensure an authenticated Supabase user has a corresponding row in public.profiles.
 * Never assigns 'admin' automatically; always defaults to 'student'.
 */
async function ensureProfileForAuthUser(authUser) {
  const existing = await db.query(
    `SELECT id, email, full_name, role, created_at, updated_at
     FROM public.profiles
     WHERE id = $1`,
    [authUser.id]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  const email = (authUser.email || "").trim().toLowerCase();
  const metaName =
    authUser.user_metadata && typeof authUser.user_metadata.full_name === "string"
      ? authUser.user_metadata.full_name.trim()
      : "";
  const fallbackName = metaName || (email ? email.split("@")[0] : "Student");

  await db.query(
    `INSERT INTO public.profiles (id, email, full_name, role)
     VALUES ($1, $2, $3, 'student')
     ON CONFLICT (id) DO NOTHING`,
    [authUser.id, email, fallbackName.slice(0, 120)]
  );

  const reloaded = await db.query(
    `SELECT id, email, full_name, role, created_at, updated_at
     FROM public.profiles
     WHERE id = $1`,
    [authUser.id]
  );
  return reloaded.rows[0] || {
    id: authUser.id,
    email,
    full_name: fallbackName,
    role: "student"
  };
}

/**
 * Verify the Supabase Bearer access token and attach the authoritative profile to req.user.
 */
async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        errors: ["Please log in to continue."]
      });
    }

    const supabase = getSupabaseAnonClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data || !data.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
        errors: ["Your session has expired. Please log in again."]
      });
    }

    const profile = await ensureProfileForAuthUser(data.user);
    req.user = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role
    };
    req.accessToken = token;

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Enforce role-based authorization on the backend independently of frontend visibility.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        errors: ["Please log in to continue."]
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
        errors: ["You do not have permission to perform this action."]
      });
    }

    return next();
  };
}

const requireAdmin = requireRole("admin");
const requireStudent = requireRole("student");

module.exports = {
  extractBearerToken,
  ensureProfileForAuthUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requireStudent
};
