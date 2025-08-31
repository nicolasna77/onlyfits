import mongoose, { Schema } from "mongoose"

const banSchema = new Schema({
  dateBan: { type: Date, required: true },
  raison: { type: String, required: true },
  jusqua: { type: Date, required: true },
})
const bansSchema = new Schema({
  bans: {
    type: Map,
    of: [banSchema],
  },
})

export default mongoose.model("Bans", bansSchema)
