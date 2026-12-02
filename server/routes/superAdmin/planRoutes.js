const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  createPlan,
  getAllPlans,
  getActivePlans,
  getPlanById,
  updatePlan,
  togglePlanStatus,
} = require("../../controllers/superAdmin/planController");

const superAdminOnly = [authMiddleware, roleMiddleware("superAdmin")];

// Super Admin Routes
router.get("/active", ...superAdminOnly, getActivePlans);
router.post("/", ...superAdminOnly, createPlan);
router.get("/", ...superAdminOnly, getAllPlans);
router.get("/:id", ...superAdminOnly, getPlanById);
router.put("/:id", ...superAdminOnly, updatePlan);
router.patch("/:id/status", ...superAdminOnly, togglePlanStatus);

module.exports = router;
