const express = require("express");
const {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus
} = require("../controllers/applicationController");
const {
  requireAuth,
  requireAdmin,
  requireStudent
} = require("../middleware/authMiddleware");

const router = express.Router();

// Student routes
router.post("/", requireAuth, requireStudent, createApplication);
router.get("/my", requireAuth, requireStudent, getMyApplications);

// Admin routes
router.get("/", requireAuth, requireAdmin, getAllApplications);
router.patch("/:id/status", requireAuth, requireAdmin, updateApplicationStatus);
router.put("/:id/status", requireAuth, requireAdmin, updateApplicationStatus);

module.exports = router;
