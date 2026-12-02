
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getAllWebsitePages,
  getWebsitePage,
  saveWebsitePage,
  changeWebsitePageStatus,
  changeWebsitePublishStatus,
  getPublicWebsitePage,
} = require("../controllers/schoolWebsiteController");

const {
  validateSchoolWebsitePage,
} = require("../validators/schoolWebsiteValidator");

// Public website routes
router.get("/public/:schoolId/:page", getPublicWebsitePage);

// School Admin routes
router.get(
  "/admin",
  authMiddleware,
  roleMiddleware("schoolAdmin"),
  getAllWebsitePages
);

router.get(
  "/admin/:page",
  authMiddleware,
  roleMiddleware("schoolAdmin"),
  getWebsitePage
);

router.put(
  "/admin",
  authMiddleware,
  roleMiddleware("schoolAdmin"),
  validateSchoolWebsitePage,
  saveWebsitePage
);

router.patch(
  "/admin/status",
  authMiddleware,
  roleMiddleware("schoolAdmin"),
  changeWebsitePageStatus
);

router.patch(
  "/admin/publish",
  authMiddleware,
  roleMiddleware("schoolAdmin"),
  changeWebsitePublishStatus
);

module.exports = router;
