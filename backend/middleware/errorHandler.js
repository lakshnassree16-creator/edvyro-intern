/**
 * 404 handler for undefined API routes.
 */
function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: "Endpoint not found",
    errors: [`Cannot ${req.method} ${req.originalUrl}`]
  });
}

/**
 * Centralized Express error handler.
 * Never exposes database credentials, SQL details, or stack traces to clients.
 */
function errorHandler(err, req, res, next) {
  console.error("API Error:", err.message);

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
      errors: ["Please send valid JSON formatted data."]
    });
  }

  if (err.code === "DB_NOT_CONFIGURED") {
    return res.status(500).json({
      success: false,
      message: "Server database configuration is incomplete.",
      errors: []
    });
  }

  if (err.code === "SUPABASE_AUTH_NOT_CONFIGURED") {
    return res.status(503).json({
      success: false,
      message: "Authentication service configuration is incomplete.",
      errors: [err.message]
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    errors: []
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
