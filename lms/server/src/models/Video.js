const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    duration: { type: String, required: true },
    url: { type: String, required: true },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Video", videoSchema);