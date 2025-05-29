import mongoose from "mongoose"

const contentSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: String,
  type: {
    type: String,
    enum: ["video", "image", "pdf"],
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  thumbnail: String,
  isPublic: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

export const Content =
  mongoose.models.Content || mongoose.model("Content", contentSchema)
