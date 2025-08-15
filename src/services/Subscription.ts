"use server"

import { auth } from "@/lib/auth"
import { authClient } from "@/lib/auth-client"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { getSubscriptionApiHelper } from "@/lib/getSubscriptionApiHelper"
import Subscription from "@/models/Subscription"
import { headers } from "next/headers"

export const upgradeSubscription = async (
  plan: string,
  annual: boolean,
  referenceId: string,
  subscriptionId: string,
  metadata: Record<string, string>,
  successUrl: string,
  cancelUrl: string,
  returnUrl: string,
  disableRedirect: boolean,
  headers: Headers,
) =>
  await auth.api.upgradeSubscription({
    body: {
      plan, // required
      annual,
      referenceId,
      subscriptionId,
      metadata,
      seats: 1,
      successUrl, // required
      cancelUrl, // required
      returnUrl,
      disableRedirect, // required
    },
    headers: headers,
  })

export async function getActiveSubscription(referenceId: string) {
  const { data: subscriptions } = await authClient.subscription.list({
    query: {
      referenceId,
    },
  })

  return (
    subscriptions?.filter(
      (sub) => sub.status === "active" || sub.status === "trialing",
    ) || []
  )
}

export async function createSubscription(subscriptionData: {
  plan: string
  referenceId: string
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  status?:
    | "active"
    | "canceled"
    | "trialing"
    | "past_due"
    | "incomplete"
    | "unpaid"
  periodStart?: Date
  periodEnd?: Date
  cancelAtPeriodEnd?: boolean
  seats?: number
  trialStart?: Date
  trialEnd?: Date
}) {
  try {
    await dbConnect()

    await errorHandling(
      "conflict.subscription",
      async () =>
        await await Subscription.findOne({
          referenceId: subscriptionData.referenceId,
          status: { $in: ["active", "trialing"] },
        }),
      HTTP_STATUS.CONFLICT,
    )

    // Créer le nouvel abonnement avec errorHandling
    const savedSubscription = await errorHandling(
      "internal.create",
      async () => {
        const newSubscription = new Subscription({
          plan: subscriptionData.plan,
          referenceId: subscriptionData.referenceId,
          stripeCustomerId: subscriptionData.stripeCustomerId,
          stripeSubscriptionId: subscriptionData.stripeSubscriptionId,
          status: subscriptionData.status || "active",
          periodStart: subscriptionData.periodStart,
          periodEnd: subscriptionData.periodEnd,
          cancelAtPeriodEnd: subscriptionData.cancelAtPeriodEnd || false,
          seats: subscriptionData.seats || 1,
          trialStart: subscriptionData.trialStart,
          trialEnd: subscriptionData.trialEnd,
        })
        return await newSubscription.save()
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      subscription: savedSubscription,
      message: "Abonnement créé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la création de l'abonnement:", error)

    return returnError(error)
  }
}

export async function cancelSubscription(subscriptionId: string) {
  try {
    await dbConnect()

    const subscription = await getSubscriptionApiHelper(subscriptionId)

    subscription.status = "canceled"
    subscription.cancelAtPeriodEnd = true
    const savedSubscription = await errorHandling(
      "internal.update",
      async () => await subscription.save(),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      subscription: savedSubscription,
      message: "Abonnement annulé avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}

export async function getSubscriptionsByUser(referenceId: string) {
  try {
    const subscriptions = await errorHandling(
      "internal.create",
      async () =>
        await auth.api.listActiveSubscriptions({
          query: {
            referenceId,
          },
          headers: await headers(),
        }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      subscriptions: subscriptions || [],
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des abonnements:", error)
    return returnError(error)
  }
}

export async function getSubscriptionsByPlan(planName: string) {
  try {
    await dbConnect()

    const subscriptions = await errorHandling(
      "internal.create",
      async () =>
        await Subscription.find({
          plan: planName,
        }).sort({ createdAt: -1 }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      subscriptions,
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des abonnements:", error)
    return returnError(error)
  }
}

export async function updateSubscription(
  subscriptionId: string,
  updateData: Partial<{
    status: string
    seats: number
    metadata: Record<string, string>
  }>,
) {
  try {
    await dbConnect()

    await getSubscriptionApiHelper(subscriptionId)

    const updatedSubscription = await errorHandling(
      "internal.update",
      async () =>
        await Subscription.findByIdAndUpdate(
          subscriptionId,
          {
            ...updateData,
            updatedAt: new Date(),
          },
          { new: true },
        ),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      subscription: updatedSubscription,
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error)
    return returnError(error)
  }
}

export async function deleteSubscription(subscriptionId: string) {
  try {
    await dbConnect()
    await getSubscriptionApiHelper(subscriptionId)
    await errorHandling(
      "internal.create",
      async () => await Subscription.findByIdAndDelete(subscriptionId),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      message: "Plan supprimé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la suppression:", error)
    return returnError(error)
  }
}

// Fonctions wrapper pour être utilisées depuis les composants client
export async function getUserActiveSubscriptions() {
  try {
    const userId = await getUserIdFromSession()

    return await getActiveSubscription(userId)
  } catch (error) {
    console.error("Erreur:", error)
    return { error: "Erreur lors de la récupération" }
  }
}

export async function createUserSubscription(plan: string) {
  try {
    const userId = await getUserIdFromSession()

    // Générer un timestamp unique pour éviter les conflits
    const uniqueRef = `${userId}_${Date.now()}`

    return await errorHandling(
      "internal.create",
      async () =>
        await createSubscription({
          plan,
          referenceId: uniqueRef,
          status: "active",
        }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
  } catch (error) {
    console.error("Erreur:", error)

    return returnError(error)
  }
}

export async function cancelUserSubscription(subscriptionId: string) {
  try {
    return await errorHandling(
      "internal.delete",
      async () => await cancelSubscription(subscriptionId),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
  } catch (error) {
    console.error("Erreur:", error)
    return returnError(error)
  }
}
