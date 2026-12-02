const db = require("../config/db");
const { getSupabaseAnonClient } = require("../config/supabase");
const { ensureProfileForAuthUser } = require("../middleware/authMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function formatSessionResponse(session, profile) {
  return {
    session: session
      ? {
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at
        }
      : null,
    user: {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role
    }
  };
}

function validateSignupInput(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const fullName = typeof data.full_name === "string" ? data.full_name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";

  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    errors.push("Full name must be between 2 and 120 characters.");
  }
  if (!email || email.length > 180 || !EMAIL_REGEX.test(email)) {
    errors.push("Please provide a valid email address.");
  }
  if (!password || password.length < 8 || password.length > 128) {
    errors.push("Password must be between 8 and 128 characters.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: { full_name: fullName, email, password }
  };
}

function validateLoginInput(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push("Please provide a valid email address.");
  }
  if (!password) {
    errors.push("Password is required.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: { email, password }
  };
}

/**
 * POST /api/auth/signup
 * Public student registration via Supabase Authentication.
 * Never accepts a client-supplied role; always creates a 'student' profile.
 */
async function studentSignup(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateSignupInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Signup validation failed",
        errors
      });
    }

    const supabase = getSupabaseAnonClient();
    const { data, error } = await supabase.auth.signUp({
      email: sanitized.email,
      password: sanitized.password,
      options: {
        data: {
          full_name: sanitized.full_name
        }
      }
    });

    if (error) {
      const status = /already|registered|exists/i.test(error.message) ? 409 : 400;
      return res.status(status).json({
        success: false,
        message: error.message || "Could not create student account.",
        errors: [error.message || "Signup failed."]
      });
    }

    if (!data || !data.user) {
      return res.status(400).json({
        success: false,
        message: "Signup did not return a user account.",
        errors: ["Please try again."]
      });
    }

    // Ensure profile exists with 'student' role (never overwriting an existing role on conflict)
    await db.query(
      `INSERT INTO public.profiles (id, email, full_name, role)
       VALUES ($1, $2, $3, 'student')
       ON CONFLICT (id) DO UPDATE
       SET full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
           updated_at = NOW()`,
      [data.user.id, sanitized.email, sanitized.full_name]
    );

    const profile = await ensureProfileForAuthUser(data.user);
    const requiresEmailConfirmation = !data.session;

    return res.status(201).json({
      success: true,
      message: requiresEmailConfirmation
        ? "Student account created. Please confirm your email address before logging in."
        : "Student account created and logged in successfully.",
      data: {
        ...formatSessionResponse(data.session, profile),
        requires_email_confirmation: requiresEmailConfirmation
      }
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Student login via Supabase Authentication.
 */
async function studentLogin(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Login validation failed",
        errors
      });
    }

    const supabase = getSupabaseAnonClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitized.email,
      password: sanitized.password
    });

    if (error || !data || !data.user || !data.session) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
        errors: [error?.message || "Please check your email and password and try again."]
      });
    }

    const profile = await ensureProfileForAuthUser(data.user);
    if (profile.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Please sign in using the Admin Login page.",
        errors: ["Administrator accounts must authenticate through the Admin Login portal."]
      });
    }

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: formatSessionResponse(data.session, profile)
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/admin/login
 * Predefined admin login via Supabase Authentication + server-side admin role verification.
 */
async function adminLogin(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Admin login validation failed",
        errors
      });
    }

    const supabase = getSupabaseAnonClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitized.email,
      password: sanitized.password
    });

    if (error || !data || !data.user || !data.session) {
      return res.status(401).json({
        success: false,
        message: "Invalid administrator credentials",
        errors: ["Email or password is incorrect."]
      });
    }

    const profile = await ensureProfileForAuthUser(data.user);
    if (profile.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
        errors: ["This account does not have administrator privileges."]
      });
    }

    return res.status(200).json({
      success: true,
      message: "Administrator authenticated successfully",
      data: formatSessionResponse(data.session, profile)
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/refresh
 * Refresh an existing Supabase session using refresh_token.
 */
async function refreshSession(req, res, next) {
  try {
    const refreshToken =
      req.body && typeof req.body.refresh_token === "string"
        ? req.body.refresh_token.trim()
        : "";

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
        errors: ["Missing refresh_token."]
      });
    }

    const supabase = getSupabaseAnonClient();
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken
    });

    if (error || !data || !data.session || !data.user) {
      return res.status(401).json({
        success: false,
        message: "Session could not be refreshed",
        errors: ["Please log in again."]
      });
    }

    const profile = await ensureProfileForAuthUser(data.user);
    return res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
      data: formatSessionResponse(data.session, profile)
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/logout
 * Acknowledge client logout. Client discards stored tokens.
 */
async function logout(req, res) {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
    data: {}
  });
}

/**
 * GET /api/auth/me
 * Return the authenticated user's profile and authoritative role.
 */
async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    message: "Authenticated user retrieved",
    data: {
      user: req.user
    }
  });
}

module.exports = {
  studentSignup,
  studentLogin,
  adminLogin,
  refreshSession,
  logout,
  getCurrentUser,
  validateSignupInput,
  validateLoginInput
};
