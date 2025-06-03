import mongoose, { Schema } from "mongoose"

export interface Contents extends mongoose.Document {
  creator: mongoose.Types.ObjectId
  title: string
  description?: string
  type: "text" | "video" | "image" | "pdf"
  url: string
  thumbnail?: string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
  program_id?: mongoose.Types.ObjectId
}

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
    enum: ["text", "video", "image", "pdf"],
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

  program_id: { type: Schema.Types.ObjectId, ref: "Program" },
})

export const Content =
  mongoose.models.Content || mongoose.model("Content", contentSchema)
