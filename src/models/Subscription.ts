import mongoose from "mongoose"

export interface Subscriptions extends mongoose.Document {
  subscriber: mongoose.Types.ObjectId
  creator: mongoose.Types.ObjectId
  stripeSubscriptionId: string
  status: "active" | "canceled" | "past_due"
  currentPeriodEnd: Date
  createdAt: Date
  updatedAt: Date
}

const subscriptionSchema = new mongoose.Schema({
  subscriber: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  stripeSubscriptionId: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "canceled", "past_due"],
    default: "active",
  },
  currentPeriodEnd: {
    type: Date,
    required: true,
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

subscriptionSchema.index({ subscriber: 1, creator: 1 }, { unique: true })

export const Subscription =
  mongoose.models.Subscription ||
  mongoose.model("Subscription", subscriptionSchema)
