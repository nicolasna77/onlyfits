"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { headers } from "next/headers"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
})

export async function getStripeConnectAccount(accountId?: string) {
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

    let userAccount;
    
    if (accountId) {
      // Si on a un accountId, on le récupère directement
      try {
        userAccount = await stripe.accounts.retrieve(accountId)
      } catch (error) {
        console.error("Erreur lors de la récupération du compte par ID:", error)
        return {
          error: {
            message: "Compte non trouvé",
            code: HTTP_STATUS.NOT_FOUND,
          },
        }
      }
    } else {
      // Sinon on cherche par userId dans les métadonnées
      const accounts = await stripe.accounts.list({
        limit: 100,
      })
      userAccount = accounts.data.find(
        (account) => account.metadata?.userId === session.user.id,
      )
    }

    if (!userAccount) {
      return {
        success: true,
        account: null,
      }
    }

    return {
      success: true,
      account: {
        id: userAccount.id,
        details_submitted: userAccount.details_submitted,
        charges_enabled: userAccount.charges_enabled,
        payouts_enabled: userAccount.payouts_enabled,
        default_currency: userAccount.default_currency,
        country: userAccount.country,
        email: userAccount.email,
        metadata: userAccount.metadata,
      },
    }
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du compte Stripe Connect:",
      error,
    )

    return {
      error: {
        message: "Erreur lors de la récupération du compte",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function isCreatorPaymentsEnabled() {
  try {
    const accountData = await getStripeConnectAccount()

    if (!accountData.success || !accountData.account) {
      return {
        success: true,
        enabled: false,
        needsOnboarding: true,
        account: null,
      }
    }

    const enabled =
      accountData.account.details_submitted &&
      accountData.account.charges_enabled &&
      accountData.account.payouts_enabled

    return {
      success: true,
      enabled,
      needsOnboarding: false,
      accountId: accountData.account.id,
      account: accountData.account,
    }
  } catch (error) {
    console.error("Erreur lors de la vérification des paiements:", error)

    return {
      error: {
        message: "Erreur lors de la vérification des paiements",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}
