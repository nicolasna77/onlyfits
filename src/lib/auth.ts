import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import dbConnect from "./dbConnect"
import { nextCookies } from "better-auth/next-js"
import { admin } from "better-auth/plugins"
import { resend } from "./resend"
import { ResetPasswordEmail } from "@/emails/reset-password"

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
    admin({
      adminRoles: ["ADMIN"],
    }),
    nextCookies(),
  ],
})
export type Session = typeof auth.$Infer.Session
