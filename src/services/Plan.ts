"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import Plan from "@/models/Plan"
import { headers } from "next/headers"
import Stripe from "stripe"
import {
  getActiveSubscriptions,
  cancelSubscription,
} from "@/services/Subscription"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
})

export async function createPlan(planData: {
  name: string
  price: number
  description: string
  group: string
  freeTrialDays?: number
  limits?: Record<string, number>
  metadata?: Record<string, string>
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour créer un plan"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const userId = session.user.id
    await dbConnect()

    // Check for existing plan - null is a valid result
    let existingPlan

    try {
      existingPlan = await Plan.findOne({
        "metadata.creatorId": userId,
        isActive: true,
      })
    } catch (dbError) {
      console.error("Erreur lors de la vérification du plan existant:", dbError)

      return {
        error: {
          message: ["Erreur lors de la vérification des plans existants"],
          code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        },
      }
    }

    if (existingPlan) {
      return {
        error: {
          message: [
            "Vous avez déjà un plan d'abonnement actif. Vous ne pouvez en avoir qu'un seul.",
          ],
          code: HTTP_STATUS.CONFLICT,
        },
      }
    }

    const product = await stripe.products.create({
      name: planData.name,
      description: planData.description,
      metadata: {
        creatorId: userId,
        group: planData.group,
        ...planData.metadata,
      },
    })
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: Math.round(planData.price * 100),
      currency: "eur",
      recurring: { interval: "month" },
      lookup_key: `${userId}_${Date.now()}`,
      metadata: { creatorId: userId },
    })
    const newPlan = new Plan({
      name: planData.name,
      priceId: price.id,
      lookupKey: price.lookup_key,
      stripeProductId: product.id,
      limits: planData.limits || {},
      group: planData.group,
      freeTrial: {
        enabled: Boolean(planData.freeTrialDays),
        days: planData.freeTrialDays || 0,
      },
      isActive: true,
      metadata: {
        price: planData.price.toString(),
        description: planData.description,
        creatorId: userId,
        ...planData.metadata,
      },
    })
    const savedPlan = await errorHandling(
      "internal.create",
      async () => await newPlan.save(),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      plan: JSON.parse(JSON.stringify(savedPlan)),
      message: "Plan créé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la création du plan:", error)

    return returnError(error)
  }
}

