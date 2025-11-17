import mongoose from "mongoose"

export interface Ban {
  dateBan: Date
  raison: string
  until: Date | null
}

export interface Bans extends mongoose.Document {
  _id: mongoose.Types.ObjectId
  bans: Ban[]
}

const banSchema = new mongoose.Schema<Bans>({
  _id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  bans: [
    {
      dateBan: { type: Date, required: true },
      raison: { type: String, required: true },
      until: { type: Date, required: true },
    },
  ],
})

// In dev with hot reload, Mongoose may attempt to re-register the same model name
// which causes OverwriteModelError. Use an existing compiled model if present.
const BansModel =
  (mongoose.models && (mongoose.models.Bans as mongoose.Model<Bans>)) ||
  mongoose.model<Bans>("Bans", banSchema)

export default BansModel
