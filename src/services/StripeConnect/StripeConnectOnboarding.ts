"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { headers } from "next/headers"
import Stripe from "stripe"
import { getStripeConnectAccount } from "./StripeConnectAccount"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
})

export async function createStripeConnectOnboardingLink() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message:
            "Vous devez être connecté pour accéder à cette fonctionnalité",
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const existingAccount = await getStripeConnectAccount()

    let accountId: string = ""

    if (existingAccount.success && existingAccount.account?.id) {
      accountId = existingAccount.account.id
    } else {
      const account = await stripe.accounts.create({
        type: "express",
        country: "FR",
        email: session.user.email,
        metadata: {
          userId: session.user.id,
        },
        business_type: "individual",
        capabilities: {
          transfers: {
            requested: true,
          },
          card_payments: {
            requested: true,
          },
        },
      })
      accountId = account.id
    }

    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/setting/payments?refresh=true`,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/setting/payments?success=true`,
      type: "account_onboarding",
      collect: "eventually_due",
    })

    return {
      success: true,
      url: accountLink.url,
      accountId,
    }
  } catch (error) {
    console.error("Erreur lors de la création du lien d'onboarding:", error)

    return {
      error: {
        message: "Erreur lors de la création du lien d'onboarding",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}
