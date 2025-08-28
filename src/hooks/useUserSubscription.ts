import { useState, useEffect } from "react"
import { isUserSubscribedToCreator } from "@/services/Subscription"
import { getPlansByCreator } from "@/services/Plan"
import type { Plans } from "@/models/Plan"

interface SubscriptionStatus {
  isSubscribed: boolean
  subscription?: {
    _id: string
    plan: Plans
    status: string
    cancelAtPeriodEnd?: boolean
  }
}

interface CreatorPlan {
  id: string
  plan: Plans
  name?: string
  status: string
  seats: number
  price?: string
  description?: string
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
}

export const useUserSubscription = (
  userId: string,
  sessionUserId?: string,
  isOwnProfile: boolean = false,
) => {
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus>({
      isSubscribed: false,
      subscription: undefined,
    })
  const [creatorPlan, setCreatorPlan] = useState<CreatorPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  useEffect(() => {
    const fetchSubscriptionData = async () => {
      if (isOwnProfile || !sessionUserId) {
        setLoading(false)

        return
      }

      setLoading(true)

      try {
        const [subscriptionResult, plansResult] = await Promise.all([
          isUserSubscribedToCreator(userId),
          getPlansByCreator(userId),
        ])

        if (subscriptionResult?.success) {
          const sub = subscriptionResult.subscription
          const subscriptionId = String(
            sub?.id || sub?.stripeSubscriptionId || sub?._id || "",
          )

          setSubscriptionStatus({
            isSubscribed: subscriptionResult.isSubscribed,
            subscription: sub
              ? {
                  _id: subscriptionId,
                  plan: sub.plan,
                  status: sub.status,
                  cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
                }
              : undefined,
          })
        } else {
          setSubscriptionStatus({
            isSubscribed: false,
            subscription: undefined,
          })
        }

        // Traiter les plans du créateur
        const plan = plansResult?.success && plansResult.plans?.[0]

        if (plan?.isActive) {
          setCreatorPlan({
            id: String(plan._id),
            plan: String(plan.name),
            name: String(plan.name),
            status: "active",
            seats: 1,
            metadata: {
              price: plan.metadata?.price,
              description: plan.metadata?.description,
              hasTrial: plan.freeTrial?.enabled?.toString(),
              trialDays: plan.freeTrial?.days?.toString(),
            },
          })
        } else {
          setCreatorPlan(null)
        }
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des données d'abonnement:",
          error,
        )
        setSubscriptionStatus({ isSubscribed: false, subscription: undefined })
        setCreatorPlan(null)
      } finally {
        setLoading(false)
      }
    }

    fetchSubscriptionData()
  }, [userId, sessionUserId, isOwnProfile, refreshTrigger])

  const refresh = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return {
    subscriptionStatus,
    creatorPlan,
    loading,
    refresh,
  }
}
