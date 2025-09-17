import mongoose from "mongoose"

export interface Users extends mongoose.Document {
  _id: mongoose.Types.ObjectId
  email: string
  name: string
  image: string
  bio: string
  profession?: string
  bannerImage: string
  emailVerified: boolean
  stripeCustomerId?: string
  stripeAccountId: string
  subscriptionPlan: {
    enabled: boolean
    price: number
    title: string
    description: string
  } | null
  subscribers: mongoose.Types.ObjectId[]
  subscriptions: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
  //Admin section
  role: "USER" | "ADMIN"
  banned?: boolean
  banReason?: string
  banExpires?: Date
  numberOfBans?: number
}

const SingleSubscriptionPlanSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      min: 1,
      max: 100,
      required: true,
    },
    title: {
      type: String,
      maxlength: 50,
      required: true,
    },
    description: {
      type: String,
      maxlength: 200,
      required: true,
    },
  },
  { _id: false },
)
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
    enum: ["USER", "ADMIN"],
    default: "USER",
  },
  image: {
    type: String,
    default: "",
  },
  bio: {
    type: String,
    default: "",
    maxlength: 180,
  },
  profession: {
    type: String,
    default: "",
  },
  bannerImage: {
    type: String,
    default: "",
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  stripeCustomerId: {
    type: String,
    sparse: true,
  },
  stripeAccountId: {
    type: String,
    default: "",
  },
  subscriptionPlan: {
    type: SingleSubscriptionPlanSchema,
    default: null,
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
  banned: {
    type: Boolean,
    default: false,
  },
  banReason: {
    type: String,
  },
  banExpires: {
    type: Date,
  },
  numberOfBans: {
    type: Number,
    default: 0,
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

// Middleware pour mettre à jour automatiquement updatedAt
UserSchema.pre("save", function updateTimestamp(next) {
  this.updatedAt = new Date()
  next()
})

const User = mongoose.models.User || mongoose.model<Users>("User", UserSchema)

export default User
