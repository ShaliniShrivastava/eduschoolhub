
const express = require("express");
const router = express.Router();

const {
  verifySchoolAdminInvite,
  acceptSchoolAdminInvite,
} = require("../controllers/publicSchoolAdminInviteController");

const {
  validateAcceptInvitation,
  validateRequest,
} = require("../validators/superAdmin/schoolAdminInviteValidator");

// Verify invite token
router.get(
  "/verify/:token",
  verifySchoolAdminInvite
);

// Accept invite and create School Admin account
router.post(
  "/accept/:token",
  validateAcceptInvitation,
  validateRequest,
  acceptSchoolAdminInvite
);

module.exports = router;
