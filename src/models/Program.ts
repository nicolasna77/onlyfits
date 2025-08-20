import mongoose, { Schema } from "mongoose"

export interface Programs extends mongoose.Document {
  type: string
  title: string
  description?: string
  workout_muscles: {
    muscle_group: string
    exercises: {
      name: string
      sets: number
      reps: number
      rest_time: number
    }[]
  }[]
  duration: number
  difficulty: "easy" | "medium" | "hard"
  equipment_needed: {
    name: string
    quantity: number
  }[]
}

const exerciseSchema = new Schema({
  name: { type: String, required: true },
  sets: { type: Number, required: true },
  reps: { type: Number, required: true },
  rest_time: { type: Number, required: true }, // In seconds
})

const workoutMuscleSchema = new Schema({
  muscle_group: { type: String, required: true },
  exercises: [exerciseSchema],
})

const equipmentSchema = new Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
})

const programSchema = new Schema({
  type: { type: String, default: "program" },
  title: { type: String, required: true },
  description: String,
  workout_muscles: [workoutMuscleSchema],
  duration: { type: Number, required: true }, // In minutes
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    required: true,
  },
  equipment_needed: [equipmentSchema],
})

export default mongoose.model("Program", programSchema)
