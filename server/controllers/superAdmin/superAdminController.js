const bcrypt = require("bcryptjs");
const User = require("../../models/User");
const ContactMessage = require("../../models/mainWebsite/ContactMessage");
const DemoRequest = require("../../models/mainWebsite/DemoRequest");
const MainWebsiteContent = require("../../models/mainWebsite/MainWebsiteContent");

const createSchoolAdmin = async (req, res) => {
  try {
    const { name, email, password, schoolId } = req.body;

    if (!name || !email || !password || !schoolId) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and schoolId are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const schoolAdmin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "SCHOOL_ADMIN",
      schoolId,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: "School Admin created successfully",
      user: {
        id: schoolAdmin._id,
        name: schoolAdmin.name,
        email: schoolAdmin.email,
        role: schoolAdmin.role,
        schoolId: schoolAdmin.schoolId,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSuperAdminStatistics = async (req, res) => {
  try {
    const [
      totalUsers,
      superAdmins,
      schoolAdmins,
      staff,
      students,
      activeUsers,
      inactiveUsers,
      completedProfiles,
      incompleteProfiles,

      totalEnquiries,
      submittedEnquiries,
      seenEnquiries,
      repliedEnquiries,
      enquiryPlans,

      totalDemoRequests,
      pendingDemos,
      seenDemos,
      contactedDemos,
      scheduledDemos,
      completedDemos,
      cancelledDemos,
      demoPreferences,

      totalPages,
      publishedPages,
      draftPages,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "superAdmin" }),
      User.countDocuments({ role: "schoolAdmin" }),
      User.countDocuments({ role: "staff" }),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.countDocuments({ isProfileComplete: true }),
      User.countDocuments({ isProfileComplete: false }),

      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ status: "submitted" }),
      ContactMessage.countDocuments({ status: "seen" }),
      ContactMessage.countDocuments({ status: "replied" }),
      ContactMessage.aggregate([
        {
          $group: {
            _id: "$interestedPlan",
            count: { $sum: 1 },
          },
        },
      ]),

      DemoRequest.countDocuments(),
      DemoRequest.countDocuments({ status: "pending" }),
      DemoRequest.countDocuments({ status: "seen" }),
      DemoRequest.countDocuments({ status: "contacted" }),
      DemoRequest.countDocuments({ status: "scheduled" }),
      DemoRequest.countDocuments({ status: "completed" }),
      DemoRequest.countDocuments({ status: "cancelled" }),
      DemoRequest.aggregate([
        {
          $group: {
            _id: "$preference",
            count: { $sum: 1 },
          },
        },
      ]),

      MainWebsiteContent.countDocuments(),
      MainWebsiteContent.countDocuments({
        publishedContent: { $ne: null },
      }),
      MainWebsiteContent.countDocuments({
        draftContent: { $ne: null },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Super Admin statistics fetched successfully",

      data: {
        users: {
          total: totalUsers,
          superAdmins,
          schoolAdmins,
          staff,
          students,
          active: activeUsers,
          inactive: inactiveUsers,
          completedProfiles,
          incompleteProfiles,
        },

        contactEnquiries: {
          total: totalEnquiries,
          submitted: submittedEnquiries,
          seen: seenEnquiries,
          replied: repliedEnquiries,
          planBreakdown: enquiryPlans,
        },

        demoRequests: {
          total: totalDemoRequests,
          pending: pendingDemos,
          seen: seenDemos,
          contacted: contactedDemos,
          scheduled: scheduledDemos,
          completed: completedDemos,
          cancelled: cancelledDemos,
          preferenceBreakdown: demoPreferences,
        },

        websiteContent: {
          totalPages,
          publishedPages,
          draftPages,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch Super Admin statistics",
      error: error.message,
    });
  }
};

module.exports = {
  createSchoolAdmin,
  getSuperAdminStatistics,
};