require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

/**
 * Configure CORS to allow the frontend origin(s) defined in CLIENT_URL
 * (with trailing slashes stripped) and localhost dev origins in non-production.
 */
function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, "");
}

const isProduction =
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";

const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const defaultDevOrigins = isProduction
  ? []
  : [
      "http://localhost:5500",
      "http://127.0.0.1:5500",
      "http://localhost:3000",
      "http://127.0.0.1:3000"
    ];

const allowedOrigins = new Set([...configuredOrigins, ...defaultDevOrigins]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, Postman, server-to-server)
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.has(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FirstStep Internship Board REST API is running.",
    data: {
      endpoints: [
        "GET /api/health",
        "POST /api/auth/signup",
        "POST /api/auth/login",
        "POST /api/auth/admin/login",
        "POST /api/auth/refresh",
        "POST /api/auth/logout",
        "GET /api/auth/me",
        "GET /api/internships",
        "GET /api/internships/meta",
        "GET /api/internships/:id",
        "POST /api/internships (admin)",
        "PUT /api/internships/:id (admin)",
        "DELETE /api/internships/:id (admin)",
        "POST /api/internships/:id/register (student)",
        "POST /api/applications (student)",
        "GET /api/applications/my (student)",
        "GET /api/applications (admin)",
        "PATCH /api/applications/:id/status (admin)"
      ]
    }
  });
});

app.get("/api/health", async (req, res, next) => {
  try {
    await db.query("SELECT 1");
    return res.status(200).json({
      success: true,
      message: "API and PostgreSQL database are connected.",
      data: { status: "ok" }
    });
  } catch (err) {
    return next(err);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/applications", applicationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`FirstStep API server listening on port ${PORT}`);
    await db.testConnection();
  });
}

module.exports = app;
