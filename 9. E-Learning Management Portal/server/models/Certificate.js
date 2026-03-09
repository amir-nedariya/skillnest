// models/Certificate.js
import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema({
  certificateId: String,
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
  },
  pdfUrl: String,
  issuedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Certificate", certificateSchema);
