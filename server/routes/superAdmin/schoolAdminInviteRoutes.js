
const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  sendSchoolAdminInvite,
  getSchoolAdminInvites,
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

// Get school invites
router.get(
  "/schools/:schoolId/invites",
  getSchoolAdminInvites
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
