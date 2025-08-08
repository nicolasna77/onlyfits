import { createAuthClient } from "better-auth/react" // make sure to import from better-auth/react
import { stripeClient } from "@better-auth/stripe/client"

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [
    
    stripeClient({
      subscription: true,
    }),
  ],
})
