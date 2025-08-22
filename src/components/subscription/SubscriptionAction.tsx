"use client"

import { authClient } from "@/lib/auth-client"
import { useState } from "react"

interface SubscriptionActionProps {
  creatorId: string
  plan: {
    name: string
    priceId: string
    metadata?: {
      description?: string
    }
  }
  onSuccess?: () => void
  onError?: (error: string) => void
}

export function SubscriptionAction({
  creatorId,
  plan,
  onSuccess,
  onError,
}: SubscriptionActionProps) {
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const result = await authClient.subscription.upgradeSubscription({
        plan: plan.name,
        annual: false,
        subscriptionId: "",
        metadata: {
          creatorId,
          planName: plan.name,
          description: plan.metadata?.description || "Abonnement premium",
        },
        seats: 1,
        successUrl: `${window.location.origin}/user/${creatorId}?success=true`,
        cancelUrl: `${window.location.origin}/user/${creatorId}?canceled=true`,
        returnUrl: `${window.location.origin}/user/${creatorId}`,
        disableRedirect: false,
      })

      if (result.data?.url) {
        // Rediriger vers Stripe Checkout
        window.location.href = result.data.url
      } else {
        onError?.("Erreur lors de la création de l'abonnement")
      }
    } catch (error) {
      console.error("Erreur subscription:", error)
      onError?.("Erreur lors de la création de l'abonnement")
    } finally {
      setLoading(false)
    }
  }

  return { handleSubscribe, loading }
}
