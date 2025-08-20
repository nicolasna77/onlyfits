import { ResetPasswordEmail } from "@/emails/reset-password"
import { ac, ADMIN, CREATOR, USER } from "@/lib/permissions"
import { stripe } from "@better-auth/stripe"
import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { admin as adminPlugin } from "better-auth/plugins"
import Stripe from "stripe"
import dbConnect from "./dbConnect"
import { resend } from "./resend"

const client = await dbConnect()

if (!client.connection.db) {
  throw new Error("Database connection not established")
}

const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-06-30.basil",
})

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
  trustedOrigins: ["http://localhost:3000", "https://onlyfits.vercel.app"],

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      await resend.emails.send({
        from: "noreply@onlyfits.com",
        to: user.email,
        headers: {
          "X-Mailgun-Variables": JSON.stringify({
            url: url,
          }),
        },
        subject: "Réinitialiser votre mot de passe",
        react: ResetPasswordEmail({
          userFirstname: user.name,
          resetPasswordLink: url,
        }),
      })
    },
  },

  plugins: [
    adminPlugin({
      defaultRole: "USER",
      adminRoles: "ADMIN",
      ac,
      roles: {
        ADMIN,
        USER,
        CREATOR,
      },
    }),

    stripe({
      stripeClient,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      createCustomerOnSignUp: true,
      subscription: {
        enabled: true,
        plans: async () => {
          const plans = await client.connection.db
            ?.collection("plans")
            .find({ isActive: true })
            .toArray()

          if (!plans) {
            return []
          }

          return plans.map((plan) => ({
            name: plan.name,
            priceId: plan.priceId,
            lookupKey: plan.lookupKey,
            limits: plan.limits || {},
            freeTrial: plan.freeTrial,
            metadata: plan.metadata,
          }))
        },
      },
    }),

    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
