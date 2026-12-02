
const mongoose = require("mongoose");

const schoolWebsiteContentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
      index: true,
    },

    page: {
      type: String,
      required: true,
      enum: [
        "home",
        "about",
        "academics",
        "facilities",
        "admissions",
        "gallery",
        "news-events",
        "achievements",
        "contact",
      ],
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    isEnabled: {
      type: Boolean,
      default: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

schoolWebsiteContentSchema.index(
  { schoolId: 1, page: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "SchoolWebsiteContent",
  schoolWebsiteContentSchema
);
