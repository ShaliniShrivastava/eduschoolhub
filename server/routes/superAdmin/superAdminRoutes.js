const express = require("express");

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  createSchoolAdmin,
  getSuperAdminStatistics,
} = require("../../controllers/superAdmin/superAdminController");

const {
  completeSchoolCreation,
  getAllSchools,
} = require("../../controllers/superAdmin/schoolController");

const router = express.Router();

const requireSuperAdmin = [authMiddleware, roleMiddleware("superAdmin")];

// Super Admin Dashboard
router.get("/dashboard", ...requireSuperAdmin, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Super Admin Dashboard",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Create School Admin
router.post(
  "/create-school-admin",
  ...requireSuperAdmin,
  createSchoolAdmin
);

// Complete School Creation Using Saved Steps
router.post(
  "/create-school",
  ...requireSuperAdmin,
  completeSchoolCreation
);

// Get All Schools
router.get("/schools", ...requireSuperAdmin, getAllSchools);

// Super Admin Statistics
router.get(
  "/statistics",
  ...requireSuperAdmin,
  getSuperAdminStatistics
);

module.exports = router;