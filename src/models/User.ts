import mongoose from "mongoose"

export interface Users extends mongoose.Document {
  _id: mongoose.Types.ObjectId
  email: string
  name: string
  profileImage: string
  bio: string
  bannerImage: string
  emailVerified: boolean
  stripeCustomerId?: string
  stripeAccountId: string
  subscriptionPlans: {
    fan: {
      enabled: boolean
      price: number
      title: string
      description: string
      features: string[]
    }
    supporter: {
      enabled: boolean
      price: number
      title: string
      description: string
      features: string[]
    }
    vip: {
      enabled: boolean
      price: number
      title: string
      description: string
      features: string[]
    }
  }
  subscribers: mongoose.Types.ObjectId[]
  subscriptions: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
  //admin section
  role: string
  banned?: boolean
  banReason?: string
  banExpires?: Date
}

const SubscriptionPlanSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      min: 1,
      max: 100,
    },
    title: {
      type: String,
      maxlength: 50,
    },
    description: {
      type: String,
      maxlength: 200,
    },
    features: [
      {
        type: String,
        maxlength: 100,
      },
    ],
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
  profileImage: {
    type: String,
    default: "",
  },
  bio: {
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
  subscriptionPlans: {
    fan: {
      type: SubscriptionPlanSchema,
      default: {
        enabled: false,
        price: 5,
        title: "Fan",
        description: "Soutenez mon contenu",
        features: ["Contenu exclusif", "Badge Fan"],
      },
    },
    supporter: {
      type: SubscriptionPlanSchema,
      default: {
        enabled: false,
        price: 15,
        title: "Supporter",
        description: "Accès privilégié",
        features: ["Contenu exclusif", "Messages privés", "Badge Supporter"],
      },
    },
    vip: {
      type: SubscriptionPlanSchema,
      default: {
        enabled: false,
        price: 30,
        title: "VIP",
        description: "Expérience premium",
        features: [
          "Contenu exclusif",
          "Messages privés",
          "Streams privés",
          "Badge VIP",
        ],
      },
    },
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
UserSchema.pre("save", function (next) {
  this.updatedAt = new Date()
  next()
})

const User = mongoose.models.User || mongoose.model<Users>("User", UserSchema)

export default User
