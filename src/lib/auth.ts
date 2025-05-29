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
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
})
