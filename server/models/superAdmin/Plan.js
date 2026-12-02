const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    // Plan Information
    name: {
      type: String,
      required: true,
      enum: ["Basic", "Professional", "Premium"],
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Configurable Billing Options
    billingOptions: [
      {
        billingCycle: {
          type: String,
          enum: ["Monthly", "Yearly"],
          required: true,
          trim: true,
        },

        price: {
          type: Number,
          required: true,
          min: 0,
        },

        currency: {
          type: String,
          default: "INR",
          uppercase: true,
          trim: true,
        },
      },
    ],

    // Plan Features and Modules
    features: [
      {
        name: {
          type: String,
          required: true,
          enum: [
            "Students",
            "Teachers",
            "Attendance",
            "Homework",
            "Exams",
            "Reports",
            "Fees",
            "Transport",
            "Library",
            "Custom Domain",
            "Analytics",
          ],
        },

        enabled: {
          type: Boolean,
          default: false,
        },

        limits: {
          type: mongoose.Schema.Types.Mixed,
          default: null,
        },
      },
    ],

    // Plan Availability
    isActive: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.models.Plan || mongoose.model("Plan", planSchema);
