"use server"

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import type { Auth } from "better-auth"

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3002"

type SubscriptionWithMetadata = {
  limits?: Record<string, number>
  priceId?: string
  id: string
  plan: string
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  status: string
  seats?: number
  metadata?: Record<string, unknown>
  referenceId?: string
  cancelAtPeriodEnd?: boolean
  periodStart?: Date
  periodEnd?: Date
  createdAt?: Date
}

async function getAuthSession() {
  return await errorHandling(
    "unauthorized.session",
    async () => {
      const session = await auth.api.getSession({
        headers: await headers(),
      })

      if (!session?.user?.id) {
        return null
      }

      return session
    },
    HTTP_STATUS.UNAUTHORIZED,
  )
}

export const upgradeSubscription = async (params: {
  plan: string
  annual?: boolean
  referenceId?: string
  subscriptionId?: string
  metadata?: Record<string, unknown>
  seats?: number
  successUrl: string
  cancelUrl: string
  returnUrl?: string
  disableRedirect?: boolean
}) => {
  try {
    const authApi = auth.api as any

    return await authApi.upgradeSubscription({
      body: params,
      headers: await headers(),
    })
  } catch (error) {
    console.error("❌ Erreur upgradeSubscription:", error)

    throw error
  }
}

export async function getActiveSubscriptions(referenceId?: string) {
  try {
    const authApi = auth.api as any
    const subscriptions = await authApi.listActiveSubscriptions({
      query: { referenceId },
      headers: await headers(),
    })

    return (
      subscriptions?.filter(
        (sub: SubscriptionWithMetadata) =>
          sub.status === "active" || sub.status === "trialing",
      ) || []
    )
  } catch (error) {
    console.error("❌ Erreur getActiveSubscriptions:", error)

    return []
  }
}

export async function cancelSubscription(params: {
  referenceId?: string
  subscriptionId?: string
  returnUrl: string
}) {
  try {
    const authApi = auth.api as any

    return await authApi.cancelSubscription({
      body: params,
      headers: await headers(),
    })
  } catch (error) {
    console.error("❌ Erreur cancelSubscription:", error)

    throw error
  }
}

export async function restoreSubscription(params: { subscriptionId?: string }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user?.id) {
      return {
        error: {
          message: "Vous devez être connecté pour réactiver l'abonnement",
        },
      }
    }

    const authApi = auth.api as any
    const result = await authApi.restoreSubscription({
      body: {
        referenceId: session.user.id,
        subscriptionId: params.subscriptionId,
      },
      headers: await headers(),
    })

    if (result.error) {
      return {
        error: {
          message:
            typeof result.error === "string"
              ? result.error
              : "Erreur lors de la réactivation",
        },
      }
    }

    return { success: true, message: "Abonnement réactivé avec succès" }
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return {
        error: {
          message: "Vous devez être connecté pour réactiver l'abonnement",
        },
      }
    }

    if (error.message?.includes("not scheduled for cancellation")) {
      return {
        error: { message: "L'abonnement n'est pas programmé pour annulation" },
      }
    }

    return {
      error: {
        message:
          error.message || "Une erreur est survenue lors de la réactivation",
      },
    }
  }
}

export async function createBillingPortal(params: {
  referenceId?: string
  returnUrl?: string
}) {
  try {
    const authApi = auth.api as any

    return await authApi.createBillingPortal({
      body: params,
      headers: await headers(),
    })
  } catch (error) {
    console.error("❌ Erreur createBillingPortal:", error)

    throw error
  }
}

async function findUserSubscriptionForCreator(
  subscriptions: SubscriptionWithMetadata[],
  userId: string,
  creatorId: string,
) {
  await dbConnect()
  const Plan = await errorHandling(
    "internal.read",
    async () => (await import("@/models/Plan")).default,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  for (const sub of subscriptions) {
    if (
      sub.referenceId === userId &&
      (sub.status === "active" || sub.status === "trialing")
    ) {
      const plan = errorHandling(
        "internal.read",
        async () =>
          Plan.findOne({
            name: sub.plan,
            "metadata.creatorId": creatorId,
            isActive: true,
          }),
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      )

      if (await plan) {
        return {
          id: sub.id,
          plan: sub.plan,
          status: sub.status,
          cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        }
      }
    }
  }

  return null
}

export async function isUserSubscribedToCreator(creatorId: string) {
  try {
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return { success: true, isSubscribed: false, subscription: null }
    }

    const subscriptions = await getActiveSubscriptions()

    if (!subscriptions || subscriptions.length === 0) {
      return { success: true, isSubscribed: false, subscription: null }
    }

    const userSubscription = await findUserSubscriptionForCreator(
      subscriptions,
      session.user.id,
      creatorId,
    )

    if (userSubscription) {
      return {
        success: true,
        isSubscribed: true,
        subscription: userSubscription,
      }
    }

    return { success: true, isSubscribed: false, subscription: null }
  } catch (error) {
    return returnError(error)
  }
}

async function validateSubscriptionEligibility(
  userId: string,
  creatorId: string,
) {
  const subscriptionCheck = await isUserSubscribedToCreator(creatorId)

  if (subscriptionCheck.success && subscriptionCheck.isSubscribed) {
    return { error: { message: "Vous êtes déjà abonné à ce créateur" } }
  }

  const existingSubscriptions = await getActiveSubscriptions()
  const userActiveSubscription = existingSubscriptions?.find(
    (sub: SubscriptionWithMetadata) =>
      sub.referenceId === userId &&
      (sub.status === "active" || sub.status === "trialing") &&
      !sub.cancelAtPeriodEnd,
  )

  if (userActiveSubscription) {
    return {
      error: {
        message:
          "Vous avez déjà un abonnement actif. Veuillez l'annuler avant de souscrire à un nouveau plan.",
      },
    }
  }

  return { valid: true }
}

