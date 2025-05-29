import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import dbConnect from "./dbConnect"

const client = await dbConnect()
if (!client.connection.db) {
  throw new Error("Database connection not established")
}

export const auth = betterAuth({
  database: mongodbAdapter(client.connection.db),

  emailAndPassword: {
    enabled: true,
    async sendResetPassword(data, request) {
      console.log(data, request)
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
})
