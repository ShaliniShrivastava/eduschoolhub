
const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  sendSchoolAdminInvite,
  getAllSchoolAdminInvites,
  resendSchoolAdminInvite,
  cancelSchoolAdminInvite,
} = require("../../controllers/superAdmin/schoolAdminInviteController");

const {
  validateSendInvitation,
  validateRequest,
} = require("../../validators/superAdmin/schoolAdminInviteValidator");

// Only Super Admin can manage school admin invites
router.use(authMiddleware, roleMiddleware("superAdmin"));

// Send invite
router.post(
  "/schools/:schoolId/invites",
  validateSendInvitation,
  validateRequest,
  sendSchoolAdminInvite
);

// Get all invitations across all schools
router.get(
  "/invites",
  getAllSchoolAdminInvites
);

// Resend invite
router.post(
  "/invites/:invitationId/resend",
  resendSchoolAdminInvite
);

// Cancel invite
router.patch(
  "/invites/:invitationId/cancel",
  cancelSchoolAdminInvite
);

module.exports = router;
