const mongoose = require("mongoose");

const allowedBillingCycles = ["Monthly", "Yearly"];

const allowedRenewalDurations = [12, 24];

const allowedStatuses = [
  "Trial",
  "Active",
  "Expired",
  "Cancelled",
  "Suspended",
];

const allowedRenewalStatuses = [
  "Upcoming",
  "Due",
  "Renewed",
  "Overdue",
  "Not Applicable",
];

const allowedPaymentStatuses = [
  "Paid",
  "Pending",
  "Failed",
  "Refunded",
  "Unpaid",
];

const allowedPaymentMethods = ["Razorpay", "Bank Transfer", "Offline"];

const allowedSubscriptionTypes = ["Paid", "Trial"];

// Main Subscription Validator
const validateSubscription = (data = {}, isUpdate = false) => {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      isValid: false,
      errors: ["Invalid subscription data."],
    };
  }

  const requiredFields = [
    "schoolId",
    "planId",
    "subscriptionType",
    "billingCycle",
    "renewalDuration",
    "amount",
    "startDate",
    "endDate",
  ];

  // Required fields
  if (!isUpdate) {
    requiredFields.forEach((field) => {
      if (
        data[field] === undefined ||
        data[field] === null ||
        data[field] === ""
      ) {
        errors.push(`${field} is required.`);
      }
    });
  }

  // MongoDB ObjectId validation
  ["schoolId", "planId"].forEach((field) => {
    if (
      data[field] !== undefined &&
      !mongoose.Types.ObjectId.isValid(data[field])
    ) {
      errors.push(`Invalid ${field}.`);
    }
  });

  // Subscription Type
  if (
    data.subscriptionType !== undefined &&
    !allowedSubscriptionTypes.includes(data.subscriptionType)
  ) {
    errors.push(
      `Subscription type must be ${allowedSubscriptionTypes.join(" or ")}.`,
    );
  }

  // Billing Cycle
  if (
    data.billingCycle !== undefined &&
    !allowedBillingCycles.includes(data.billingCycle)
  ) {
    errors.push("Invalid billing cycle.");
  }

  // Renewal Duration
  if (
    data.renewalDuration !== undefined &&
    !allowedRenewalDurations.includes(Number(data.renewalDuration))
  ) {
    errors.push("Renewal duration must be 12 or 24 months.");
  }

  // Amount
  if (
    data.amount !== undefined &&
    (!Number.isFinite(Number(data.amount)) || Number(data.amount) < 0)
  ) {
    errors.push("Amount must be a valid non-negative number.");
  }

  // Discount
  if (
    data.discount !== undefined &&
    (!Number.isFinite(Number(data.discount)) || Number(data.discount) < 0)
  ) {
    errors.push("Discount must be a valid non-negative number.");
  }

  // Tax Amount
  if (
    data.taxAmount !== undefined &&
    (!Number.isFinite(Number(data.taxAmount)) || Number(data.taxAmount) < 0)
  ) {
    errors.push("Tax amount must be a valid non-negative number.");
  }

  // Total Amount
  if (
    data.totalAmount !== undefined &&
    (!Number.isFinite(Number(data.totalAmount)) || Number(data.totalAmount) < 0)
  ) {
    errors.push("Total amount must be a valid non-negative number.");
  }

  // Date Validation
  const startDate = data.startDate ? new Date(data.startDate) : null;

  const endDate = data.endDate ? new Date(data.endDate) : null;

  if (startDate && Number.isNaN(startDate.getTime())) {
    errors.push("Invalid subscription start date.");
  }

  if (endDate && Number.isNaN(endDate.getTime())) {
    errors.push("Invalid subscription expiry date.");
  }

  if (
    startDate &&
    endDate &&
    !Number.isNaN(startDate.getTime()) &&
    !Number.isNaN(endDate.getTime()) &&
    endDate <= startDate
  ) {
    errors.push("Expiry date must be after start date.");
  }

  // Subscription Status
  if (data.status !== undefined && !allowedStatuses.includes(data.status)) {
    errors.push("Invalid subscription status.");
  }

  // Renewal Status
  if (
    data.renewalStatus !== undefined &&
    !allowedRenewalStatuses.includes(data.renewalStatus)
  ) {
    errors.push("Invalid renewal status.");
  }

  // Payment Status
  if (
    data.paymentStatus !== undefined &&
    !allowedPaymentStatuses.includes(data.paymentStatus)
  ) {
    errors.push("Invalid payment status.");
  }

  // Payment Method
  if (
    data.paymentMethod !== undefined &&
    data.paymentMethod !== null &&
    !allowedPaymentMethods.includes(data.paymentMethod)
  ) {
    errors.push("Invalid payment method.");
  }

  // Currency
  if (
    data.currency !== undefined &&
    (typeof data.currency !== "string" || data.currency.trim().length !== 3)
  ) {
    errors.push("Currency must be a valid 3-letter code.");
  }

  // Notes
  if (
    data.notes !== undefined &&
    (typeof data.notes !== "string" || data.notes.length > 500)
  ) {
    errors.push("Notes cannot exceed 500 characters.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  validateSubscription,
};
