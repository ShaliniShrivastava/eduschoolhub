const mongoose = require("mongoose");

const Subscription = require("../../models/superAdmin/Subscription");
const School = require("../../models/superAdmin/School");
const Plan = require("../../models/superAdmin/Plan");

const {
  validateSubscription,
} = require("../../validators/superAdmin/subscriptionValidator");

// Calculate subscription amount
const calculateAmount = (amount, discount = 0, taxAmount = 0) => {
  return Number(
    (Number(amount) - Number(discount) + Number(taxAmount)).toFixed(2),
  );
};

// Calculate expiry date
const calculateEndDate = (startDate, duration) => {
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + Number(duration));
  endDate.setDate(endDate.getDate() - 1);

  return endDate;
};

// CREATE SUBSCRIPTION
const createSubscription = async (req, res) => {
  try {
    const validation = validateSubscription(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Subscription validation failed.",
        errors: validation.errors,
      });
    }

    const {
      schoolId,
      planId,
      subscriptionType,
      billingCycle,
      renewalDuration,
      startDate,
      amount,
      discount = 0,
      taxAmount = 0,
      taxIncluded = true,
      paymentMethod,
      notes,
    } = req.body;

    const school = await School.findById(schoolId);

    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found.",
      });
    }

    const plan = await Plan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Active plan not found.",
      });
    }

    const billingOption = plan.billingOptions.find(
      (option) => option.billingCycle === billingCycle,
    );

    if (!billingOption) {
      return res.status(400).json({
        success: false,
        message: "Selected billing cycle is not available.",
      });
    }

    if (Number(amount) !== Number(billingOption.price)) {
      return res.status(400).json({
        success: false,
        message: "Subscription amount does not match the selected plan.",
      });
    }

    if (Number(discount) > Number(amount)) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot exceed the plan amount.",
      });
    }

    const start = new Date(startDate);
    const end = calculateEndDate(start, renewalDuration);

    const totalAmount = calculateAmount(amount, discount, taxAmount);

    const subscription = await Subscription.create({
      schoolId,
      planId,
      subscriptionType,
      billingCycle,
      renewalDuration: Number(renewalDuration),
      amount: Number(amount),
      discount: Number(discount),
      taxAmount: Number(taxAmount),
      totalAmount,
      currency: billingOption.currency || "INR",
      taxIncluded,
      startDate: start,
      endDate: end,
      nextRenewalDate: end,
      status: "Active",
      renewalStatus: "Upcoming",
      paymentStatus: "Unpaid",
      paymentMethod: paymentMethod || null,
      notes: notes || "",
    });

    return res.status(201).json({
      success: true,
      message: "Subscription created successfully.",
      data: subscription,
    });
  } catch (error) {
    console.error("Create Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create subscription.",
    });
  }
};

// GET ALL SUBSCRIPTIONS
const getAllSubscriptions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      schoolId,
      planId,
      billingCycle,
      search,
    } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (billingCycle) filter.billingCycle = billingCycle;

    if (schoolId) {
      if (!mongoose.Types.ObjectId.isValid(schoolId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid school ID.",
        });
      }

      filter.schoolId = schoolId;
    }

    if (planId) {
      if (!mongoose.Types.ObjectId.isValid(planId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid plan ID.",
        });
      }

      filter.planId = planId;
    }

    if (search) {
      const schools = await School.find({
        schoolName: { $regex: search, $options: "i" },
      }).select("_id");

      filter.$or = [
        { subscriptionId: { $regex: search, $options: "i" } },
        { invoiceNumber: { $regex: search, $options: "i" } },
        { schoolId: { $in: schools.map((school) => school._id) } },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

    const [subscriptions, total] = await Promise.all([
      Subscription.find(filter)
        .populate("schoolId")
        .populate("planId")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Subscription.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Subscriptions fetched successfully.",
      data: subscriptions,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error("Get All Subscriptions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions.",
    });
  }
};

// GET SUBSCRIPTION BY ID
const getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(id)
      .populate("schoolId")
      .populate("planId")
      .populate("renewalHistory.planId");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription details fetched successfully.",
      data: subscription,
    });
  } catch (error) {
    console.error("Get Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription details.",
    });
  }
};

