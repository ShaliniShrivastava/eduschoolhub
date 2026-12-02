
const SchoolWebsiteContent = require("../models/SchoolWebsiteContent");
const School = require("../models/superAdmin/School");

const allowedPages = [
  "home",
  "about",
  "academics",
  "facilities",
  "admissions",
  "gallery",
  "news-events",
  "achievements",
  "contact",
];

const checkSchool = async (schoolId) => {
  const school = await School.findById(schoolId).select("_id");

  if (!school) {
    throw new Error("School not found.");
  }
};

const validatePage = (page) => {
  if (!allowedPages.includes(page)) {
    throw new Error("Invalid website page.");
  }
};

// Get all website pages
const getAllPages = async (schoolId) => {
  await checkSchool(schoolId);

  return await SchoolWebsiteContent.find({ schoolId })
    .sort({ page: 1 })
    .lean();
};

// Get individual page
const getPage = async (schoolId, page) => {
  validatePage(page);
  await checkSchool(schoolId);

  return await SchoolWebsiteContent.findOne({
    schoolId,
    page,
  }).lean();
};

// Create or update page
const savePage = async (schoolId, page, content) => {
  validatePage(page);
  await checkSchool(schoolId);

  return await SchoolWebsiteContent.findOneAndUpdate(
    { schoolId, page },
    {
      $set: { content },
      $setOnInsert: { schoolId, page },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  ).lean();
};

// Enable or disable page
const updatePageStatus = async (schoolId, page, isEnabled) => {
  validatePage(page);
  await checkSchool(schoolId);

  return await SchoolWebsiteContent.findOneAndUpdate(
    { schoolId, page },
    {
      $set: { isEnabled },
      $setOnInsert: {
        schoolId,
        page,
        content: {},
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  ).lean();
};

// Publish or unpublish page
const updatePublishStatus = async (schoolId, page, isPublished) => {
  validatePage(page);
  await checkSchool(schoolId);

  return await SchoolWebsiteContent.findOneAndUpdate(
    { schoolId, page },
    {
      $set: { isPublished },
      $setOnInsert: {
        schoolId,
        page,
        content: {},
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  ).lean();
};

// Get public page
const getPublicPage = async (schoolId, page) => {
  validatePage(page);

  const websitePage = await SchoolWebsiteContent.findOne({
    schoolId,
    page,
    isEnabled: true,
    isPublished: true,
  }).lean();

  if (!websitePage) {
    throw new Error("Published page not found.");
  }

  return websitePage;
};

module.exports = {
  getAllPages,
  getPage,
  savePage,
  updatePageStatus,
  updatePublishStatus,
  getPublicPage,
};