export async function getPlansByCreator(creatorId: string) {
  try {
    console.log("🔍 getPlansByCreator called for creatorId:", creatorId)
    await dbConnect()

    const plans = await errorHandling(
      "internal.read",
      async () => {
        const query = {
          "metadata.creatorId": creatorId,
          isActive: true,
        }
        console.log("🔍 MongoDB query:", query)
        const result = await Plan.find(query).sort({ createdAt: -1 })
        console.log("🔍 Raw MongoDB result:", result?.length, "plans found")
        console.log(
          "🔍 Plans details:",
          result?.map((p) => ({
            id: p._id,
            name: p.name,
            isActive: p.isActive,
            creatorId: p.metadata?.creatorId,
          })),
        )

        
return result
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    console.log("🔍 Final plans to return:", plans?.length, "plans")

    return {
      success: true,
      plans: JSON.parse(JSON.stringify(plans)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des plans:", error)

    return returnError(error)
  }
}

export async function getPlansByName(planName: string) {
  try {
    await dbConnect()

    const plan = await errorHandling(
      "internal.read",
      async () =>
        await Plan.findOne({
          name: planName,
          isActive: true,
        }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    if (!plan) {
      return {
        success: false,
        plan: null,
        error: "Plan non trouvé",
      }
    }

    return {
      success: true,
      plan: JSON.parse(JSON.stringify(plan)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération du plan:", error)

    return returnError(error)
  }
}

export async function getAllActivePlans() {
  try {
    await dbConnect()

    const plans = await errorHandling(
      "internal.read",
      async () =>
        await Plan.find({
          isActive: true,
        }).sort({ createdAt: -1 }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return {
      success: true,
      plans: JSON.parse(JSON.stringify(plans)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des plans:", error)

    return returnError(error)
  }
}

export async function updatePlan(
  planId: string,
  updateData: Partial<{
    name: string
    isActive: boolean
    limits: Record<string, number>
    freeTrial: {
      enabled: boolean
      days: number
    }
    metadata: Record<string, string>
  }>,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour modifier un plan"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const userId = session.user.id
    await dbConnect()

    const plan = await errorHandling(
      "not_found.plan",
      async () => await Plan.findById(planId),
      HTTP_STATUS.NOT_FOUND,
    )

    await errorHandling(
      "unauthorized.admin",
      () => plan.metadata?.creatorId === userId,
      HTTP_STATUS.FORBIDDEN,
    )

    if (updateData.name && plan.stripeProductId) {
      try {
        await stripe.products.update(plan.stripeProductId, {
          name: updateData.name,
        })
      } catch (stripeError) {
        console.error(
          "Erreur lors de la mise à jour du produit Stripe:",
          stripeError,
        )
      }
    }

    console.log("🔄 updatePlan - Original plan isActive:", plan.isActive)
    console.log("🔄 updatePlan - updateData:", updateData)

    const updateQuery = {
      ...updateData,
      updatedAt: new Date(),
    }

    console.log("🔄 updatePlan - Final update query:", updateQuery)

    const updatedPlan = await errorHandling(
      "internal.update",
      async () =>
        await Plan.findByIdAndUpdate(planId, updateQuery, { new: true }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    console.log("🔄 updatePlan - Updated plan isActive:", updatedPlan?.isActive)

    return {
      success: true,
      plan: JSON.parse(JSON.stringify(updatedPlan)),
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error)

    return returnError(error)
  }
}

export async function deletePlan(planId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour supprimer un plan"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const userId = session.user.id
    await dbConnect()

    const plan = await errorHandling(
      "not_found.plan",
      async () => await Plan.findById(planId),
      HTTP_STATUS.NOT_FOUND,
    )

    await errorHandling(
      "unauthorized.admin",
      () => plan.metadata?.creatorId === userId,
      HTTP_STATUS.FORBIDDEN,
    )

    console.log(
      `🗑️ Suppression du plan ${plan.name} et des abonnements associés...`,
    )

    try {
      const activeSubscriptions = await getActiveSubscriptions()

      if (activeSubscriptions?.length > 0) {
        const planSubscriptions = activeSubscriptions.filter(
          (sub: { plan: string; status: string }) =>
            sub.plan === plan.name &&
            (sub.status === "active" || sub.status === "trialing"),
        )

        console.log(
          `📊 ${planSubscriptions.length} abonnements actifs trouvés pour le plan ${plan.name}`,
        )

        const cancelPromises = planSubscriptions.map(
          async (subscription: { id: string }) => {
            try {
              await cancelSubscription({
                subscriptionId: subscription.id,
                returnUrl:
                  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
              })
              console.log(`❌ Abonnement annulé: ${subscription.id}`)
            } catch (cancelError) {
              console.error(
                `⚠️ Erreur lors de l'annulation de l'abonnement ${subscription.id}:`,
                cancelError,
              )
            }
          },
        )

        await Promise.all(cancelPromises)
      }
    } catch (subscriptionError) {
      console.error(
        "⚠️ Erreur lors de l'annulation des abonnements:",
        subscriptionError,
      )
    }

    await errorHandling(
      "internal.update",
      async () => {
        plan.isActive = false
        plan.deletedAt = new Date()

        return await plan.save()
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    try {
      if (plan.stripeProductId) {
        await stripe.products.update(plan.stripeProductId, {
          active: false,
        })
        console.log(`🚫 Produit Stripe désactivé: ${plan.stripeProductId}`)
      }
    } catch (stripeError) {
      console.error(
        "⚠️ Erreur lors de la désactivation du produit Stripe:",
        stripeError,
      )
    }

    console.log(`✅ Plan ${plan.name} supprimé avec succès`)

    return {
      success: true,
      message: "Plan et abonnements associés supprimés avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la suppression:", error)

    return returnError(error)
  }
}

export async function getPlanWithSubscriptions(planId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour consulter ce plan"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    await dbConnect()

    const plan = await errorHandling(
      "not_found.plan",
      async () => await Plan.findById(planId),
      HTTP_STATUS.NOT_FOUND,
    )
    const activeSubscriptions = await getActiveSubscriptions()
    const planSubscriptions =
      activeSubscriptions?.filter(
        (sub: { plan: string }) => sub.plan === plan.name,
      ) || []

    return {
      success: true,
      plan: JSON.parse(JSON.stringify(plan)),
      subscriptions: planSubscriptions,
      subscribersCount: planSubscriptions.length,
    }
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du plan avec abonnements:",
      error,
    )

    return returnError(error)
  }
}

export async function getUserPlans(userId?: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour consulter les plans"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const targetUserId = userId || session.user.id
    await dbConnect()

    const plans = await errorHandling(
      "internal.read",
      async () =>
        await Plan.find({
          "metadata.creatorId": targetUserId,
          isActive: true,
        }).sort({ createdAt: -1 }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
    const activeSubscriptions = await getActiveSubscriptions()
    const plansWithStats = plans.map((plan: any) => {
      const planSubscriptions =
        activeSubscriptions?.filter(
          (sub: { plan: string }) => sub.plan === plan.name,
        ) || []
      const planPrice = parseFloat(plan.metadata?.price || "0") || 0
      const totalRevenue = planSubscriptions.length * planPrice

      return {
        ...JSON.parse(JSON.stringify(plan)),
        subscribersCount: planSubscriptions.length,
        revenue: totalRevenue,
      }
    })

    return {
      success: true,
      plans: plansWithStats,
    }
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des plans utilisateur:",
      error,
    )

    return returnError(error)
  }
}

export async function createPlanFromBetterAuth(planConfig: {
  name: string
  price: number
  description: string
  group: string
  freeTrialDays?: number
  limits?: Record<string, number>
  metadata?: Record<string, string>
  successUrl: string
  cancelUrl: string
}) {
  try {
    const planResult = await createPlan(planConfig)

    if (!planResult.success) {
      return planResult
    }

    return {
      success: true,
      plan: planResult.plan,
      message: "Plan créé et configuré avec Better Auth avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la création du plan Better Auth:", error)

    return returnError(error)
  }
}