async function createSubscription(
  userId: string,
  creatorId: string,
  planName: string,
) {
  const subscriptionData = {
    plan: planName,
    metadata: { userId, creatorId, planName },
    successUrl: `${APP_URL}/user/${creatorId}?success=true`,
    cancelUrl: `${APP_URL}/user/${creatorId}/?cancel=true`,
    disableRedirect: false,
  }

  try {
    const result = await upgradeSubscription(subscriptionData)

    if (result.error) {
      return {
        error: {
          message: result.error || "Erreur lors de la création de l'abonnement",
        },
      }
    }

    return { success: true, redirectUrl: result.url }
  } catch (error: any) {
    if (error.code === "resource_missing" && error.param === "customer") {
      return {
        error: { message: "Erreur de customer Stripe. Veuillez réessayer." },
      }
    }

    throw error
  }
}

export async function subscribeToCreator(creatorId: string, planName: string) {
  try {
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return {
        error: { message: "Vous devez être connecté pour vous abonner" },
      }
    }

    const validation = await validateSubscriptionEligibility(
      session.user.id,
      creatorId,
    )

    if ("error" in validation) {
      return validation
    }

    return await createSubscription(session.user.id, creatorId, planName)
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return {
        error: { message: "Vous devez être connecté pour vous abonner" },
      }
    }

    return {
      error: { message: "Une erreur est survenue lors de l'abonnement" },
    }
  }
}

export async function unsubscribeFromCreator(
  subscriptionId: string,
  returnUrl?: string,
) {
  try {
    if (!subscriptionId) {
      return { error: { message: "ID d'abonnement manquant" } }
    }

    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user?.id) {
      return {
        error: { message: "Vous devez être connecté pour vous désabonner" },
      }
    }

    const authApi = auth.api as any
    const result = await authApi.cancelSubscription({
      body: {
        referenceId: session.user.id,
        subscriptionId,
        returnUrl: returnUrl || `${APP_URL}/`,
      },
      headers: await headers(),
    })

    if (result.error) {
      return {
        error: { message: result.error || "Erreur lors de l'annulation" },
      }
    }

    if (result.url && result.redirect) {
      return { url: result.url, redirect: result.redirect }
    }

    return { success: true, message: "Abonnement annulé avec succès" }
  } catch (error: any) {
    if (
      error.message === "UNAUTHORIZED" ||
      error.message?.includes("unauthorized")
    ) {
      return {
        error: { message: "Vous devez être connecté pour vous désabonner" },
      }
    }

    return {
      error: { message: "Une erreur est survenue lors de l'annulation" },
    }
  }
}

async function buildSubscriptionData(
  sub: SubscriptionWithMetadata,
  Plan: any,
  User: any,
) {
  const plan = await errorHandling(
    "internal.read",
    async () => Plan.findOne({ name: sub.plan }),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  let creator = null

  if (plan?.metadata?.creatorId) {
    creator = await errorHandling(
      "internal.read",
      async () => User.findById(plan.metadata.creatorId).select("name image"),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
  }

  return {
    id: sub.id,
    planName: sub.plan,
    status: sub.status,
    periodStart: sub.periodStart,
    periodEnd: sub.periodEnd,
    stripeSubscriptionId: sub.stripeSubscriptionId,
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    seats: sub.seats,
    createdAt: sub.createdAt,
    plan: plan
      ? {
          id: plan._id.toString(),
          name: plan.name,
          price: plan.metadata?.price,
          description: plan.metadata?.description,
          creatorId: plan.metadata?.creatorId,
          priceId: plan.priceId,
        }
      : {
          name: sub.plan,
          price: "Prix non disponible",
          description: "Plan non trouvé",
        },
    creator: creator
      ? {
          id: creator._id.toString(),
          name: creator.name,
          image: creator.image,
        }
      : null,
  }
}

async function processUserSubscriptions(
  subscriptions: SubscriptionWithMetadata[],
  userId: string,
) {
  await dbConnect()
  const [Plan, User] = await Promise.all([
    errorHandling(
      "internal.read",
      async () => (await import("@/models/Plan")).default,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ),
    errorHandling(
      "internal.read",
      async () => (await import("@/models/User")).default,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ),
  ])
  const userSubscriptions = []

  for (const sub of subscriptions) {
    if (sub.referenceId === userId) {
      const subscriptionData = await buildSubscriptionData(sub, Plan, User)

      userSubscriptions.push(subscriptionData)
    }
  }

  return userSubscriptions.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime(),
  )
}

export async function getAllUserSubscriptions() {
  try {
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return { success: true, subscriptions: [] }
    }

    const authApi = auth.api as any
    const activeSubscriptions = await errorHandling(
      "internal.read",
      async () => authApi.listActiveSubscriptions({ headers: await headers() }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
    const subscriptions = activeSubscriptions || []

    if (!subscriptions || subscriptions.length === 0) {
      return { success: true, subscriptions: [] }
    }

    const processedSubscriptions = await processUserSubscriptions(
      subscriptions,
      session.user.id,
    )

    return { success: true, subscriptions: processedSubscriptions }
  } catch (error) {
    return returnError(error)
  }
}
