const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    platformName: { type: String, default: "E-Learning Portal" },
    platformEmail: { type: String, default: "admin@elearning.com" },
    platformUrl: { type: String, default: "https://elearning.com" },
    supportEmail: { type: String, default: "support@elearning.com" },

    notifications: {
      emailNotifications: { type: Boolean, default: true },
      courseUpdates: { type: Boolean, default: true },
      studentEnrollments: { type: Boolean, default: true },
      newMessages: { type: Boolean, default: false },
      weeklyReports: { type: Boolean, default: true },
    },

    security: {
      twoFactorAuth: { type: Boolean, default: false },
      sessionTimeout: { type: Number, default: 30 },
      passwordExpiry: { type: Number, default: 90 },
      loginAttempts: { type: Number, default: 5 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);