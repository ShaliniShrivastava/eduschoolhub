
const mongoose = require("mongoose");

const schoolSchema = new mongoose.Schema(
  {
    // Step 1: Basic Information
    name: {
      type: String,
      required: true,
      trim: true,
    },

    schoolCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    board: {
      type: String,
      required: true,
      trim: true,
    },

    medium: {
      type: String,
      required: true,
      trim: true,
    },

    schoolType: {
      type: String,
      trim: true,
      default: "",
    },

    establishedYear: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear(),
    },

    classes: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one class is required",
      },
    },

    academicSession: {
      type: String,
      required: true,
      trim: true,
    },

    logo: {
      type: String,
      default: "",
    },

    // Step 2: Contact & Address
    phone: {
      type: String,
      required: true,
      trim: true,
    },

    alternatePhone: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    contactPersonName: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    postalCode: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      required: true,
      trim: true,
      default: "India",
    },

    // Step 4: Domain Information
    subdomain: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },

    customDomain: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    schoolPanelUrl: {
      type: String,
      trim: true,
      default: "",
    },

    websiteStatus: {
      type: String,
      enum: ["Not Created", "Draft", "Pending Approval", "Live", "Suspended"],
      default: "Not Created",
    },

    // School Admin Reference
    // Assigned only after invitation acceptance
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // School Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.School || mongoose.model("School", schoolSchema);
