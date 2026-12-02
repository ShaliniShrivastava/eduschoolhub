
const MainWebsiteContent = require("../models/mainWebsite/MainWebsiteContent");
const ContactMessage = require("../models/mainWebsite/ContactMessage");
const DemoRequest = require("../models/mainWebsite/DemoRequest");

// ======================================================
// COMMON PAGE SERVICES
// ======================================================

// Get published page content
const getPublishedPage = async (page) => {
    return await MainWebsiteContent.findOne({ page })
        .select("publishedContent publishedAt");
};

// Get page content for Super Admin
const getPageForAdmin = async (page) => {
    return await MainWebsiteContent.findOne({ page });
};

// Save page content as draft
const savePageDraft = async (page, content, userId) => {
    return await MainWebsiteContent.findOneAndUpdate(
        { page },
        {
            $set: {
                draftContent: content,
                updatedBy: userId
            },
            $setOnInsert: {
                page
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );
};

// Publish page draft
const publishPage = async (page, userId) => {
    const pageContent = await MainWebsiteContent.findOne({ page });

    if (!pageContent || !pageContent.draftContent) {
        return null;
    }

    pageContent.publishedContent = pageContent.draftContent;
    pageContent.publishedAt = new Date();
    pageContent.updatedBy = userId;

    await pageContent.save();

    return pageContent;
};


// ======================================================
// HOME PAGE SERVICES
// ======================================================

const getPublishedHomePage = () => getPublishedPage("home");

const getHomePageForAdmin = () => getPageForAdmin("home");

const saveHomePageDraft = (content, userId) =>
    savePageDraft("home", content, userId);

const publishHomePage = (userId) =>
    publishPage("home", userId);


// ======================================================
// ABOUT PAGE SERVICES
// ======================================================

const getPublishedAboutPage = () => getPublishedPage("about");

const getAboutPageForAdmin = () => getPageForAdmin("about");

const saveAboutPageDraft = (content, userId) =>
    savePageDraft("about", content, userId);

const publishAboutPage = (userId) =>
    publishPage("about", userId);


// ======================================================
// FEATURES PAGE SERVICES
// ======================================================

const getPublishedFeaturesPage = () => getPublishedPage("features");

const getFeaturesPageForAdmin = () => getPageForAdmin("features");

const saveFeaturesPageDraft = (content, userId) =>
    savePageDraft("features", content, userId);

const publishFeaturesPage = (userId) =>
    publishPage("features", userId);


// ======================================================
// MODULES PAGE SERVICES
// ======================================================

const getPublishedModulesPage = () => getPublishedPage("modules");

const getModulesPageForAdmin = () => getPageForAdmin("modules");

const saveModulesPageDraft = (content, userId) =>
    savePageDraft("modules", content, userId);

const publishModulesPage = (userId) =>
    publishPage("modules", userId);


// ======================================================
// PRICING PAGE SERVICES
// ======================================================

const getPublishedPricingPage = () => getPublishedPage("pricing");

const getPricingPageForAdmin = () => getPageForAdmin("pricing");

const savePricingPageDraft = (content, userId) =>
    savePageDraft("pricing", content, userId);

const publishPricingPage = (userId) =>
    publishPage("pricing", userId);


// ======================================================
// CONTACT PAGE SERVICES
// ======================================================

// Create contact enquiry
const createContactEnquiry = async (data, userId) => {
    return await ContactMessage.create({
        ...data,
        userId
    });
};

// Get all contact enquiries
const getAllContactEnquiries = async () => {
    return await ContactMessage.find()
        .sort({ createdAt: -1 });
};

// Get user's contact enquiries
const getUserContactEnquiries = async (userId) => {
    return await ContactMessage.find({ userId })
        .sort({ createdAt: -1 });
};

// Get contact enquiry by ID
const getContactEnquiryById = async (id) => {
    return await ContactMessage.findById(id);
};

// Mark contact enquiry as seen
const markContactEnquiryAsSeen = async (enquiry) => {
    enquiry.status = "seen";
    enquiry.seenAt = new Date();

    return await enquiry.save();
};

// Delete contact enquiry
const deleteContactEnquiry = async (id) => {
    return await ContactMessage.findByIdAndDelete(id);
};

// Mark contact enquiry as replied
const markContactEnquiryAsReplied = async (enquiry) => {
    enquiry.status = "replied";
    enquiry.repliedAt = new Date();

    return await enquiry.save();
};


// ======================================================
// DEMO REQUEST SERVICES
// ======================================================

// Create demo request
const createDemoRequest = async (data, userId) => {
    return await DemoRequest.create({
        ...data,
        userId,
        status: "pending"
    });
};

// Get all demo requests
const getAllDemoRequests = async () => {
    return await DemoRequest.find()
        .sort({ createdAt: -1 })
        .lean();
};

// Get user's demo requests
const getUserDemoRequests = async (userId) => {
    return await DemoRequest.find({ userId })
        .sort({ createdAt: -1 })
        .lean();
};

// Get demo request by ID
const getDemoRequestById = async (id) => {
    return await DemoRequest.findById(id);
};

// Mark demo request as seen
const markDemoRequestAsSeen = async (demoRequest) => {
    if (demoRequest.status === "pending") {
        demoRequest.status = "seen";
        demoRequest.seenAt = new Date();

        await demoRequest.save();
    }

    return demoRequest;
};

// Delete demo request
const deleteDemoRequest = async (id) => {
    return await DemoRequest.findByIdAndDelete(id);
};

// Mark demo request as contacted
const markDemoRequestAsContacted = async (id) => {
    const result = await DemoRequest.updateOne(
        {
            _id: id,
            status: { $ne: "contacted" }
        },
        {
            $set: {
                status: "contacted",
                contactedAt: new Date()
            }
        },
        {
            runValidators: true
        }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return await DemoRequest.findById(id).lean();
};


// ======================================================
// EXPORT ALL MAIN WEBSITE SERVICES
// ======================================================

module.exports = {
    // Common page services
    getPublishedPage,
    getPageForAdmin,
    savePageDraft,
    publishPage,

    // Home
    getPublishedHomePage,
    getHomePageForAdmin,
    saveHomePageDraft,
    publishHomePage,

    // About
    getPublishedAboutPage,
    getAboutPageForAdmin,
    saveAboutPageDraft,
    publishAboutPage,

    // Features
    getPublishedFeaturesPage,
    getFeaturesPageForAdmin,
    saveFeaturesPageDraft,
    publishFeaturesPage,

    // Modules
    getPublishedModulesPage,
    getModulesPageForAdmin,
    saveModulesPageDraft,
    publishModulesPage,

    // Pricing
    getPublishedPricingPage,
    getPricingPageForAdmin,
    savePricingPageDraft,
    publishPricingPage,

    // Contact
    createContactEnquiry,
    getAllContactEnquiries,
    getUserContactEnquiries,
    getContactEnquiryById,
    markContactEnquiryAsSeen,
    deleteContactEnquiry,
    markContactEnquiryAsReplied,

    // Demo
    createDemoRequest,
    getAllDemoRequests,
    getUserDemoRequests,
    getDemoRequestById,
    markDemoRequestAsSeen,
    deleteDemoRequest,
    markDemoRequestAsContacted
};
