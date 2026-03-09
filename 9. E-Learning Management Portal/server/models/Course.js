import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    price: Number,
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      enum: ["draft", "approved", "rejected"],
      default: "draft",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Course", courseSchema);
