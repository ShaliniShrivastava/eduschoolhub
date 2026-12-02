const DemoRequest = require("../../models/mainWebsite/DemoRequest");
const { sendEmail } = require("../../services/auth/emailService");

const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validStrengths = [
  "Below 200",
  "200-500",
  "500-1000",
  "1000-2000",
  "Above 2000",
];

function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

// Submit Demo Request
async function createDemoRequest(req, res) {
  try {
    if (!req.user || req.user.role === "superAdmin") {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: req.user
          ? "Super Admin cannot submit demo requests."
          : "Authentication required.",
      });
    }

    const {
      schoolName,
      contactName,
      contactPerson,
      email,
      phone,
      studentCount,
      studentStrength,
      role = "",
      preference = "Online",
      preferredDate,
      preferredTime = "",
      message = "",
    } = req.body;

    const finalContactName = contactName || contactPerson;
    const finalStudentCount = studentCount || studentStrength;

    if (
      !schoolName?.trim() ||
      !finalContactName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !finalStudentCount?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (!validEmail.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!validStrengths.includes(finalStudentCount.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid student strength.",
      });
    }

    if (!["Online", "Offline"].includes(preference)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid demo preference.",
      });
    }

    if (
      typeof message !== "string" ||
      message.length > 1000 ||
      typeof preferredTime !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message or preferred time.",
      });
    }

    let requestedDate = null;

    if (preferredDate) {
      requestedDate = new Date(preferredDate);

      if (Number.isNaN(requestedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid preferred date.",
        });
      }
    }

    // Save demo request with logged-in user's ID.
    const demoRequest = await DemoRequest.create({
      userId: req.user._id,
      schoolName: schoolName.trim(),
      contactName: finalContactName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      studentCount: finalStudentCount.trim(),
      role: role.trim(),
      preference,
      preferredDate: requestedDate,
      preferredTime: preferredTime.trim(),
      message: message.trim(),
      status: "pending",
    });

    let emailSent = false;

    // Send notification email to Super Admin.
    try {
      const adminEmail = process.env.SUPER_ADMIN_EMAIL;

      if (!adminEmail) {
        throw new Error("SUPER_ADMIN_EMAIL is not configured.");
      }

      await sendEmail({
        to: adminEmail,
        subject: `New EduSchoolHub demo request: ${demoRequest.schoolName}`,
        text: [
          "A new demo request has been received.",
          `School: ${demoRequest.schoolName}`,
          `Contact: ${demoRequest.contactName}`,
          `Email: ${demoRequest.email}`,
          `Phone: ${demoRequest.phone}`,
          `Students: ${demoRequest.studentCount}`,
          `Designation: ${demoRequest.role || "Not specified"}`,
          `Preference: ${demoRequest.preference}`,
          `Preferred date: ${demoRequest.preferredDate || "Not specified"}`,
          `Preferred time: ${demoRequest.preferredTime || "Not specified"}`,
          `Message: ${demoRequest.message || "None"}`,
          `Request ID: ${demoRequest._id}`,
        ].join("\n"),
        html: `
          <h2>New EduSchoolHub demo request</h2>
          <p><b>School:</b> ${escapeHtml(demoRequest.schoolName)}</p>
          <p><b>Contact:</b> ${escapeHtml(demoRequest.contactName)}</p>
          <p><b>Email:</b> ${escapeHtml(demoRequest.email)}</p>
          <p><b>Phone:</b> ${escapeHtml(demoRequest.phone)}</p>
          <p><b>Students:</b> ${escapeHtml(demoRequest.studentCount)}</p>
          <p><b>Designation:</b> ${escapeHtml(demoRequest.role || "Not specified")}</p>
          <p><b>Preference:</b> ${escapeHtml(demoRequest.preference)}</p>
          <p><b>Preferred date:</b> ${
            demoRequest.preferredDate
              ? demoRequest.preferredDate.toISOString().slice(0, 10)
              : "Not specified"
          }</p>
          <p><b>Preferred time:</b> ${escapeHtml(demoRequest.preferredTime || "Not specified")}</p>
          <p><b>Message:</b> ${escapeHtml(demoRequest.message || "None")}</p>
          <p><b>Request ID:</b> ${demoRequest._id}</p>
        `,
      });

      emailSent = true;

      await DemoRequest.updateOne(
        { _id: demoRequest._id },
        { $set: { emailNotificationSent: true } },
      );
    } catch (emailError) {
      console.error("Demo notification email failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Demo request submitted successfully."
        : "Demo request saved. Email notification could not be sent yet.",
      data: {
        id: demoRequest._id,
        emailNotificationSent: emailSent,
      },
    });
  } catch (error) {
    console.error("Create demo request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit demo request.",
    });
  }
}

