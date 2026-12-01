require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const internshipRoutes = require("./routes/internshipRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

/**
 * Configure CORS to allow the frontend origin defined in CLIENT_URL
 * as well as common local development servers (Live Server / Python http.server).
 */
const configuredOrigins = (process.env.CLIENT_URL || "http://localhost:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const defaultDevOrigins = [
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
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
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
        "GET /api/internships",
        "GET /api/internships/meta",
        "GET /api/internships/:id",
        "POST /api/internships",
        "PUT /api/internships/:id",
        "DELETE /api/internships/:id",
        "POST /api/internships/:id/register"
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

app.use("/api/internships", internshipRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`FirstStep API server listening on http://localhost:${PORT}`);
    await db.testConnection();
  });
}

module.exports = app;
