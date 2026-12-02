const { createClient } = require("@supabase/supabase-js");

function isPlaceholder(value) {
  if (!value || typeof value !== "string") return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith("your_supabase_") ||
    trimmed.startsWith("your_") ||
    trimmed === "replace_me"
  );
}

/**
 * Resolve the Supabase project URL from SUPABASE_URL, or derive it from DATABASE_URL
 * if the connection string targets a standard db.<project-ref>.supabase.co host.
 */
function getSupabaseUrl() {
  if (!isPlaceholder(process.env.SUPABASE_URL)) {
    return process.env.SUPABASE_URL.trim().replace(/\/+$/, "");
  }

  const dbUrl = process.env.DATABASE_URL || "";
  const match = dbUrl.match(/@db\.([a-z0-9-]+)\.supabase\.co/i);
  if (match && match[1]) {
    return `https://${match[1]}.supabase.co`;
  }

  return "";
}

function isAuthConfigured() {
  return Boolean(getSupabaseUrl() && !isPlaceholder(process.env.SUPABASE_ANON_KEY));
}

function isAdminAuthConfigured() {
  return Boolean(getSupabaseUrl() && !isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY));
}

function createAuthConfigError(message) {
  const err = new Error(message);
  err.code = "SUPABASE_AUTH_NOT_CONFIGURED";
  return err;
}

/**
 * Create a stateless Supabase client using the anon key for user auth operations.
 */
function getSupabaseAnonClient() {
  const url = getSupabaseUrl();
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || isPlaceholder(anonKey)) {
    throw createAuthConfigError(
      "Supabase Auth is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env."
    );
  }

  return createClient(url, anonKey.trim(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

/**
 * Create a stateless Supabase Admin client using the service role key.
 * Must only be used in server-side admin setup scripts or privileged backend code.
 */
function getSupabaseAdminClient() {
  const url = getSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || isPlaceholder(serviceRoleKey)) {
    throw createAuthConfigError(
      "Supabase Admin API is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env."
    );
  }

  return createClient(url, serviceRoleKey.trim(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

module.exports = {
  getSupabaseUrl,
  isAuthConfigured,
  isAdminAuthConfigured,
  getSupabaseAnonClient,
  getSupabaseAdminClient
};