// Get All Demo Requests - Super Admin
async function getDemoRequests(req, res) {
  try {
    if (!req.user || req.user.role !== "superAdmin") {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: "You do not have permission.",
      });
    }

    const requests = await DemoRequest.find().sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Get demo requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load demo requests.",
    });
  }
}

// Get My Demo Requests - Logged-in User
async function getMyDemoRequests(req, res) {
  try {
    if (!req.user || req.user.role === "superAdmin") {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: "You do not have permission.",
      });
    }

    const requests = await DemoRequest.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Get my demo requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your demo requests.",
    });
  }
}

// Get Demo Request By ID
async function getDemoRequestById(req, res) {
  try {
    const request = await DemoRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Demo request not found.",
      });
    }

    const isSuperAdmin = req.user?.role === "superAdmin";
    const isOwner =
      request.userId && request.userId.toString() === req.user?._id?.toString();

    if (!isSuperAdmin && !isOwner) {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: "You do not have permission to view this request.",
      });
    }

    // Automatically mark as seen when Super Admin opens it.
    if (isSuperAdmin && request.status === "pending") {
      request.status = "seen";
      request.seenAt = new Date();
      await request.save();
    }

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid demo request ID.",
      });
    }

    console.error("Get demo request by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load demo request.",
    });
  }
}

// Delete Demo Request - Super Admin
async function deleteDemoRequest(req, res) {
  try {
    if (!req.user || req.user.role !== "superAdmin") {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: "You do not have permission.",
      });
    }

    const request = await DemoRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Demo request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Demo request deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid demo request ID.",
      });
    }

    console.error("Delete demo request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete demo request.",
    });
  }
}

const replyToDemoRequest = async (req, res) => {
  try {
    // Super Admin authorization
    if (!req.user || req.user.role !== "superAdmin") {
      return res.status(req.user ? 403 : 401).json({
        success: false,
        message: "You do not have permission.",
      });
    }

    const { subject, message } = req.body;

    // Validate email subject
    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      subject.trim().length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email subject.",
      });
    }

    // Validate email message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email message.",
      });
    }

    const demoRequest = await DemoRequest.findById(req.params.id);

    if (!demoRequest) {
      return res.status(404).json({
        success: false,
        message: "Demo request not found.",
      });
    }

    // Prevent duplicate email
    if (demoRequest.status === "contacted") {
      return res.status(409).json({
        success: false,
        message: "Demo details email has already been sent.",
      });
    }

    // Send email to school's registered email
    await sendEmail({
      to: demoRequest.email,
      subject: subject.trim(),
      text: message.trim(),
      html: `<p>${escapeHtml(message.trim()).replace(/\n/g, "<br>")}</p>`,
    });

    // Update only the required fields
    const updatedRequest = await DemoRequest.updateOne(
      {
        _id: demoRequest._id,
        status: { $ne: "contacted" },
      },
      {
        $set: {
          status: "contacted",
          contactedAt: new Date(),
        },
      },
      { runValidators: true },
    );

    if (updatedRequest.matchedCount === 0) {
      throw new Error("Demo request could not be updated.");
    }

    const updatedDemoRequest = await DemoRequest.findById(
      demoRequest._id,
    ).lean();

    return res.status(200).json({
      success: true,
      message: "Demo details email sent successfully.",
      data: updatedDemoRequest,
    });
  } catch (error) {
    console.error("Send demo details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send demo details email.",
    });
  }
};

module.exports = {
  createDemoRequest,
  getDemoRequests,
  getMyDemoRequests,
  getDemoRequestById,
  replyToDemoRequest,
  deleteDemoRequest,
};
