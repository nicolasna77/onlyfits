import mongoose from "mongoose"

export interface FollowDocument extends mongoose.Document {
  _id: mongoose.Types.ObjectId
  follower: mongoose.Types.ObjectId // Celui qui suit
  following: mongoose.Types.ObjectId // Celui qui est suivi
  createdAt: Date
  updatedAt: Date
}

const FollowSchema = new mongoose.Schema<FollowDocument>({
  follower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  following: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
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

// Index composé pour empêcher les doublons et optimiser les requêtes
FollowSchema.index({ follower: 1, following: 1 }, { unique: true })

// Index pour les requêtes de followers
FollowSchema.index({ following: 1 })

// Index pour les requêtes de following
FollowSchema.index({ follower: 1 })

// Middleware pour mettre à jour automatiquement updatedAt
FollowSchema.pre("save", function updateTimestamp(next) {
  this.updatedAt = new Date()
  next()
})

// Empêcher qu'un utilisateur se suive lui-même
FollowSchema.pre("save", function preventSelfFollow(next) {
  if (this.follower.equals(this.following)) {
    const error = new Error("Un utilisateur ne peut pas se suivre lui-même")

    return next(error)
  }

  next()
})

const Follow =
  mongoose.models.Follow ||
  mongoose.model<FollowDocument>("Follow", FollowSchema)

export default Follow
