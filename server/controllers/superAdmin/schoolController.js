const mongoose = require("mongoose");

const School = require("../../models/superAdmin/School");
const Plan = require("../../models/superAdmin/Plan");
const Subscription = require("../../models/superAdmin/Subscription");
const SchoolCreationSession = require("../../models/superAdmin/SchoolCreationSession");

const {
  validateBasicInfo,
  validateContactInfo,
  validatePlanInfo,
  validateDomainAndAdmin,
  validateFinalReview,
} = require("../../validators/superAdmin/schoolValidator");

// Calculate subscription end date
const calculateEndDate = (startDate, renewalDuration) => {
  const duration = Number(renewalDuration);

  if (![12, 24].includes(duration)) {
    throw new Error("Invalid renewal duration. Select 1 year or 2 years.");
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + duration);

  return endDate;
};

// Escape special characters for search
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create School
const createSchool = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const {
      name,
      schoolCode,
      board,
      medium,
      schoolType,
      establishedYear,
      classes,
      academicSession,
      logo,
      phone,
      alternatePhone,
      email,
      contactPersonName,
      address,
      city,
      state,
      postalCode,
      country,
      planId,
      billingCycle,
      renewalDuration,
      subscriptionType,
      subdomain,
      customDomain,
      confirmDetails,
    } = req.body || {};

    const validationErrors = [
      ...validateBasicInfo({
        name,
        schoolCode,
        board,
        medium,
        schoolType,
        establishedYear,
        classes,
        academicSession,
        logo,
      }),
      ...validateContactInfo({
        phone,
        alternatePhone,
        email,
        contactPersonName,
        address,
        city,
        state,
        postalCode,
        country,
      }),
      ...(await validatePlanInfo({
        planId,
        billingCycle,
        renewalDuration,
        subscriptionType,
      })),
      ...validateDomainAndAdmin({
        subdomain,
        customDomain,
      }),
      ...validateFinalReview({ confirmDetails }),
    ];

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "School creation validation failed.",
        errors: validationErrors,
      });
    }

    const normalizedSchoolCode = schoolCode.trim().toUpperCase();
    const normalizedSubdomain = subdomain.trim().toLowerCase();

    const schoolPanelUrl = `https://${normalizedSubdomain}.eduschoolhub.com`;

    const existingSchool = await School.findOne({
      $or: [
        { schoolCode: normalizedSchoolCode },
        { subdomain: normalizedSubdomain },
      ],
    });

    if (existingSchool) {
      return res.status(409).json({
        success: false,
        message: "School code or subdomain already exists.",
      });
    }

    const plan = await Plan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Selected plan is not available.",
      });
    }

    const billingOption = plan.billingOptions.find(
      (option) => option.billingCycle === billingCycle
    );

    if (!billingOption) {
      return res.status(400).json({
        success: false,
        message: "Selected billing option is unavailable.",
      });
    }

    const startDate = new Date();
    const endDate = calculateEndDate(startDate, renewalDuration);

    let createdSchoolId;

    await session.withTransaction(async () => {
      const [school] = await School.create(
        [
          {
            name: name.trim(),
            schoolCode: normalizedSchoolCode,
            board,
            medium,
            schoolType,
            establishedYear,
            classes,
            academicSession,
            logo,
            phone,
            alternatePhone,
            email,
            contactPersonName,
            address,
            city,
            state,
            postalCode,
            country,
            subdomain: normalizedSubdomain,
            customDomain,
            schoolPanelUrl,
            admin: null,
          },
        ],
        { session }
      );

      const subscriptionAmount = billingOption.price;
      const discount = 0;
      const taxAmount = 0;
      const totalAmount = subscriptionAmount - discount + taxAmount;

      await Subscription.create(
        [
          {
            schoolId: school._id,
            planId: plan._id,
            subscriptionType,
            billingCycle,
            renewalDuration,
            amount: subscriptionAmount,
            discount,
            taxAmount,
            totalAmount,
            currency: billingOption.currency || "INR",
            taxIncluded: true,
            startDate,
            endDate,
            nextRenewalDate: endDate,
            status:
              subscriptionType.toLowerCase() === "trial"
                ? "Trial"
                : "Active",
            renewalStatus: "Upcoming",
            paymentStatus: "Unpaid",
            paymentMethod: null,
            invoiceNumber: "",
            transactionId: "",
            lastPaymentDate: null,
            lastPaymentAmount: 0,
            paymentHistory: [],
            renewalHistory: [],
            featureOverrides: plan.features.map((feature) => ({
              name: feature.name,
              enabled: feature.enabled,
              limits: feature.limits,
            })),
          },
        ],
        { session }
      );

      createdSchoolId = school._id;
    });

    const createdSchool = await School.findById(createdSchoolId)
      .populate("admin", "name username email phone")
      .lean();

    if (req.schoolCreationSessionId) {
      await SchoolCreationSession.deleteOne({
        _id: req.schoolCreationSessionId,
      });
    }

    return res.status(201).json({
      success: true,
      message: "School and Subscription created successfully.",
      data: createdSchool,
    });
  } catch (error) {
    console.error("Create School Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate school code or subdomain.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "School creation failed due to an internal server error.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Complete School Creation Using Saved Steps
const completeSchoolCreation = async (req, res) => {
  try {
    const { confirmDetails } = req.body || {};

    if (confirmDetails !== true) {
      return res.status(400).json({
        success: false,
        message: "Please confirm the school details.",
      });
    }

    const loggedInAdminId = req.user?._id;

    console.log("Logged-in Super Admin ID:", loggedInAdminId);

    if (!loggedInAdminId) {
      return res.status(401).json({
        success: false,
        message: "Super Admin ID not found in authentication.",
      });
    }

    const allSessions = await SchoolCreationSession.find()
      .select("superAdminId basicInfo.name");

    console.log("Saved School Creation Sessions:", allSessions);

    const creationSession = await SchoolCreationSession.findOne({
      superAdminId: loggedInAdminId,
    });

    console.log("Matched Creation Session:", creationSession);

    if (!creationSession) {
      return res.status(404).json({
        success: false,
        message: "School creation information not found.",
        loggedInAdminId: String(loggedInAdminId),
      });
    }

    const {
      basicInfo,
      contactInfo,
      planInfo,
      domainInfo,
    } = creationSession;

    if (!basicInfo || !contactInfo || !planInfo || !domainInfo) {
      return res.status(400).json({
        success: false,
        message: "Some school information is missing.",
      });
    }

    req.body = {
      ...basicInfo.toObject?.() || basicInfo,
      ...contactInfo.toObject?.() || contactInfo,
      ...planInfo.toObject?.() || planInfo,
      ...domainInfo.toObject?.() || domainInfo,
      confirmDetails: true,
    };

    req.schoolCreationSessionId = creationSession._id;

    return await createSchool(req, res);
  } catch (error) {
    console.error("Complete School Creation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete school creation.",
    });
  }
};

// Get All Schools
const getAllSchools = async (req, res) => {
  try {
    const { search, status, city, state, page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { schoolCode: searchRegex },
        { email: searchRegex },
        { subdomain: searchRegex },
        { customDomain: searchRegex },
      ];
    }

    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    if (city) {
      filter.city = new RegExp(`^${escapeRegex(city)}$`, "i");
    }

    if (state) {
      filter.state = new RegExp(`^${escapeRegex(state)}$`, "i");
    }

    const [schools, totalSchools] = await Promise.all([
      School.find(filter)
        .populate("admin", "name username email phone")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage)
        .lean(),
      School.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: schools,
      pagination: {
        total: totalSchools,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(totalSchools / perPage),
      },
    });
  } catch (error) {
    console.error("Get All Schools Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get School Statistics
const getSchoolStats = async (req, res) => {
  try {
    const [totalSchools, activeSchools, inactiveSchools] = await Promise.all([
      School.countDocuments(),
      School.countDocuments({ isActive: true }),
      School.countDocuments({ isActive: false }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalSchools,
        activeSchools,
        inactiveSchools,
      },
    });
  } catch (error) {
    console.error("Get School Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single School Profile
const getSchoolById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const school = await School.findById(id)
      .populate("admin", "name username email phone")
      .lean();

    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: school,
    });
  } catch (error) {
    console.error("Get School By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update School
const updateSchool = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const allowedFields = [
      "name",
      "schoolCode",
      "board",
      "medium",
      "schoolType",
      "establishedYear",
      "classes",
      "academicSession",
      "logo",
      "email",
      "phone",
      "alternatePhone",
      "contactPersonName",
      "address",
      "city",
      "state",
      "country",
      "postalCode",
      "subdomain",
      "customDomain",
      "schoolPanelUrl",
      "websiteStatus",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.schoolCode) {
      updateData.schoolCode = updateData.schoolCode.trim().toUpperCase();
    }

    if (updateData.subdomain) {
      updateData.subdomain = updateData.subdomain.trim().toLowerCase();
      updateData.schoolPanelUrl =
        `https://${updateData.subdomain}.eduschoolhub.com`;
    }

    const school = await School.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).populate("admin", "name username email phone");

    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "School updated successfully.",
      data: school,
    });
  } catch (error) {
    console.error("Update School Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "School code or subdomain already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Activate / Deactivate School
const updateSchoolStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const school = await School.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!school) {
      return res.status(404).json({
        success: false,
        message: "School not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `School ${isActive ? "activated" : "deactivated"} successfully.`,
      data: school,
    });
  } catch (error) {
    console.error("Update School Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createSchool,
  completeSchoolCreation,
  getAllSchools,
  getSchoolStats,
  getSchoolById,
  updateSchool,
  updateSchoolStatus,
};