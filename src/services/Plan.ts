"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import Plan from "@/models/Plan"
import { headers } from "next/headers"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-06-30.basil",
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
    // Vérifier la session d'abord
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user || !session.user.id) {
      return {
        error: {
          message: ["Vous devez être connecté pour créer un plan"],
          code: HTTP_STATUS.UNAUTHORIZED,
        },
      }
    }

    const userId = session.user.id

    await dbConnect()

    // Vérifier si l'utilisateur a déjà un plan actif
    const existingPlan = await Plan.findOne({
      "metadata.creatorId": userId,
      isActive: true,
    })

    if (existingPlan) {
      return {
        error: {
          message: ["Vous avez déjà un plan d'abonnement actif. Vous ne pouvez en avoir qu'un seul."],
          code: HTTP_STATUS.CONFLICT,
        },
      }
    }

    // Créer le produit Stripe
    const product = await stripe.products.create({
      name: planData.name,
      description: planData.description,
      metadata: {
        creatorId: userId,
        ...planData.metadata,
      },
    })

    // Créer le prix Stripe
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: Math.round(planData.price * 100), // Convertir en centimes
      currency: "eur",
      recurring: {
        interval: "month",
      },
      metadata: {
        creatorId: userId,
      },
    })

    // Générer une lookupKey unique
    const lookupKey = `${userId}_${Date.now()}`

    // Créer le plan dans la base de données
    const newPlan = new Plan({
      name: planData.name,
      priceId: price.id,
      lookupKey,
      limits: planData.limits || {},
      group: planData.group,
      freeTrial: {
        enabled: !!planData.freeTrialDays,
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

    const savedPlan = await newPlan.save()

    return {
      success: true,
      plan: JSON.parse(JSON.stringify(savedPlan)),
      message: "Plan créé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la création du plan:", error)
    return {
      error: {
        message: ["Erreur lors de la création du plan"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export async function getPlansByCreator(creatorId: string) {
  try {
    await dbConnect()

    const plans = await errorHandling(
      "internal.read",
      async () =>
        await Plan.find({
          "metadata.creatorId": creatorId,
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
        error: "Plan non trouvé"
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
    // Vérifier la session d'abord
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user || !session.user.id) {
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
      "notFound.plan",
      async () => await Plan.findById(planId),
      HTTP_STATUS.NOT_FOUND,
    )

    // Vérifier que l'utilisateur est le créateur du plan
    await errorHandling(
      "unauthorized.admin",
      () => {
        return plan.metadata?.creatorId === userId
      },
      HTTP_STATUS.FORBIDDEN,
    )

    const updatedPlan = await errorHandling(
      "internal.update",
      async () =>
        await Plan.findByIdAndUpdate(
          planId,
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
      plan: updatedPlan,
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error)
    return returnError(error)
  }
}

export async function deletePlan(planId: string) {
  try {
    // Vérifier la session d'abord
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session || !session.user || !session.user.id) {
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
      "notFound.plan",
      async () => await Plan.findById(planId),
      HTTP_STATUS.NOT_FOUND,
    )

    // Vérifier que l'utilisateur est le créateur du plan
    await errorHandling(
      "unauthorized.admin",
      () => {
        return plan.metadata?.creatorId === userId
      },
      HTTP_STATUS.FORBIDDEN,
    )

    // Désactiver le plan au lieu de le supprimer
    await errorHandling(
      "internal.update",
      async () => {
        plan.isActive = false
        return await plan.save()
      },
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
