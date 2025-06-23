import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import dbConnect from "./dbConnect"
import { nextCookies } from "better-auth/next-js"
import { admin } from "better-auth/plugins"

const client = await dbConnect()
if (!client.connection.db) {
  throw new Error("Database connection not established")
}

export const auth = betterAuth({
  database: mongodbAdapter(client.connection.db),
  account: {
    modelName: "accounts",
    accountLinking: {
      enabled: true,
    },
  },

  user: {
    modelName: "users",
  },
  session: {
    modelName: "sessions",
  },
  verification: {
    modelName: "verifications",
  },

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
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: "user",
            },
          }
        },
      },
    },
  },
  plugins: [admin({ adminRoles: ["ADMIN"] }), nextCookies()],
})
