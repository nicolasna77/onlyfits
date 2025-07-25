"use server"

import dbConnect from "@/lib/dbConnect"
import Plan from "@/models/Plan"
import { auth } from "@/lib/auth"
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
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return {
        error: {
          message: ["Non autorisé"],
          code: 401,
        },
      }
    }

    await dbConnect()

    // Créer le produit Stripe
    const product = await stripe.products.create({
      name: planData.name,
      description: planData.description,
      metadata: {
        creatorId: session.user.id,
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
        creatorId: session.user.id,
      },
    })

    // Générer une lookupKey unique
    const lookupKey = `${session.user.id}_${Date.now()}`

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
        creatorId: session.user.id,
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
        code: 500,
      },
    }
  }
}

export async function getPlansByCreator(creatorId: string) {
  try {
    await dbConnect()

    const plans = await Plan.find({
      "metadata.creatorId": creatorId,
      isActive: true,
    }).sort({ createdAt: -1 })

    return {
      success: true,
      plans: JSON.parse(JSON.stringify(plans)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des plans:", error)
    return {
      error: {
        message: ["Erreur lors de la récupération"],
        code: 500,
      },
    }
  }
}

export async function getAllActivePlans() {
  try {
    await dbConnect()

    const plans = await Plan.find({
      isActive: true,
    }).sort({ createdAt: -1 })

    return {
      success: true,
      plans: JSON.parse(JSON.stringify(plans)),
    }
  } catch (error) {
    console.error("Erreur lors de la récupération des plans:", error)
    return {
      error: {
        message: ["Erreur lors de la récupération"],
        code: 500,
      },
    }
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

    if (!session) {
      return {
        error: {
          message: ["Non autorisé"],
          code: 401,
        },
      }
    }

    await dbConnect()

    const plan = await Plan.findById(planId)

    if (!plan) {
      return {
        error: {
          message: ["Plan introuvable"],
          code: 404,
        },
      }
    }

    // Vérifier que l'utilisateur est le créateur du plan
    if (plan.metadata?.creatorId !== session.user.id) {
      return {
        error: {
          message: ["Non autorisé"],
          code: 403,
        },
      }
    }

    const updatedPlan = await Plan.findByIdAndUpdate(
      planId,
      {
        ...updateData,
        updatedAt: new Date(),
      },
      { new: true },
    )

    return {
      success: true,
      plan: updatedPlan,
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error)
    return {
      error: {
        message: ["Erreur lors de la mise à jour"],
        code: 500,
      },
    }
  }
}

export async function deletePlan(planId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return {
        error: {
          message: ["Non autorisé"],
          code: 401,
        },
      }
    }

    await dbConnect()

    const plan = await Plan.findById(planId)

    if (!plan) {
      return {
        error: {
          message: ["Plan introuvable"],
          code: 404,
        },
      }
    }

    // Vérifier que l'utilisateur est le créateur du plan
    if (plan.metadata?.creatorId !== session.user.id) {
      return {
        error: {
          message: ["Non autorisé"],
          code: 403,
        },
      }
    }

    // Désactiver le plan au lieu de le supprimer
    plan.isActive = false
    await plan.save()

    return {
      success: true,
      message: "Plan supprimé avec succès",
    }
  } catch (error) {
    console.error("Erreur lors de la suppression:", error)
    return {
      error: {
        message: ["Erreur lors de la suppression"],
        code: 500,
      },
    }
  }
}
