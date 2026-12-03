
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const School = require("../../models/superAdmin/School");
const User = require("../../models/User");
const SchoolAdminInvitation = require("../../models/superAdmin/SchoolAdminInvitation");

const { sendEmail } = require("../auth/emailService");

const INVITATION_EXPIRY_HOURS = 24;

// Generate a secure invitation token
const generateToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Store only the hashed token in the database
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Escape values before inserting them into HTML
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

// Generate invitation link using the school's panel URL
const createInvitationLink = (school, token) => {
  const schoolPanelUrl = school.schoolPanelUrl?.replace(/\/+$/, "");

  const clientUrl = (
    process.env.CLIENT_URL?.split(",")[0] || ""
  ).trim().replace(/\/+$/, "");

  const baseUrl = schoolPanelUrl || clientUrl;

  if (!baseUrl) {
    throw new Error("Frontend URL is not configured.");
  }

  return `${baseUrl}/admin/accept-invitation?token=${encodeURIComponent(token)}`;
};

// Send invitation email
const sendInvitationEmail = async (invitation, school, token) => {
  const invitationLink = createInvitationLink(school, token);

  const adminName = escapeHtml(invitation.adminName);
  const schoolName = escapeHtml(school.name);

  const text = `
Hello ${invitation.adminName},

You have been invited to become the School Admin of ${school.name} on EduSchoolHub.

Please use the following link to accept your invitation and create your account:

${invitationLink}

This invitation will expire in 24 hours.

If you did not expect this invitation, please ignore this email.

Regards,
EduSchoolHub Team
`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2>School Admin Invitation</h2>

      <p>Hello ${adminName},</p>

      <p>
        You have been invited to become the School Admin of
        <strong>${schoolName}</strong> on EduSchoolHub.
      </p>

      <p>Click below to accept your invitation and create your account.</p>

      <a href="${invitationLink}"
         style="display:inline-block;padding:12px 20px;
         background:#2563eb;color:#ffffff;text-decoration:none;
         border-radius:5px;">
        Accept Invitation
      </a>

      <p>This invitation will expire in 24 hours.</p>

      <p>If you did not expect this invitation, please ignore this email.</p>

      <p>Regards,<br/>EduSchoolHub Team</p>
    </div>
  `;

  await sendEmail({
    to: invitation.email,
    subject: `School Admin Invitation - ${school.name}`,
    text,
    html,
  });
};

// Send a new invitation
const sendInvitation = async ({ schoolId, adminName, email, phone }) => {
  if (!mongoose.Types.ObjectId.isValid(schoolId)) {
    throw new Error("Invalid school ID.");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const school = await School.findOne({
    _id: schoolId,
    isActive: true,
  });

  if (!school) {
    throw new Error("School not found or inactive.");
  }

  if (school.admin) {
    throw new Error("This school already has an assigned Admin.");
  }

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  const existingInvitation = await SchoolAdminInvitation.findOne({
    schoolId,
    email: normalizedEmail,
    status: "pending",
  });

  if (existingInvitation) {
    if (existingInvitation.expiresAt > new Date()) {
      throw new Error("A pending invitation already exists for this email.");
    }

    existingInvitation.status = "expired";
    await existingInvitation.save();
  }

  const token = generateToken();
  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
  );

  const invitation = await SchoolAdminInvitation.create({
    schoolId,
    adminName: adminName.trim(),
    email: normalizedEmail,
    phone: phone?.trim() || "",
    tokenHash,
    expiresAt,
    status: "pending",
  });

  try {
    await sendInvitationEmail(invitation, school, token);
  } catch (error) {
    invitation.status = "cancelled";
    invitation.cancelledAt = new Date();
    await invitation.save();

    throw new Error("Invitation email could not be sent. Please try again.");
  }

  return {
    message: "School Admin invitation sent successfully.",
    invitation: {
      _id: invitation._id,
      schoolId: invitation.schoolId,
      adminName: invitation.adminName,
      email: invitation.email,
      phone: invitation.phone,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
    },
  };
};

// Get all invitations across all schools
const getAllInvitations = async () => {
  const now = new Date();

  // Update expired pending invitations
  await SchoolAdminInvitation.updateMany(
    {
      status: "pending",
      expiresAt: { $lte: now },
    },
    {
      $set: { status: "expired" },
    }
  );

  // Fetch all invitations without exposing token hashes
  return await SchoolAdminInvitation.find({})
    .select("-tokenHash")
    .populate("schoolId", "name schoolCode")
    .sort({ createdAt: -1 });
};

// Resend an invitation
const resendInvitation = async (invitationId) => {
  if (!mongoose.Types.ObjectId.isValid(invitationId)) {
    throw new Error("Invalid invitation ID.");
  }

  const invitation = await SchoolAdminInvitation.findById(invitationId);

  if (!invitation) {
    throw new Error("Invitation not found.");
  }

  if (!["pending", "expired"].includes(invitation.status)) {
    throw new Error("This invitation cannot be resent.");
  }

  const school = await School.findOne({
    _id: invitation.schoolId,
    isActive: true,
  });

  if (!school) {
    throw new Error("School not found or inactive.");
  }

  if (school.admin) {
    throw new Error("This school already has an assigned Admin.");
  }

  const existingUser = await User.findOne({
    email: invitation.email,
  });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  const token = generateToken();

  invitation.tokenHash = hashToken(token);
  invitation.expiresAt = new Date(
    Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
  );
  invitation.status = "pending";
  invitation.cancelledAt = null;

  await invitation.save();

  try {
    await sendInvitationEmail(invitation, school, token);
  } catch (error) {
    invitation.status = "cancelled";
    invitation.cancelledAt = new Date();
    await invitation.save();

    throw new Error("Invitation email could not be sent. Please try again.");
  }

  return {
    message: "Invitation resent successfully.",
  };
};

// Cancel an invitation
const cancelInvitation = async (invitationId) => {
  if (!mongoose.Types.ObjectId.isValid(invitationId)) {
    throw new Error("Invalid invitation ID.");
  }

  const invitation = await SchoolAdminInvitation.findOneAndUpdate(
    {
      _id: invitationId,
      status: "pending",
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        status: "cancelled",
        cancelledAt: new Date(),
      },
    },
    { new: true }
  ).select("-tokenHash");

  if (!invitation) {
    throw new Error("Invitation not found or cannot be cancelled.");
  }

  return {
    message: "Invitation cancelled successfully.",
    invitation,
  };
};

// Verify invitation token
const verifyInvitation = async (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("Invalid invitation token.");
  }

  const tokenHash = hashToken(token);

  const invitation = await SchoolAdminInvitation.findOne({
    tokenHash,
    status: "pending",
    expiresAt: { $gt: new Date() },
  });

  if (!invitation) {
    throw new Error("Invalid or expired invitation.");
  }

  const school = await School.findOne({
    _id: invitation.schoolId,
    isActive: true,
  }).select("name");

  if (!school) {
    throw new Error("School not found or inactive.");
  }

  return {
    adminName: invitation.adminName,
    email: invitation.email,
    phone: invitation.phone,
    schoolName: school.name,
    expiresAt: invitation.expiresAt,
  };
};

// Accept invitation and create School Admin account
const acceptInvitation = async ({ token, username, password }) => {
  if (!token || typeof token !== "string") {
    throw new Error("Invalid invitation token.");
  }

  const normalizedUsername = username.trim().toLowerCase();
  const tokenHash = hashToken(token);

  const session = await mongoose.startSession();

  let createdUser;

  try {
    await session.withTransaction(async () => {
      const invitation = await SchoolAdminInvitation.findOne({
        tokenHash,
        status: "pending",
        expiresAt: { $gt: new Date() },
      }).session(session);

      if (!invitation) {
        throw new Error("Invalid or expired invitation.");
      }

      const school = await School.findOne({
        _id: invitation.schoolId,
        isActive: true,
      }).session(session);

      if (!school) {
        throw new Error("School not found or inactive.");
      }

      if (school.admin) {
        throw new Error("This school already has an assigned Admin.");
      }

      const existingEmail = await User.findOne({
        email: invitation.email,
      }).session(session);

      if (existingEmail) {
        throw new Error("An account with this email already exists.");
      }

      const existingUsername = await User.findOne({
        username: normalizedUsername,
      }).session(session);

      if (existingUsername) {
        throw new Error("This username is already taken.");
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const users = await User.create(
        [
          {
            name: invitation.adminName,
            username: normalizedUsername,
            email: invitation.email,
            password: hashedPassword,
            phone: invitation.phone,
            role: "schoolAdmin",
            schoolId: school._id,
            isActive: true,
            isFirstLogin: false,
            isProfileComplete: true,
          },
        ],
        { session }
      );

      createdUser = users[0];

      invitation.status = "accepted";
      invitation.acceptedAt = new Date();

      await invitation.save({ session });

      school.admin = createdUser._id;
      await school.save({ session });
    });

    return {
      message: "School Admin account created successfully.",
      user: {
        _id: createdUser._id,
        name: createdUser.name,
        username: createdUser.username,
        email: createdUser.email,
        role: createdUser.role,
        schoolId: createdUser.schoolId,
      },
    };
  } finally {
    await session.endSession();
  }
};

module.exports = {
  sendInvitation,
  getAllInvitations,
  resendInvitation,
  cancelInvitation,
  verifyInvitation,
  acceptInvitation,
};
