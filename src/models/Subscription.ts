import mongoose, { Schema, Document, Types } from "mongoose"

export interface Subscriptions extends Document {
  _id: Types.ObjectId
  plan: string
  referenceId: string
  subscriber?: Types.ObjectId
  creator?: Types.ObjectId
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  status:
    | "active"
    | "canceled"
    | "trialing"
    | "past_due"
    | "incomplete"
    | "unpaid"
  periodStart?: Date
  periodEnd?: Date
  cancelAtPeriodEnd?: boolean
  seats?: number
  trialStart?: Date
  trialEnd?: Date
  createdAt: Date
  updatedAt: Date
}

const subscriptionSchema = new Schema<Subscriptions>(
  {
    plan: {
      type: String,
      required: true,
    },
    referenceId: {
      type: String,
      required: true,
      index: true,
    },
    subscriber: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", 
      default: null,
    },
    stripeCustomerId: {
      type: String,
    },
    stripeSubscriptionId: {
      type: String,
    },
    status: {
      type: String,
      enum: [
        "active",
        "canceled",
        "trialing",
        "past_due",
        "incomplete",
        "unpaid",
      ],
      required: true,
      default: "active",
    },
    periodStart: {
      type: Date,
    },
    periodEnd: {
      type: Date,
    },
    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },
    seats: {
      type: Number,
      min: 1,
    },
    trialStart: {
      type: Date,
    },
    trialEnd: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
)

// Index pour optimiser les requêtes
subscriptionSchema.index({ referenceId: 1, status: 1 })
subscriptionSchema.index({ stripeSubscriptionId: 1 })
// Index unique pour éviter les doublons subscriber-creator
subscriptionSchema.index({ subscriber: 1, creator: 1 }, { unique: true, sparse: true })

const Subscription =
  mongoose.models.Subscription ||
  mongoose.model<Subscriptions>("Subscription", subscriptionSchema)

export default Subscription
