
const mongoose = require("mongoose");

const schoolCreationSessionSchema = new mongoose.Schema(
  {
    superAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    basicInfo: { type: mongoose.Schema.Types.Mixed, default: null },
    contactInfo: { type: mongoose.Schema.Types.Mixed, default: null },
    planInfo: { type: mongoose.Schema.Types.Mixed, default: null },
    domainInfo: { type: mongoose.Schema.Types.Mixed, default: null },

    expireAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true }
);

// Automatically remove incomplete sessions after 24 hours.
schoolCreationSessionSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model(
  "SchoolCreationSession",
  schoolCreationSessionSchema
);
