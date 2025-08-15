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
import { Switch } from "@/components/ui/switch"
import { getPlansByCreator } from "@/services/Plan"
import { getSubscriptionsByUser } from "@/services/Subscription"
import { Crown, Euro, Heart, Star, Trash2, Users, Zap } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import CreateSubscriptionForm from "./forms/CreateSubscriptionForm"

interface SubscriptionPlan {
  id: string
  plan: string
  status: string
  seats: number
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
  createdAt?: string
}

interface SubscriptionPlansManagerProps {
  userId: string
  isOwnProfile?: boolean
}

export default function SubscriptionPlansManager({
  userId,
  isOwnProfile = false,
}: SubscriptionPlansManagerProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPlans = useCallback(async () => {
    try {
      const result = await getPlansByCreator(userId)

      if (result && "success" in result && result.success) {
        const formattedPlans = (result.plans || []).map(
          (plan: Record<string, unknown>) => ({
            id: String(plan._id),
            plan: String(
              (plan.metadata as Record<string, unknown>)?.planType || plan.name,
            ),
            status: "active", // Les plans affichés sont toujours actifs
            seats: Number((plan.limits as Record<string, unknown>)?.seats) || 1,
            metadata: {
              price: (plan.metadata as Record<string, unknown>)
                ?.price as string,
              description: (plan.metadata as Record<string, unknown>)
                ?.description as string,
              hasTrial: (
                plan.freeTrial as Record<string, unknown>
              )?.enabled?.toString(),
              trialDays: (
                plan.freeTrial as Record<string, unknown>
              )?.days?.toString(),
            },
            createdAt: plan.createdAt ? String(plan.createdAt) : undefined,
          }),
        )
        setPlans(formattedPlans)
      } else {
        toast.error("Erreur lors du chargement des plans")
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors du chargement des plans")
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case "fan":
        return <Heart className="size-5 text-pink-500" />
      case "supporter":
        return <Star className="size-5 text-yellow-500" />
      case "vip":
        return <Crown className="size-5 text-purple-500" />
      default:
        return <Crown className="size-5" />
    }
  }

  const getPlanLabel = (plan: string) => {
    switch (plan) {
      case "fan":
        return "Fan"
      case "supporter":
        return "Supporter"
      case "vip":
        return "VIP"
      default:
        return plan
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="default" className="bg-green-500">
            Actif
          </Badge>
        )
      case "canceled":
        return <Badge variant="secondary">Annulé</Badge>
      case "trialing":
        return (
          <Badge variant="outline" className="border-blue-500 text-blue-500">
            En essai
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const handleToggleStatus = async (planId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? false : true

      const { updatePlan } = await import("@/services/Plan")
      const result = await updatePlan(planId, { isActive: newStatus })

      if (result && "success" in result && result.success) {
        toast.success("Statut mis à jour")
        fetchPlans()
      } else {
        toast.error(
          result && "error" in result && result.error?.message
            ? result.error.message
            : "Erreur lors de la mise à jour",
        )
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de la mise à jour")
    }
  }

  const handleDeletePlan = async (planId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce plan ?")) {
      return
    }

    try {
      const { deletePlan } = await import("@/services/Plan")
      const result = await deletePlan(planId)

      if (result && "success" in result && result.success) {
        toast.success("Plan supprimé")
        fetchPlans()
      } else {
        toast.error(
          result && "error" in result && result.error?.message
            ? result.error.message
            : "Erreur lors de la suppression",
        )
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de la suppression")
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Liste des plans */}
      {plans.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <div className="space-y-4">
              <Crown className="size-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-medium">
                  {isOwnProfile ? "Aucun plan créé" : "Aucun plan disponible"}
                </h3>
                <p className="text-muted-foreground">
                  {isOwnProfile
                    ? "Créez votre premier plan d&apos;abonnement pour commencer à monétiser votre contenu"
                    : "Ce créateur n&apos;a pas encore créé de plans d&apos;abonnement"}
                </p>
              </div>
              {isOwnProfile && (
                <CreateSubscriptionForm
                  userId={userId}
                  onSuccess={fetchPlans}
                />
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className="relative flex-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPlanIcon(plan.plan)}
                    <CardTitle className="text-lg">
                      {getPlanLabel(plan.plan)}
                    </CardTitle>
                  </div>
                  {getStatusBadge(plan.status)}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Prix */}
                {plan.metadata?.price && (
                  <div className="flex items-center gap-2">
                    <Euro className="size-4 text-muted-foreground" />
                    <span className="font-semibold">
                      {plan.metadata.price}€
                    </span>
                    <span className="text-sm text-muted-foreground">/mois</span>
                  </div>
                )}
                {/* Sièges */}
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-muted-foreground" />
                  <span className="text-sm">
                    {plan.seats === 0
                      ? "Illimité"
                      : `${plan.seats} abonnés max`}
                  </span>
                </div>
                {/* Période d'essai */}
                {plan.metadata?.hasTrial === "true" && (
                  <div className="flex items-center gap-2">
                    <Zap className="size-4 text-muted-foreground" />
                    <span className="text-sm">
                      {plan.metadata.trialDays} jours d&apos;essai
                    </span>
                  </div>
                )}
                {/* Actions */}
                {isOwnProfile ? (
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={plan.status === "active"}
                        onCheckedChange={() =>
                          handleToggleStatus(plan.id, plan.status)
                        }
                      />
                      <span className="text-sm">Actif</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeletePlan(plan.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 border-t">
                    <Button
                      onClick={async () =>
                        await getSubscriptionsByUser(plan.id)
                      }
                      className="w-full bg-primary hover:bg-primary/90"
                    >
                      S&apos;abonnerder
                    </Button>
                  </div>
                )}
                <CardDescription>
                  {plan.metadata?.description || "Aucune description"}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
