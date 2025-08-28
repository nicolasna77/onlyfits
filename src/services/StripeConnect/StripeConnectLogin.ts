"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { headers } from "next/headers"
import Stripe from "stripe"
import { getStripeConnectAccount } from "./StripeConnectAccount"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
})

export async function createStripeConnectLoginLink(accountId?: string) {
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

    let stripeAccountId;

    if (accountId) {
      stripeAccountId = accountId;
    } else {
      const accountData = await getStripeConnectAccount()

      if (!accountData.success || !accountData.account) {
        return {
          error: {
            message: "Aucun compte Stripe Connect trouvé",
            code: HTTP_STATUS.NOT_FOUND,
          },
        }
      }
      stripeAccountId = accountData.account.id;
    }

    const loginLink = await stripe.accounts.createLoginLink(stripeAccountId)

    return {
      success: true,
      url: loginLink.url,
    }
  } catch (error) {
    console.error("Erreur lors de la création du lien de connexion:", error)

    return {
      error: {
        message: "Erreur lors de la création du lien de connexion",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}