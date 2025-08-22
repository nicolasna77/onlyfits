import { useState, useEffect } from "react"
import { isUserSubscribedToCreator } from "@/services/Subscription"
import { getPlansByCreator } from "@/services/Plan"

interface SubscriptionStatus {
  isSubscribed: boolean
  subscription?: {
    _id: string
    plan: any
    status: string
  }
}

interface CreatorPlan {
  id: string
  plan: string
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
  isOwnProfile: boolean = false
) => {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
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

      try {
        // Récupérer le statut d'abonnement
        const subscriptionResult = await isUserSubscribedToCreator(userId)
        
        if (
          subscriptionResult &&
          "success" in subscriptionResult &&
          subscriptionResult.success
        ) {
          setSubscriptionStatus({
            isSubscribed: subscriptionResult.isSubscribed,
            subscription: subscriptionResult.subscription
              ? {
                  _id: String(subscriptionResult.subscription._id),
                  plan: subscriptionResult.subscription.plan,
                  status: subscriptionResult.subscription.status,
                }
              : undefined,
          })
        }

        // Récupérer les plans du créateur
        const plansResult = await getPlansByCreator(userId)

        if (
          plansResult &&
          "success" in plansResult &&
          plansResult.success &&
          plansResult.plans &&
          plansResult.plans.length > 0
        ) {
          const [plan] = plansResult.plans

          if ((plan.isActive as boolean) === true) {
            setCreatorPlan({
              id: String(plan._id),
              plan: String(plan.name),
              name: String(plan.name),
              status: "active",
              seats: 1,
              metadata: {
                price: (plan.metadata as Record<string, unknown>)?.price as string,
                description: (plan.metadata as Record<string, unknown>)?.description as string,
                hasTrial: (plan.freeTrial as Record<string, unknown>)?.enabled?.toString(),
                trialDays: (plan.freeTrial as Record<string, unknown>)?.days?.toString(),
              }
            })
          }
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des données d'abonnement:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSubscriptionData()
  }, [userId, sessionUserId, isOwnProfile, refreshTrigger])

  const refresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  return {
    subscriptionStatus,
    creatorPlan,
    loading,
    refresh,
  }
}