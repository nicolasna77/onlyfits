import mongoose from "mongoose"

export interface Users extends mongoose.Document {
  email: string
  name: string
  role: string
  profileImage: string
  bio: string
  bannerImage: string
  emailVerified: boolean
  stripeCustomerId: string
  stripeAccountId: string
  subscriptionPrice: number
  subscribers: mongoose.Types.ObjectId[]
  subscriptions: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new mongoose.Schema<Users>({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  profileImage: String,
  bio: String,
  bannerImage: String,
  emailVerified: {
    type: Boolean,
    default: false,
  },
  stripeCustomerId: String,
  stripeAccountId: String,
  subscriptionPrice: {
    type: Number,
    min: 5,
    max: 15,
  },
  subscribers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  subscriptions: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.User || mongoose.model<Users>("User", UserSchema)
