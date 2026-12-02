const express = require("express");
const {
  studentSignup,
  studentLogin,
  adminLogin,
  refreshSession,
  logout,
  getCurrentUser
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Student auth endpoints (no admin signup route exists)
router.post("/signup", studentSignup);
router.post("/login", studentLogin);

// Predefined admin login endpoint
router.post("/admin/login", adminLogin);

// Session endpoints
router.post("/refresh", refreshSession);
router.post("/logout", logout);
router.get("/me", requireAuth, getCurrentUser);

module.exports = router;
