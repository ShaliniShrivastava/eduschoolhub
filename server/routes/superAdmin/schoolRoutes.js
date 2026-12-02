
const express = require("express");
const router = express.Router();

// Middleware
const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

// Controllers
const {
  completeSchoolCreation,
  getAllSchools,
  getSchoolStats,
  getSchoolById,
  updateSchool,
  updateSchoolStatus,
} = require("../../controllers/superAdmin/schoolController");

// Models
const SchoolCreationSession = require("../../models/superAdmin/SchoolCreationSession");

// Validators
const {
  validateSchoolStep,
} = require("../../validators/superAdmin/schoolValidator");

// Super Admin Access
const superAdminOnly = [authMiddleware, roleMiddleware("superAdmin")];

// Validate and Save Individual School Creation Steps
router.post("/validate/:step", ...superAdminOnly, async (req, res) => {
  try {
    const { step } = req.params;

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Super Admin authentication required.",
      });
    }

    const errors = await validateSchoolStep(step, req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "Validation failed.",
        errors,
      });
    }

    // Review step only validates confirmation.
    if (step === "review") {
      return res.status(200).json({
        success: true,
        valid: true,
        message: "Review validation successful.",
      });
    }

    const stepFields = {
      basic: "basicInfo",
      contact: "contactInfo",
      plan: "planInfo",
      domain: "domainInfo",
    };

    const field = stepFields[step];

    if (!field) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "Invalid school creation step.",
      });
    }

    const stepData = { ...req.body };

    // Do not store School Admin credentials.
    if (step === "domain") {
      delete stepData.admin;
    }

    await SchoolCreationSession.findOneAndUpdate(
      { superAdminId: req.user._id },
      {
        $set: {
          [field]: stepData,
          expireAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
        $setOnInsert: {
          superAdminId: req.user._id,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      valid: true,
      saved: true,
      message: `${step} information validated and saved successfully.`,
    });
  } catch (error) {
    console.error("School step validation error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while validating and saving school information.",
    });
  }
});

// Complete School Creation
router.post("/create", ...superAdminOnly, completeSchoolCreation);

// School Management Routes
router.get("/", ...superAdminOnly, getAllSchools);

router.get("/stats", ...superAdminOnly, getSchoolStats);

router.get("/:id", ...superAdminOnly, getSchoolById);

router.put("/:id", ...superAdminOnly, updateSchool);

router.patch("/:id/status", ...superAdminOnly, updateSchoolStatus);

module.exports = router;
