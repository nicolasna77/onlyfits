import mongoose, { Document, Schema, Types } from "mongoose"

export interface ChatRoom extends Document {
  _id: string
  participants: Types.ObjectId[]
  createdAt: Date
  lastMessageAt: Date
}

const ChatRoomSchema = new Schema<ChatRoom>(
  {
    _id: {
      type: String,
      required: true,
    },
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastMessageAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { _id: false, timestamps: false },
)

const ChatRoomModel =
  mongoose.models.ChatRoom ||
  mongoose.model<ChatRoom>("ChatRoom", ChatRoomSchema)

export default ChatRoomModel
