import { ResetPasswordEmail } from "@/emails/reset-password"
import { EmailVerification } from "@/emails/email-verification"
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
  apiVersion: "2025-07-30.basil",
})

export const auth = betterAuth({
  database: mongodbAdapter(client.connection.db),

  advanced: {
    database: {
      generateId: false,
    },
  },

  account: {
    modelName: "accounts",
    accountLinking: { enabled: true },
  },
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
      },
      profession: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
      image: {
        type: "string",
        required: false,
      },
    },
  },
  session: {
    modelName: "sessions",
  },
  verification: {
    modelName: "verifications",
  },

  trustedOrigins: ["http://localhost:3000", "https://onlyfits.vercel.app"],

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url, token }, request) => {
      try {
        await resend.emails.send({
          from: process.env.FROM_EMAIL || "onboarding@resend.dev",
          to: user.email,
          subject: "Vérifiez votre adresse email",
          react: EmailVerification({
            userFirstname: user.name,
            verificationLink: url,
          }),
        })
      } catch (error) {
        throw error
      }
    },
  },

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url, token }) => {
      if (!process.env.RESEND_API_KEY) {
        throw new Error("RESEND_API_KEY non configurée")
      }

      try {
        await resend.emails.send({
          from: process.env.FROM_EMAIL || "onboarding@resend.dev",
          to: user.email,
          subject: "Réinitialiser votre mot de passe",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1>Réinitialisation de votre mot de passe</h1>
              <p>Bonjour ${user.name || "utilisateur"},</p>
              <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
              <a href="${url}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                Réinitialiser mon mot de passe
              </a>
              <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
            </div>
          `,
        })
      } catch (error) {
        throw error
      }
    },
  },

  plugins: [
    adminPlugin({
      defaultRole: "USER",
      adminRoles: "ADMIN",
      ac,
      roles: { ADMIN, USER, CREATOR },
    }),

    stripe({
      stripeClient,
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      createCustomerOnSignUp: true,

      subscription: {
        enabled: true,
        authorizeReference: async ({ user, referenceId }) =>
          user.id === referenceId,
        plans: async () => {
          try {
            const plans = await client.connection.db
              ?.collection("plans")
              .find({ isActive: true })
              .toArray()

            return (plans ?? []).map((plan) => ({
              name: plan.name,
              priceId: plan.priceId,
              lookupKey: plan.lookupKey,
              limits: plan.limits || {},
              metadata: plan.metadata,
              ...(plan.freeTrial?.days >= 1 && { freeTrial: plan.freeTrial }),
            }))
          } catch (error) {
            console.error("❌ Erreur lors du chargement des plans:", error)

            return []
          }
        },
      },
    }),

    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
