import { ac, ADMIN, CREATOR, USER } from "@/lib/permissions"
import { stripeClient } from "@better-auth/stripe/client"
import { adminClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [
    stripeClient({
      subscription: true,
    }),
    adminClient({
      ac,
      roles: {
        ADMIN,
        USER,
        CREATOR,
      },
    }),
  ],
})
