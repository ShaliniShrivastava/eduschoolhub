const mongoose = require("mongoose");
const Plan = require("../../models/superAdmin/Plan");
const { validatePlan } = require("../../validators/superAdmin/planValidator");

// Create Plan
const createPlan = async (req, res) => {
  try {
    const errors = validatePlan(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Plan validation failed.",
        errors,
      });
    }

    const { name, description, billingOptions, features, sortOrder } = req.body;

    const existingPlan = await Plan.findOne({
      name: name.trim(),
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "Plan already exists.",
      });
    }

    const plan = await Plan.create({
      name: name.trim(),
      description,
      billingOptions,
      features,
      sortOrder,
    });

    return res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      plan,
    });
  } catch (error) {
    console.error("Create Plan Error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Plan already exists."
          : "Failed to create plan.",
    });
  }
};

// Get All Plans
const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({
      sortOrder: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get Plans Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch plans.",
    });
  }
};

// Get Active Plans
const getActivePlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({
      sortOrder: 1,
    });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get Active Plans Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch active plans.",
    });
  }
};

// Get Plan By ID
const getPlanById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID.",
      });
    }

    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error("Get Plan Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch plan.",
    });
  }
};

// Update Plan
const updatePlan = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID.",
      });
    }

    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    const errors = validatePlan(req.body, true);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Plan validation failed.",
        errors,
      });
    }

    const { name, description, billingOptions, features, sortOrder } = req.body;

    if (name !== undefined) {
      const normalizedName = name.trim();

      const duplicate = await Plan.findOne({
        name: normalizedName,
        _id: { $ne: plan._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Plan name already exists.",
        });
      }

      plan.name = normalizedName;
    }

    if (description !== undefined) {
      plan.description = description;
    }

    if (billingOptions !== undefined) {
      plan.billingOptions = billingOptions;
    }

    if (features !== undefined) {
      plan.features = features;
    }

    if (sortOrder !== undefined) {
      plan.sortOrder = sortOrder;
    }

    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Plan updated successfully.",
      plan,
    });
  } catch (error) {
    console.error("Update Plan Error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Plan name already exists."
          : "Failed to update plan.",
    });
  }
};

// Toggle Plan Status (Activate / Deactivate)
const togglePlanStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID.",
      });
    }

    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    plan.isActive = !plan.isActive;
    await plan.save();

    return res.status(200).json({
      success: true,
      message: `Plan ${plan.isActive ? "activated" : "deactivated"} successfully.`,
      plan,
    });
  } catch (error) {
    console.error("Toggle Plan Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to toggle plan status.",
    });
  }
};

module.exports = {
  createPlan,
  getAllPlans,
  getActivePlans,
  getPlanById,
  updatePlan,
  togglePlanStatus,
};
