
const inviteService = require("../services/superAdmin/schoolAdminInviteService");

// Verify invitation token
const verifySchoolAdminInvite = async (req, res) => {
  try {
    const { token } = req.params;

    const invite = await inviteService.verifyInvitation(token);

    return res.status(200).json({
      success: true,
      message: "Invitation verified successfully.",
      invitation: invite,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to verify invitation.",
    });
  }
};

// Accept invitation and create School Admin account
const acceptSchoolAdminInvite = async (req, res) => {
  try {
    const { token } = req.params;
    const { username, password } = req.body;

    const result = await inviteService.acceptInvitation({
      token,
      username,
      password,
    });

    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    const clientErrors = [
      "Invalid invitation token.",
      "Invalid or expired invitation.",
      "School not found or inactive.",
      "This school already has an assigned Admin.",
      "An account with this email already exists.",
      "This username is already taken.",
    ];

    const statusCode = clientErrors.includes(error.message) ? 400 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to accept invitation.",
    });
  }
};

module.exports = {
  verifySchoolAdminInvite,
  acceptSchoolAdminInvite,
};