// GET SUBSCRIPTION BY SCHOOL
const getSubscriptionBySchool = async (req, res) => {
  try {
    const { schoolId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const subscription = await Subscription.findOne({ schoolId })
      .sort({ createdAt: -1 })
      .populate("schoolId")
      .populate("planId");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found for this school.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "School subscription fetched successfully.",
      data: subscription,
    });
  } catch (error) {
    console.error("Get School Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch school subscription.",
    });
  }
};

// UPDATE SUBSCRIPTION
const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    const allowedFields = [
      "billingCycle",
      "startDate",
      "endDate",
      "amount",
      "discount",
      "taxAmount",
      "taxIncluded",
      "totalAmount",
      "status",
      "notes",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const validation = validateSubscription(
      {
        ...subscription.toObject(),
        ...updateData,
      },
      true,
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Subscription validation failed.",
        errors: validation.errors,
      });
    }

    const amount = updateData.amount ?? subscription.amount;
    const discount = updateData.discount ?? subscription.discount;
    const taxAmount = updateData.taxAmount ?? subscription.taxAmount;

    updateData.totalAmount = calculateAmount(amount, discount, taxAmount);

    if (updateData.endDate !== undefined) {
      updateData.nextRenewalDate = updateData.endDate;
    }

    Object.assign(subscription, updateData);

    await subscription.save();

    return res.status(200).json({
      success: true,
      message: "Subscription updated successfully.",
      data: subscription,
    });
  } catch (error) {
    console.error("Update Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update subscription.",
    });
  }
};

// UPDATE SUBSCRIPTION STATUS
const updateSubscriptionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const validation = validateSubscription({ status }, true);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription status.",
        errors: validation.errors,
      });
    }

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    subscription.status = status;

    await subscription.save();

    return res.status(200).json({
      success: true,
      message: "Subscription status updated successfully.",
      data: subscription,
    });
  } catch (error) {
    console.error("Update Subscription Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update subscription status.",
    });
  }
};

// RENEWAL PREVIEW
const previewRenewal = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      planId,
      renewalDuration,
      startDate,
      discount = 0,
      taxAmount = 0,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(id)
      .populate("schoolId")
      .populate("planId");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (![12, 24].includes(Number(renewalDuration))) {
      return res.status(400).json({
        success: false,
        message: "Renewal duration must be 12 or 24 months.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID.",
      });
    }

    const plan = await Plan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Active plan not found.",
      });
    }

    const billingCycle = subscription.billingCycle;

    const billingOption = plan.billingOptions.find(
      (option) => option.billingCycle === billingCycle,
    );

    if (!billingOption) {
      return res.status(400).json({
        success: false,
        message: "Selected plan does not support the current billing cycle.",
      });
    }

    const start = startDate
      ? new Date(startDate)
      : new Date(subscription.endDate.getTime() + 86400000);

    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid renewal start date.",
      });
    }

    const end = calculateEndDate(start, renewalDuration);
    const amount = Number(billingOption.price);

    if (Number(discount) < 0 || Number(discount) > amount) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount amount.",
      });
    }

    if (Number(taxAmount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid tax amount.",
      });
    }

    const totalAmount = calculateAmount(amount, discount, taxAmount);

    return res.status(200).json({
      success: true,
      message: "Renewal details calculated successfully.",
      data: {
        school: subscription.schoolId,
        currentSubscription: {
          plan: subscription.planId,
          status: subscription.status,
          expiryDate: subscription.endDate,
        },
        renewal: {
          planId: plan._id,
          planName: plan.name,
          billingCycle,
          renewalDuration: Number(renewalDuration),
          startDate: start,
          endDate: end,
        },
        amountDetails: {
          amount,
          discount: Number(discount),
          taxAmount: Number(taxAmount),
          totalAmount,
          currency: billingOption.currency || "INR",
        },
      },
    });
  } catch (error) {
    console.error("Preview Renewal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to calculate renewal details.",
    });
  }
};

module.exports = {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  getSubscriptionBySchool,
  updateSubscription,
  updateSubscriptionStatus,
  previewRenewal,
};
