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
    headers,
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
        subscription.updatedAt ||= new Date()
      } catch (stripeError) {
        console.error("❌ Erreur Stripe:", stripeError)
        // Continuer avec l'annulation locale même si Stripe échoue
        subscription.status = "canceled"
        subscription.cancelAtPeriodEnd = true
        subscription.updatedAt ||= new Date()
      }
    } else {
      // Abonnement local seulement
      subscription.status = "canceled"
      subscription.cancelAtPeriodEnd = true
      subscription.updatedAt ||= new Date()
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

    // Récupérer les abonnements BetterAuth avec l'API serveur
    const { data: subscriptions } = await auth.api.listActiveSubscriptions({
      query: {
        referenceId: userId,
      },
      headers: await headers(),
    })

    const activeSubscriptions =
      subscriptions?.filter(
        (sub) => sub.status === "active" || sub.status === "trialing",
      ) || []
    console.log("📊 Abonnements BetterAuth:", activeSubscriptions.length)
    console.log(
      "📄 Détails des abonnements BetterAuth:",
      activeSubscriptions.map((sub) => ({
        referenceId: sub.referenceId,
        plan: sub.plan,
        status: sub.status,
        metadata: sub.metadata,
      })),
    )

    // Si pas d'abonnements BetterAuth, vérifier directement dans Stripe
    if (activeSubscriptions.length === 0) {
      console.log("🔄 Vérification directe dans Stripe...")

      await dbConnect()
      const user = await User.findOne({ _id: userId })

      if (user?.stripeCustomerId) {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
          apiVersion: "2025-06-30.basil",
        })

        const stripeSubscriptions = await stripe.subscriptions.list({
          customer: user.stripeCustomerId,
          status: "active",
        })

        console.log("📊 Abonnements Stripe:", stripeSubscriptions.data.length)

        if (stripeSubscriptions.data.length > 0) {
          const stripeSubscription = stripeSubscriptions.data[0]
          console.log("✅ Abonnement Stripe trouvé!", {
            id: stripeSubscription.id,
            status: stripeSubscription.status,
            metadata: stripeSubscription.metadata,
          })

          // Récupérer le plan du créateur pour faire le lien
          const { getPlansByCreator } = await import("@/services/Plan")
          const creatorPlansResult = await getPlansByCreator(creatorId)
          const creatorPlan =
            creatorPlansResult &&
            "success" in creatorPlansResult &&
            creatorPlansResult.success &&
            creatorPlansResult.plans?.length > 0
              ? creatorPlansResult.plans[0]
              : null

          // Vérifier si l'abonnement correspond au créateur
          // Si les metadata sont vides, on assume que c'est pour ce créateur (temporaire)
          const isForThisCreator =
            stripeSubscription.metadata?.creatorId === creatorId ||
            Object.keys(stripeSubscription.metadata || {}).length === 0

          if (isForThisCreator && creatorPlan) {
            console.log("✅ Abonnement validé pour le créateur")
            return {
              success: true,
              isSubscribed: true,
              subscription: {
                _id: stripeSubscription.id,
                plan: stripeSubscription.metadata?.planName || creatorPlan.name,
                status: stripeSubscription.status,
              },
              plan: creatorPlan,
            }
          }
        }
      }
    }

    // Récupérer le plan du créateur pour faire le lien
    const { getPlansByCreator } = await import("@/services/Plan")
    const creatorPlansResult = await getPlansByCreator(creatorId)
    const creatorPlan =
      creatorPlansResult &&
      "success" in creatorPlansResult &&
      creatorPlansResult.success &&
      creatorPlansResult.plans?.length > 0
        ? creatorPlansResult.plans[0]
        : null

    if (creatorPlan && activeSubscriptions.length > 0) {
      // Chercher un abonnement qui correspond au plan du créateur
      const matchingSubscription = activeSubscriptions.find(
        (sub) =>
          sub.plan === creatorPlan.name ||
          sub.metadata?.creatorId === creatorId ||
          sub.metadata?.planId === String(creatorPlan._id),
      )

      if (matchingSubscription) {
        console.log("✅ Abonnement BetterAuth trouvé!")
        return {
          success: true,
          isSubscribed: true,
          subscription: {
            _id: matchingSubscription.id,
            plan: matchingSubscription.plan,
            status: matchingSubscription.status,
          },
          plan: creatorPlan,
        }
      }
    }

    // Aucun abonnement trouvé
    console.log("❌ Aucun abonnement trouvé")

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

