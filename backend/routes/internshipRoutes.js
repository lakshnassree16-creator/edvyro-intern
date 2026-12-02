const express = require("express");
const {
  getInternshipMeta,
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
  parseId
} = require("../controllers/internshipController");
const { submitApplicationForInternship } = require("../controllers/applicationController");
const { requireAuth, requireAdmin, requireStudent } = require("../middleware/authMiddleware");

const router = express.Router();

// Helper route registered before /:id so "meta" is not treated as a numeric ID
router.get("/meta", getInternshipMeta);

// Public read endpoints
router.get("/", getAllInternships);
router.get("/:id", getInternshipById);

// Admin-only internship CRUD endpoints
router.post("/", requireAuth, requireAdmin, createInternship);
router.put("/:id", requireAuth, requireAdmin, updateInternship);
router.delete("/:id", requireAuth, requireAdmin, deleteInternship);

// Authenticated student registration / application endpoint
router.post("/:id/register", requireAuth, requireStudent, (req, res, next) => {
  const internshipId = parseId(req.params.id);
  return submitApplicationForInternship(internshipId, req, res, next);
});

module.exports = router;
