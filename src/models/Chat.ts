import mongoose, { Document, Schema, Types } from "mongoose"

export interface ChatMessage {
  sender: Types.ObjectId
  message: string
  timestamp: Date
}

export interface Chats extends Document {
  conversation_id: Types.ObjectId
  time: Date
  members: Types.ObjectId[]
  messages: ChatMessage[]
  totalMessages: number
  bucketNumber: number
}

const ChatMessageSchema = new Schema<ChatMessage>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
)

const ChatSchema = new Schema<Chats>(
  {
    conversation_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Conversation",
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    messages: [ChatMessageSchema],
    totalMessages: {
      type: Number,
      default: 0,
    },
    bucketNumber: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

export default mongoose.model<Chats>("Chat", ChatSchema)
