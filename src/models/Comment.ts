import mongoose from "mongoose"

export interface Comments extends mongoose.Document {
  text: string
  createdAt: Date
  author: mongoose.Types.ObjectId
  post: mongoose.Types.ObjectId
  likes: mongoose.Types.ObjectId[]
  updatedAt: Date
}

const CommentSchema = new mongoose.Schema<Comments>({
  text: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.Comment ||
  mongoose.model<Comments>("Comment", CommentSchema)
