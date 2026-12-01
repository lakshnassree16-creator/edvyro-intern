const express = require("express");
const {
  getInternshipMeta,
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
  createRegistration
} = require("../controllers/internshipController");

const router = express.Router();

// Helper route registered before /:id so "meta" is not treated as a numeric ID
router.get("/meta", getInternshipMeta);

// Core CRUD endpoints
router.get("/", getAllInternships);
router.get("/:id", getInternshipById);
router.post("/", createInternship);
router.put("/:id", updateInternship);
router.delete("/:id", deleteInternship);

// Internship interest registration endpoint
router.post("/:id/register", createRegistration);

module.exports = router;
