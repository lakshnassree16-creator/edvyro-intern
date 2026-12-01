const { Pool } = require("pg");

const rawConnectionString = process.env.DATABASE_URL || "";

function isConfiguredConnectionString(url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "your_supabase_postgresql_connection_string") {
    return false;
  }
  return trimmed.startsWith("postgres://") || trimmed.startsWith("postgresql://");
}

const hasValidConnectionString = isConfiguredConnectionString(rawConnectionString);

if (!hasValidConnectionString) {
  console.warn(
    "Warning: DATABASE_URL in backend/.env is still a placeholder or missing. Database queries will fail until configured with your Supabase PostgreSQL URI."
  );
}

/**
 * Determine SSL settings automatically:
 * - Supabase and cloud PostgreSQL hosts require SSL.
 * - Localhost connections typically do not use SSL unless DATABASE_SSL=true.
 */
function resolveSslConfig(url) {
  if (process.env.DATABASE_SSL === "false") {
    return false;
  }
  if (!isConfiguredConnectionString(url)) {
    return false;
  }
  const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
  if (isLocal && process.env.DATABASE_SSL !== "true") {
    return false;
  }
  return { rejectUnauthorized: false };
}

const pool = new Pool({
  connectionString: hasValidConnectionString ? rawConnectionString.trim() : undefined,
  ssl: resolveSslConfig(rawConnectionString),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

/**
 * Run a parameterized SQL query using the shared pool.
 * @param {string} text - Parameterized SQL statement
 * @param {Array} params - Parameter values bound to $1, $2, ...
 */
async function query(text, params = []) {
  if (!isConfiguredConnectionString(process.env.DATABASE_URL)) {
    const error = new Error("Database connection string is not configured.");
    error.code = "DB_NOT_CONFIGURED";
    throw error;
  }
  return pool.query(text, params);
}

/**
 * Verify database connectivity on startup without crashing the process.
 */
async function testConnection() {
  if (!isConfiguredConnectionString(process.env.DATABASE_URL)) {
    return false;
  }
  try {
    await pool.query("SELECT 1");
    console.log("Connected to PostgreSQL database successfully.");
    return true;
  } catch (err) {
    console.error("Database connection check failed:", err.message);
    return false;
  }
}

module.exports = {
  pool,
  query,
  testConnection,
  isConfiguredConnectionString
};
