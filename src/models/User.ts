import mongoose from "mongoose"

export interface Users extends mongoose.Document {
  first_name: string
  last_name: string
  phone_number: string
}

const UserSchema = new mongoose.Schema<Users>({
  first_name: {
    type: String,
    required: [true, "Please provide a name."],
    maxlength: [60, "Name cannot be more than 60 characters"],
  },
  last_name: {
    type: String,
    required: [true, "Please provide a name."],
    maxlength: [60, "Name cannot be more than 60 characters"],
  },
  phone_number: {
    type: String,
    required: [true, "Please provide a phone number."],
    maxlength: [14, "Name cannot be more than 14 characters"],
  },
})

export default mongoose.models.User || mongoose.model<Users>("User", UserSchema)
