
const inviteService = require("../../services/superAdmin/schoolAdminInviteService");

// Handle controller errors
const handleError = (res, error) => {
  const clientErrors = [
    "Invalid school ID.",
    "Invalid invitation ID.",
    "School not found or inactive.",
    "This school already has an assigned Admin.",
    "An account with this email already exists.",
    "A pending invitation already exists for this email.",
    "Invitation not found.",
    "This invitation cannot be resent.",
    "Invitation not found or cannot be cancelled.",
    "Invalid or expired invitation.",
    "This username is already taken.",
  ];

  const statusCode = clientErrors.includes(error.message) ? 400 : 500;

  return res.status(statusCode).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
};

// Send invitation
const sendSchoolAdminInvite = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { adminName, email, phone } = req.body;

    const result = await inviteService.sendInvitation({
      schoolId,
      adminName,
      email,
      phone,
    });

    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get invitations for a school
const getSchoolAdminInvites = async (req, res) => {
  try {
    const { schoolId } = req.params;

    const invites = await inviteService.getSchoolInvitations(schoolId);

    return res.status(200).json({
      success: true,
      count: invites.length,
      invitations: invites,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Resend invitation
const resendSchoolAdminInvite = async (req, res) => {
  try {
    const { invitationId } = req.params;

    const result = await inviteService.resendInvitation(invitationId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Cancel invitation
const cancelSchoolAdminInvite = async (req, res) => {
  try {
    const { invitationId } = req.params;

    const result = await inviteService.cancelInvitation(invitationId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  sendSchoolAdminInvite,
  getSchoolAdminInvites,
  resendSchoolAdminInvite,
  cancelSchoolAdminInvite,
};
