import { createAuthClient } from "better-auth/react" // make sure to import from better-auth/react
import { stripeClient } from "@better-auth/stripe/client"
import { adminClient } from "better-auth/client/plugins"
import { ac, ADMIN, CREATOR, USER } from "@/lib/permissions"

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
