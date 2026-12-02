const express = require("express");
const router = express.Router();

const {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  getSubscriptionBySchool,
  updateSubscription,
  updateSubscriptionStatus,
  previewRenewal,
} = require("../../controllers/superAdmin/subscriptionController");

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

// Super Admin Authentication & Authorization
router.use(authMiddleware);
router.use(roleMiddleware("superAdmin"));

// Create Subscription
router.post("/", createSubscription);

// Get All Subscriptions
router.get("/", getAllSubscriptions);

// Get Subscription By School ID
router.get("/school/:schoolId", getSubscriptionBySchool);

// Renewal Preview
router.post("/:id/renewal-preview", previewRenewal);

// Get Subscription By ID
router.get("/:id", getSubscriptionById);

// Update Subscription
router.put("/:id", updateSubscription);

// Update Subscription Status
router.patch("/:id/status", updateSubscriptionStatus);

module.exports = router;
