const mongoose = require("mongoose");

const videoProgressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    progress: { type: Number, default: 0 }, // 0-100
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

videoProgressSchema.index({ student: 1, video: 1 }, { unique: true });

module.exports = mongoose.model("VideoProgress", videoProgressSchema);