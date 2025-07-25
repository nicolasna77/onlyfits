import mongoose, { Schema, Document, Types } from "mongoose"

export interface Plans extends Document {
  _id: Types.ObjectId
  name: string
  priceId: string
  lookupKey: string
  annualDiscountPriceId?: string
  annualDiscountLookupKey?: string
  limits: Record<string, number>
  group: string
  freeTrial: {
    enabled: boolean
    days: number
  }
  isActive: boolean
  metadata?: Record<string, string>
  createdAt: Date
  updatedAt: Date
}

const planSchema = new Schema<Plans>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    priceId: {
      type: String,
      required: true,
      unique: true,
    },
    lookupKey: {
      type: String,
      required: true,
      unique: true,
    },
    annualDiscountPriceId: {
      type: String,
    },
    annualDiscountLookupKey: {
      type: String,
    },
    limits: {
      type: Schema.Types.Mixed,
      default: {},
    },
    group: {
      type: String,
      required: true,
      default: "default",
    },
    freeTrial: {
      enabled: {
        type: Boolean,
        default: false,
      },
      days: {
        type: Number,
        min: 0,
        max: 30,
        default: 7,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
)

// Index pour optimiser les requêtes
planSchema.index({ group: 1, isActive: 1 })
planSchema.index({ isActive: 1 })

const Plan = mongoose.models.Plan || mongoose.model<Plans>("Plan", planSchema)

export default Plan
