"use server"

import { auth } from "@/lib/auth"
import { authClient } from "@/lib/auth-client"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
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

    // Vérifier si un abonnement actif existe déjà pour ce référence ID
    const existingSubscription = await Subscription.findOne({
      referenceId: subscriptionData.referenceId,
      status: { $in: ["active", "trialing"] },
    })

    if (existingSubscription) {
      return {
        error: {
          message: ["Un abonnement actif existe déjà pour cet utilisateur"],
          code: HTTP_STATUS.CONFLICT,
        },
      }
    }

    // Créer le nouvel abonnement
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

    const savedSubscription = await newSubscription.save()

    return {
      success: true,
      subscription: savedSubscription,
      message: "Abonnement créé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la création de l'abonnement:", error)

    if (error instanceof Error) {
      return {
        error: {
          message: [error.message],
          code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        },
      }
    }

    return {
      error: {
        message: ["Erreur interne du serveur"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function cancelSubscription(subscriptionId: string) {
  try {
    await dbConnect()

    const subscription = await Subscription.findById(subscriptionId)

    if (!subscription) {
      return {
        error: {
          message: ["Abonnement introuvable"],
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
    }

    subscription.status = "canceled"
    subscription.cancelAtPeriodEnd = true
    await subscription.save()

    return {
      success: true,
      subscription,
      message: "Abonnement annulé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de l'annulation:", error)
    return {
      error: {
        message: ["Erreur lors de l'annulation"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function getSubscriptionsByUser(referenceId: string) {
  try {
    const subscriptions = await auth.api.listActiveSubscriptions({
      query: {
        referenceId,
      },
      headers: await headers(),
    })

    return {
      success: true,
      subscriptions: subscriptions || [],
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des abonnements:", error)
    return {
      error: {
        message: ["Erreur lors de la récupération"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function getSubscriptionsByPlan(planName: string) {
  try {
    await dbConnect()

    const subscriptions = await Subscription.find({
      plan: planName,
    }).sort({ createdAt: -1 })

    return {
      success: true,
      subscriptions,
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des abonnements:", error)
    return {
      error: {
        message: ["Erreur lors de la récupération"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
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

    const subscription = await Subscription.findById(subscriptionId)

    if (!subscription) {
      return {
        error: {
          message: ["Plan introuvable"],
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
    }

    const updatedSubscription = await Subscription.findByIdAndUpdate(
      subscriptionId,
      {
        ...updateData,
        updatedAt: new Date(),
      },
      { new: true },
    )

    return {
      success: true,
      subscription: updatedSubscription,
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error)
    return {
      error: {
        message: ["Erreur lors de la mise à jour"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function deleteSubscription(subscriptionId: string) {
  try {
    await dbConnect()

    const subscription = await Subscription.findById(subscriptionId)

    if (!subscription) {
      return {
        error: {
          message: ["Plan introuvable"],
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
    }

    await Subscription.findByIdAndDelete(subscriptionId)

    return {
      success: true,
      message: "Plan supprimé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la suppression:", error)
    return {
      error: {
        message: ["Erreur lors de la suppression"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

// Fonctions wrapper pour être utilisées depuis les composants client
export async function getUserActiveSubscriptions() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return { error: "Non autorisé" }
    }

    return await getActiveSubscription(session.user.id)
  } catch (error) {
    console.error("Erreur:", error)
    return { error: "Erreur lors de la récupération" }
  }
}

export async function createUserSubscription(
  plan: string,
  // creatorId?: string
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: { message: ["Non autorisé"], code: HTTP_STATUS.UNAUTHORIZED },
      }
    }

    // Générer un timestamp unique pour éviter les conflits
    const uniqueRef = `${session.user.id}_${Date.now()}`

    return await createSubscription({
      plan,
      referenceId: uniqueRef,
      status: "active",
    })
  } catch (error) {
    console.error("Erreur:", error)
    return {
      error: {
        message: ["Erreur lors de la création"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function cancelUserSubscription(subscriptionId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: { message: ["Non autorisé"], code: HTTP_STATUS.UNAUTHORIZED },
      }
    }

    return await cancelSubscription(subscriptionId)
  } catch (error) {
    console.error("Erreur:", error)
    return {
      error: {
        message: ["Erreur lors de l'annulation"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}
