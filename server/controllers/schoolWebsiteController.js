
const mongoose = require("mongoose");

const {
  getAllPages,
  getPage,
  savePage,
  updatePageStatus,
  updatePublishStatus,
  getPublicPage,
} = require("../services/schoolWebsiteService");

// Get all website pages
const getAllWebsitePages = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;

    if (!schoolId || !mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const pages = await getAllPages(schoolId);

    return res.status(200).json({
      success: true,
      data: pages,
    });
  } catch (error) {
    console.error("Get Website Pages Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get individual website page
const getWebsitePage = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const { page } = req.params;

    if (!schoolId || !mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const websitePage = await getPage(schoolId, page);

    return res.status(200).json({
      success: true,
      data: websitePage,
    });
  } catch (error) {
    console.error("Get Website Page Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create or update website page
const saveWebsitePage = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const { page, content } = req.body;

    if (!schoolId || !mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const errors = require("express-validator").validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: errors.array(),
      });
    }

    const websitePage = await savePage(schoolId, page, content);

    return res.status(200).json({
      success: true,
      message: "Website page saved successfully.",
      data: websitePage,
    });
  } catch (error) {
    console.error("Save Website Page Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Enable or disable page
const changeWebsitePageStatus = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const { page, isEnabled } = req.body;

    if (!schoolId || !mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    if (typeof isEnabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isEnabled must be true or false.",
      });
    }

    const websitePage = await updatePageStatus(
      schoolId,
      page,
      isEnabled
    );

    return res.status(200).json({
      success: true,
      message: `Page ${isEnabled ? "enabled" : "disabled"} successfully.`,
      data: websitePage,
    });
  } catch (error) {
    console.error("Update Website Page Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Publish or unpublish page
const changeWebsitePublishStatus = async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const { page, isPublished } = req.body;

    if (!schoolId || !mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false.",
      });
    }

    const websitePage = await updatePublishStatus(
      schoolId,
      page,
      isPublished
    );

    return res.status(200).json({
      success: true,
      message: `${isPublished ? "Page published" : "Page unpublished"} successfully.`,
      data: websitePage,
    });
  } catch (error) {
    console.error("Update Website Publish Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get public website page
const getPublicWebsitePage = async (req, res) => {
  try {
    const { schoolId, page } = req.params;

    if (!mongoose.Types.ObjectId.isValid(schoolId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid school ID.",
      });
    }

    const websitePage = await getPublicPage(schoolId, page);

    return res.status(200).json({
      success: true,
      data: websitePage,
    });
  } catch (error) {
    console.error("Get Public Website Page Error:", error);

    const statusCode =
      error.message === "Published page not found." ? 404 :
      error.message === "Invalid website page." ? 400 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAllWebsitePages,
  getWebsitePage,
  saveWebsitePage,
  changeWebsitePageStatus,
  changeWebsitePublishStatus,
  getPublicWebsitePage,
};
