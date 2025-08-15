"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  cancelUserSubscription,
  createUserSubscription,
  getUserActiveSubscriptions,
} from "@/services/Subscription"
import { Check, Crown, Users, Zap } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface CreatorPlan {
  id: string
  plan: string
  status: string
  seats: number
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
    features?: string
  }
}

interface UserSubscription {
  _id: string
  plan: string
  status: string
  referenceId: string
}

interface CreatorPlansDisplayProps {
  initialPlans?: CreatorPlan[]
}

export default function CreatorPlansDisplay({
  initialPlans = [],
}: CreatorPlansDisplayProps) {
  const t = useTranslations("subscription")
  const tCommon = useTranslations("common")
  const [plans] = useState<CreatorPlan[]>(initialPlans)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [userSubscriptions, setUserSubscriptions] = useState<
    UserSubscription[]
  >([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUserSubscriptions = async () => {
      try {
        const result = await getUserActiveSubscriptions()
        if (Array.isArray(result)) {
          // Map id to _id to match the UserSubscription interface
          const mappedSubscriptions = result.map((sub) => ({
            ...sub,
            _id: sub.id,
          }))
          setUserSubscriptions(mappedSubscriptions)
        } else {
          console.error(
            "Erreur: résultat inattendu lors du chargement des abonnements",
            result,
          )
        }
      } catch (error) {
        console.error("Erreur lors du chargement des abonnements:", error)
      } finally {
        setLoading(false)
      }
    }

    loadUserSubscriptions()
  }, [])

  const isSubscribedToPlan = (planName: string) => {
    return userSubscriptions.some(
      (sub) =>
        sub.plan === planName &&
        (sub.status === "active" || sub.status === "trialing"),
    )
  }

  const getUserSubscriptionForPlan = (planName: string) => {
    return userSubscriptions.find(
      (sub) =>
        sub.plan === planName &&
        (sub.status === "active" || sub.status === "trialing"),
    )
  }

  const handleSubscribe = async (planId: string) => {
    try {
      setSelectedPlan(planId)

      const result = await createUserSubscription(planId)

      if (result && "error" in result && result.error) {
        toast.error(
          (Array.isArray(result.error.message)
            ? result.error.message[0]
            : result.error.message) || "Erreur lors de l'abonnement",
        )
        setSelectedPlan(null)
        return
      }

      toast.success(t("subscriptionCreated"))
      // Recharger les abonnements
      const updatedResult = await getUserActiveSubscriptions()
      if (updatedResult && Array.isArray(updatedResult)) {
        const mappedSubscriptions = updatedResult.map((sub) => ({
          ...sub,
          _id: sub.id,
        }))
        setUserSubscriptions(mappedSubscriptions)
      }
      setTimeout(() => setSelectedPlan(null), 2000)
    } catch (error) {
      console.error("Erreur:", error)
      toast.error(t("subscriptionError"))
      setSelectedPlan(null)
    }
  }

  const handleUnsubscribe = async (planId: string) => {
    try {
      setSelectedPlan(planId)
      const subscription = getUserSubscriptionForPlan(planId)

      if (!subscription) {
        toast.error(t("subscriptionNotFound"))
        setSelectedPlan(null)
        return
      }

      const result = await cancelUserSubscription(subscription._id)

      if (result && "error" in result && result.error) {
        toast.error(
          (Array.isArray(result.error.message)
            ? result.error.message[0]
            : result.error.message) || t("cancelError"),
        )
        setSelectedPlan(null)
        return
      }

      toast.success(t("subscriptionCanceled"))
      // Recharger les abonnements
      const updatedResult = await getUserActiveSubscriptions()
      if (updatedResult && Array.isArray(updatedResult)) {
        const mappedSubscriptions = updatedResult.map((sub) => ({
          ...sub,
          _id: sub.id,
        }))
        setUserSubscriptions(mappedSubscriptions)
      }
      setTimeout(() => setSelectedPlan(null), 2000)
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de l'annulation")
      setSelectedPlan(null)
    }
  }

  const parseFeatures = (featuresString?: string) => {
    if (!featuresString) return []
    return featuresString.split(", ").filter((f) => f.trim().length > 0)
  }

  if (plans.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="size-5" />
          Plans d&apos;abonnement
        </CardTitle>
        <CardDescription>Plans disponibles de ce créateur</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {plans.map((plan) => {
          const features = parseFeatures(plan.metadata?.features)
          const isSelected = selectedPlan === plan.plan
          const isSubscribed = isSubscribedToPlan(plan.plan)

          return (
            <Card
              key={plan.id}
              className={`border transition-colors hover:bg-muted/50 ${
                isSelected ? "ring-1 ring-primary" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Plan info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {plan.plan === "fan"
                            ? "Fan"
                            : plan.plan === "supporter"
                              ? "Supporter"
                              : plan.plan === "vip"
                                ? "VIP"
                                : plan.plan}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {plan.metadata?.description || t("noDescription")}
                        </p>
                      </div>
                    </div>

                    {/* Features */}
                    {features.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-muted-foreground">
                          {t("features")} :
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {features.slice(0, 3).map((feature, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="text-xs"
                            >
                              {feature}
                            </Badge>
                          ))}
                          {features.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{features.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pricing and action */}
                  <div className="flex flex-col items-end gap-3 lg:min-w-[140px]">
                    {/* Price */}
                    {plan.metadata?.price && (
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {plan.metadata.price}€
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {t("perMonth")}
                        </div>
                      </div>
                    )}

                    {/* Trial badge */}
                    {plan.metadata?.hasTrial === "true" && (
                      <Badge variant="outline" className="text-xs">
                        <Zap className="size-3 mr-1" />
                        {plan.metadata.trialDays}
                        {t("daysTrial")}
                      </Badge>
                    )}

                    {/* Seats info */}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="size-3" />
                      <span>
                        {plan.seats === 0
                          ? t("unlimited")
                          : `${plan.seats} max`}
                      </span>
                    </div>

                    {/* Subscribe/Unsubscribe button */}
                    {loading ? (
                      <Button size="sm" disabled className="w-full">
                        {tCommon("loading")}
                      </Button>
                    ) : isSubscribed ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUnsubscribe(plan.plan)}
                        disabled={isSelected}
                        className="w-full"
                      >
                        {isSelected ? (
                          <>
                            <Check className="size-4 mr-1" />
                            {tCommon("processing")}
                          </>
                        ) : (
                          t("unsubscribe")
                        )}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleSubscribe(plan.plan)}
                        disabled={isSelected}
                        className="w-full"
                      >
                        {isSelected ? (
                          <>
                            <Check className="size-4 mr-1" />
                            {tCommon("processing")}
                          </>
                        ) : (
                          t("subscribe")
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </CardContent>
    </Card>
  )
}
