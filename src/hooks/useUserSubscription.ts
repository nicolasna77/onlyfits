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
        // Récupérer les données en parallèle
        const [subscriptionResult, plansResult] = await Promise.all([
          isUserSubscribedToCreator(userId),
          getPlansByCreator(userId),
        ])

        // Traiter le statut d'abonnement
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
        } else {
          setSubscriptionStatus({
            isSubscribed: false,
            subscription: undefined,
          })
        }

        // Traiter les plans du créateur
        if (
          plansResult &&
          "success" in plansResult &&
          plansResult.success &&
          plansResult.plans &&
          plansResult.plans.length > 0
        ) {
          const [plan] = plansResult.plans

          if (plan.isActive === true) {
            setCreatorPlan({
              id: String(plan._id),
              plan: String(plan.name),
              name: String(plan.name),
              status: "active",
              seats: 1,
              metadata: {
                price: plan.metadata?.price || undefined,
                description: plan.metadata?.description || undefined,
                hasTrial: plan.freeTrial?.enabled?.toString() || undefined,
                trialDays: plan.freeTrial?.days?.toString() || undefined,
              },
            })
          } else {
            setCreatorPlan(null)
          }
        } else {
          setCreatorPlan(null)
        }
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des données d'abonnement:",
          error,
        )
        // Reset states en cas d'erreur
        setSubscriptionStatus({
          isSubscribed: false,
          subscription: undefined,
        })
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
