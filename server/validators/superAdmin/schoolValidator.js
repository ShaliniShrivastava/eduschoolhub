
const mongoose = require("mongoose");
const Plan = require("../../models/superAdmin/Plan");

const isValidString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isValidEmail = (value) =>
  typeof value === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isValidIndianMobile = (value) =>
  typeof value === "string" && /^[6-9]\d{9}$/.test(value.trim());

// Validate Basic Information
const validateBasicInfo = (data = {}) => {
  const errors = [];

  if (!isValidString(data.name))
    errors.push("School name is required.");

  if (!isValidString(data.schoolCode))
    errors.push("School code is required.");

  if (!isValidString(data.board))
    errors.push("Board is required.");

  if (!isValidString(data.medium))
    errors.push("Medium is required.");

  if (!Array.isArray(data.classes) || data.classes.length === 0) {
    errors.push("At least one class is required.");
  }

  if (!isValidString(data.academicSession))
    errors.push("Academic session is required.");

  if (
    data.establishedYear !== undefined &&
    data.establishedYear !== null &&
    data.establishedYear !== ""
  ) {
    const year = Number(data.establishedYear);

    if (
      !Number.isInteger(year) ||
      year < 1800 ||
      year > new Date().getFullYear()
    ) {
      errors.push("Established year is invalid.");
    }
  }

  return errors;
};

// Validate Contact Information
const validateContactInfo = (data = {}) => {
  const errors = [];

  if (!isValidString(data.phone)) {
    errors.push("Contact number is required.");
  } else if (!isValidIndianMobile(data.phone)) {
    errors.push(
      "Contact number must be a valid 10-digit Indian mobile number."
    );
  }

  if (!isValidEmail(data.email))
    errors.push("Official email format is invalid.");

  if (!isValidString(data.contactPersonName))
    errors.push("Contact person name is required.");

  if (!isValidString(data.address))
    errors.push("Address is required.");

  if (!isValidString(data.city))
    errors.push("City is required.");

  if (!isValidString(data.state))
    errors.push("State is required.");

  if (!isValidString(data.postalCode)) {
    errors.push("PIN code is required.");
  } else if (!/^\d{6}$/.test(data.postalCode.trim())) {
    errors.push("PIN code must contain exactly 6 digits.");
  }

  if (!isValidString(data.country))
    errors.push("Country is required.");

  if (
    data.alternatePhone !== undefined &&
    data.alternatePhone !== null &&
    data.alternatePhone !== "" &&
    !isValidIndianMobile(data.alternatePhone)
  ) {
    errors.push(
      "Alternate number must be a valid 10-digit Indian mobile number."
    );
  }

  return errors;
};

// Validate Plan Information
const validatePlanInfo = async (data = {}) => {
  const errors = [];

  if (!data.planId) {
    errors.push("Plan selection is required.");
    return errors;
  }

  if (!mongoose.Types.ObjectId.isValid(data.planId)) {
    errors.push("Invalid plan ID.");
    return errors;
  }

  const plan = await Plan.findOne({
    _id: data.planId,
    isActive: true,
  });

  if (!plan) {
    errors.push("Selected plan is not available.");
    return errors;
  }

  if (!isValidString(data.billingCycle)) {
    errors.push("Billing cycle is required.");
  } else {
    const billingOption = plan.billingOptions.find(
      (option) => option.billingCycle === data.billingCycle.trim()
    );

    if (!billingOption) {
      errors.push("Selected billing cycle is not available for this plan.");
    }
  }

  if (!isValidString(data.subscriptionType))
    errors.push("Subscription type is required.");

  if (![12, 24].includes(Number(data.renewalDuration))) {
    errors.push("Renewal duration must be 12 or 24 months.");
  }

  return errors;
};

// Validate School Domain (Admin details removed)
const validateDomainAndAdmin = (data = {}) => {
  const errors = [];

  if (!isValidString(data.subdomain)) {
    errors.push("School subdomain is required.");
  } else if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      data.subdomain.trim().toLowerCase()
    )
  ) {
    errors.push("Subdomain format is invalid.");
  }

  if (
    data.customDomain !== undefined &&
    data.customDomain !== null &&
    data.customDomain !== ""
  ) {
    if (
      typeof data.customDomain !== "string" ||
      !/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/.test(
        data.customDomain.trim()
      )
    ) {
      errors.push("Custom domain format is invalid.");
    }
  }

  return errors;
};

// Validate Final Review
const validateFinalReview = (data = {}) => {
  const errors = [];

  if (data.confirmDetails !== true) {
    errors.push("Please confirm the school details before submission.");
  }

  return errors;
};

// Validate Individual School Creation Steps
const validateSchoolStep = async (step, data = {}) => {
  switch (step) {
    case "basic":
      return validateBasicInfo(data);

    case "contact":
      return validateContactInfo(data);

    case "plan":
      return await validatePlanInfo(data);

    case "domain":
      return validateDomainAndAdmin(data);

    case "review":
      return validateFinalReview(data);

    default:
      return ["Invalid school creation step."];
  }
};

module.exports = {
  validateBasicInfo,
  validateContactInfo,
  validatePlanInfo,
  validateDomainAndAdmin,
  validateFinalReview,
  validateSchoolStep,
};
