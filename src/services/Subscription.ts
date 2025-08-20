"use server"

import { auth } from "@/lib/auth"
import { authClient } from "@/lib/auth-client"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { getSubscriptionApiHelper } from "@/lib/getSubscriptionApiHelper"
import Subscription from "@/models/Subscription"
import User from "@/models/User"
import { headers } from "next/headers"
import Stripe from "stripe"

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
      plan, // Required
      annual,
      referenceId,
      subscriptionId,
      metadata,
      seats: 1,
      successUrl, // Required
      cancelUrl, // Required
      returnUrl,
      disableRedirect, // Required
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
        await Subscription.findOne({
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

    console.log("🚫 Tentative d'annulation de l'abonnement:", subscriptionId)

    // Chercher l'abonnement dans notre collection locale
    const subscription = await Subscription.findById(subscriptionId)

    if (!subscription) {
      console.log("❌ Abonnement non trouvé:", subscriptionId)
      return {
        error: {
          message: "Abonnement non trouvé",
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
    }

    console.log("📄 Abonnement trouvé:", {
      id: subscription._id,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      status: subscription.status,
      plan: subscription.plan,
    })

    // Si c'est un abonnement Stripe, l'annuler dans Stripe d'abord
    if (subscription.stripeSubscriptionId) {
      try {
        console.log(
          "🔄 Annulation dans Stripe:",
          subscription.stripeSubscriptionId,
        )

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
          apiVersion: "2025-06-30.basil",
        })

        const stripeSubscription = await stripe.subscriptions.cancel(
          subscription.stripeSubscriptionId,
        )
        console.log("✅ Abonnement Stripe annulé:", stripeSubscription.status)

        // Mettre à jour notre base de données locale avec le statut Stripe
        subscription.status = stripeSubscription.status as
          | "active"
          | "canceled"
          | "trialing"
          | "past_due"
          | "incomplete"
          | "unpaid"
        subscription.cancelAtPeriodEnd = true
        if (subscription.updatedAt) {
          subscription.updatedAt = new Date()
        }
      } catch (stripeError) {
        console.error("❌ Erreur Stripe:", stripeError)
        // Continuer avec l'annulation locale même si Stripe échoue
        subscription.status = "canceled"
        subscription.cancelAtPeriodEnd = true
        if (subscription.updatedAt) {
          subscription.updatedAt = new Date()
        }
      }
    } else {
      // Abonnement local seulement
      subscription.status = "canceled"
      subscription.cancelAtPeriodEnd = true
      if (subscription.updatedAt) {
        subscription.updatedAt = new Date()
      }
    }

    const savedSubscription = await errorHandling(
      "internal.update",
      async () => await subscription.save(),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    console.log("✅ Abonnement annulé avec succès dans la base locale")

    return {
      success: true,
      subscription: JSON.parse(JSON.stringify(savedSubscription)),
      message: "Abonnement annulé avec succès",
    }
  } catch (error) {
    console.error("❌ Erreur lors de l'annulation:", error)
    return returnError(error)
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
        message: ["Erreur lors de la récupération des abonnements"],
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
      subscriptions: JSON.parse(JSON.stringify(subscriptions)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des abonnements:", error)
    return {
      error: {
        message: ["Erreur lors de la récupération des abonnements"],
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

    await getSubscriptionApiHelper(subscriptionId)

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
      subscription: JSON.parse(JSON.stringify(updatedSubscription)),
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
    await getSubscriptionApiHelper(subscriptionId)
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

export async function isUserSubscribedToCreator(creatorId: string) {
  try {
    const userId = await getUserIdFromSession()

    console.log("🔍 Vérification abonnement pour:", { userId, creatorId })
    console.log("🔍 Type et valeur de userId:", typeof userId, userId)

    await dbConnect()

    // Vérifier d'abord si l'utilisateur existe dans BetterAuth avec un customerId Stripe

    const currentUser = await User.findOne({ id: userId })

    // Vérifier dans notre collection locale qui contient les abonnements synchronisés
    try {
      const mongoSubs = await Subscription.find({
        $or: [
          { referenceId: userId },
          { referenceId: currentUser?._id?.toString() },
          { subscriber: userId },
          { subscriber: currentUser?._id },
        ],
      })
      console.log("📊 Abonnements MongoDB locaux:", mongoSubs.length)
      console.log(
        "📄 Détails des abonnements trouvés:",
        mongoSubs.map((sub) => ({
          id: sub._id,
          referenceId: sub.referenceId,
          plan: sub.plan,
          status: sub.status,
          creator: sub.creator?.toString(),
          targetCreator: creatorId,
        })),
      )

      if (mongoSubs.length > 0) {
        const activeSubscription = mongoSubs.find((sub) => {
          const isActive = ["active", "trialing"].includes(sub.status)
          const matchesCreator = sub.creator?.toString() === creatorId
          console.log("🔍 Vérification abonnement:", {
            subscriptionId: sub._id,
            status: sub.status,
            isActive,
            creator: sub.creator?.toString(),
            targetCreator: creatorId,
            matchesCreator,
          })
          return isActive && matchesCreator
        })

        if (activeSubscription) {
          console.log("✅ Abonnement MongoDB trouvé!")
          const { getPlansByCreator } = await import("@/services/Plan")
          const creatorPlansResult = await getPlansByCreator(creatorId)
          const creatorPlan =
            creatorPlansResult &&
            "success" in creatorPlansResult &&
            creatorPlansResult.success &&
            creatorPlansResult.plans?.length > 0
              ? creatorPlansResult.plans[0]
              : null

          return {
            success: true,
            isSubscribed: true,
            subscription: {
              _id: activeSubscription._id.toString(),
              plan: activeSubscription.plan,
              status: activeSubscription.status,
            },
            plan: creatorPlan,
          }
        }
      }
    } catch (error) {
      console.error("❌ Erreur MongoDB:", error)
    }

    // Aucun abonnement trouvé
    console.log("❌ Aucun abonnement trouvé")

    const { getPlansByCreator } = await import("@/services/Plan")
    const creatorPlansResult = await getPlansByCreator(creatorId)
    const creatorPlan =
      creatorPlansResult &&
      "success" in creatorPlansResult &&
      creatorPlansResult.success &&
      creatorPlansResult.plans?.length > 0
        ? creatorPlansResult.plans[0]
        : null

    return {
      success: true,
      isSubscribed: false,
      subscription: null,
      plan: creatorPlan,
    }
  } catch (error) {
    console.error("Erreur lors de la vérification de l'abonnement:", error)
    return {
      success: false,
      isSubscribed: false,
      subscription: null,
      plan: null,
      error: error instanceof Error ? error.message : "Erreur inconnue",
    }
  }
}

export async function subscribeToCreator(creatorId: string, planName: string) {
  try {
    console.log("🚀 Démarrage de l'abonnement:", { creatorId, planName })

    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: "Vous devez être connecté pour vous abonner",
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    await dbConnect()

    // Vérifier si l'utilisateur est déjà abonné
    const existingSubscription = await Subscription.findOne({
      subscriber: session.user.id,
      creator: creatorId,
      status: { $in: ["active", "trialing"] },
    })

    if (existingSubscription) {
      return {
        error: {
          message: "Vous êtes déjà abonné à ce créateur",
        },
      }
    }

    // Récupérer le plan du créateur
    const { getPlansByCreator } = await import("@/services/Plan")
    const plansResult = await getPlansByCreator(creatorId)

    if (
      !plansResult ||
      !("success" in plansResult) ||
      !plansResult.success ||
      !plansResult.plans?.length
    ) {
      return {
        error: {
          message: "Plan d'abonnement introuvable",
        },
      }
    }

    const plan = plansResult.plans[0]
    const priceInCents = Math.round((Number(plan.metadata?.price) || 0) * 100)

    // Créer une session de paiement Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-06-30.basil",
    })

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `Abonnement à ${planName}`,
              description: plan.metadata?.description || "Abonnement premium",
            },
            unit_amount: priceInCents,
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/user/${creatorId}?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/user/${creatorId}?canceled=true`,
      metadata: {
        userId: session.user.id,
        creatorId,
        planName,
        planId: String(plan._id),
      },
    })

    return {
      success: true,
      redirectUrl: checkoutSession.url,
    }
  } catch (error) {
    console.error("Erreur lors de la création de l'abonnement:", error)
    return {
      error: {
        message: "Erreur lors de la création de l'abonnement",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}