export async function unsubscribeFromCreator(subscriptionId: string) {
  try {
    console.log("🚫 Démarrage du désabonnement:", subscriptionId)

    const userId = await getUserIdFromSession()

    // D'abord, essayer d'annuler via BetterAuth
    try {
      console.log("🔄 Tentative d'annulation via BetterAuth...")

      const cancelResult = await auth.api.cancelSubscription({
        body: {
          subscriptionId: subscriptionId,
        },
        headers: await headers(),
      })

      if (cancelResult.data) {
        console.log("✅ Abonnement annulé via BetterAuth:", cancelResult.data)
        return {
          success: true,
          subscription: cancelResult.data,
          message: "Abonnement annulé avec succès",
        }
      }
    } catch (betterAuthError) {
      console.log(
        "⚠️ BetterAuth annulation échouée, tentative Stripe directe:",
        betterAuthError,
      )
    }

    // Si BetterAuth échoue, annuler directement dans Stripe
    console.log("🔄 Annulation directe dans Stripe...")

    await dbConnect()
    const user = await User.findOne({ _id: userId })

    if (!user?.stripeCustomerId) {
      console.log("❌ Customer Stripe non trouvé pour l'utilisateur:", userId)
      return {
        error: {
          message: "Informations de facturation introuvables",
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-06-30.basil",
    })

    try {
      console.log("🔄 Annulation de l'abonnement Stripe:", subscriptionId)

      // Annuler l'abonnement dans Stripe
      const canceledSubscription =
        await stripe.subscriptions.cancel(subscriptionId)

      console.log("✅ Abonnement annulé avec succès:", {
        id: canceledSubscription.id,
        status: canceledSubscription.status,
        canceled_at: canceledSubscription.canceled_at,
      })

      return {
        success: true,
        subscription: {
          id: canceledSubscription.id,
          status: canceledSubscription.status,
          canceled_at: canceledSubscription.canceled_at,
        },
        message: "Abonnement annulé avec succès",
      }
    } catch (stripeError) {
      console.error("❌ Erreur lors de l'annulation Stripe:", stripeError)
      return {
        error: {
          message: "Erreur lors de l'annulation de l'abonnement",
          code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        },
      }
    }
  } catch (error) {
    console.error("❌ Erreur lors du désabonnement:", error)
    return {
      error: {
        message: "Erreur lors du désabonnement",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function subscribeToCreator(creatorId: string, planName: string) {
  try {
    console.log("🚀 Démarrage de l'abonnement:", { creatorId, planName })

    const userId = await getUserIdFromSession()

    // Vérifier si l'utilisateur est déjà abonné via BetterAuth
    const { data: existingSubscriptions } =
      await auth.api.listActiveSubscriptions({
        query: {
          referenceId: userId,
        },
        headers: await headers(),
      })

    const activeSubscriptions =
      existingSubscriptions?.filter(
        (sub) => sub.status === "active" || sub.status === "trialing",
      ) || []

    // Récupérer le plan du créateur pour vérifier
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

    const [plan] = plansResult.plans

    // Vérifier si déjà abonné à ce créateur
    const existingSubscription = activeSubscriptions.find(
      (sub) =>
        sub.plan === plan.name ||
        sub.metadata?.creatorId === creatorId ||
        sub.metadata?.planId === String(plan._id),
    )

    if (existingSubscription) {
      return {
        error: {
          message: "Vous êtes déjà abonné à ce créateur",
        },
      }
    }

    // Utiliser Stripe directement mais garder BetterAuth pour l'authentification
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-06-30.basil",
    })

    try {
      console.log("🔄 Recherche de l'utilisateur:", userId)

      // Récupérer l'utilisateur actuel via BetterAuth
      await dbConnect()
      let user = await User.findOne({ _id: userId })

      if (!user) {
        console.log("❌ Utilisateur non trouvé:", userId)
        return {
          error: {
            message: "Utilisateur introuvable",
            code: HTTP_STATUS.NOT_FOUND,
          },
        }
      }

      console.log("👤 Utilisateur trouvé:", {
        id: user.id,
        email: user.email,
        stripeCustomerId: user.stripeCustomerId,
      })

      let customerId = user.stripeCustomerId

      // Créer ou récupérer le customer Stripe si nécessaire
      if (!customerId) {
        console.log("🔄 Création du customer Stripe...")
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
          metadata: {
            userId: userId,
          },
        })
        customerId = customer.id
        console.log("✅ Customer créé:", customerId)

        // Sauvegarder le customer ID
        user.stripeCustomerId = customerId
        await user.save()
        console.log("✅ Customer ID sauvegardé")
      } else {
        console.log("✅ Customer existant:", customerId)
      }

      console.log("🔄 Création de la session Stripe...")
      console.log("📊 Plan sélectionné:", {
        name: plan.name,
        priceId: plan.priceId,
      })

      // Créer la session de checkout Stripe
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: [
          {
            price: plan.priceId,
            quantity: 1,
          },
        ],
        mode: "subscription",
        metadata: {
          creatorId,
          planName: plan.name,
          planId: String(plan._id),
          userId: userId,
        },
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/user/${creatorId}?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/user/${creatorId}?canceled=true`,
      })

      console.log("✅ Session Stripe créée:", session.id)
      console.log("🔗 URL de redirection:", session.url)

      return {
        success: true,
        redirectUrl: session.url,
      }
    } catch (stripeError) {
      console.error("❌ Erreur Stripe:", stripeError)
      return {
        error: {
          message: "Erreur lors de la création de la session Stripe",
          code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        },
      }
    }

    return {
      error: {
        message: "Erreur lors de la création de l'abonnement",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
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
