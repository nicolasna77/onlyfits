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

import { Crown, Euro, Heart, Star, Trash2, Zap } from "lucide-react"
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
            plan: String(plan.name),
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
            ? Array.isArray(result.error.message)
              ? result.error.message[0]
              : result.error.message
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
            ? Array.isArray(result.error.message)
              ? result.error.message[0]
              : result.error.message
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
                    ? "Créez votre plan d&apos;abonnement pour commencer à monétiser votre contenu"
                    : "Ce créateur n&apos;a pas encore créé de plan d&apos;abonnement"}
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
        <Card className="relative">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getPlanIcon(plans[0].plan)}
                <CardTitle className="text-lg">
                  {getPlanLabel(plans[0].plan)}
                </CardTitle>
              </div>
              {getStatusBadge(plans[0].status)}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Prix */}
            {plans[0].metadata?.price && (
              <div className="flex items-center gap-2">
                <Euro className="size-4 text-muted-foreground" />
                <span className="font-semibold">
                  {plans[0].metadata.price}€
                </span>
                <span className="text-sm text-muted-foreground">/mois</span>
              </div>
            )}
            {/* Période d'essai */}
            {plans[0].metadata?.hasTrial === "true" && (
              <div className="flex items-center gap-2">
                <Zap className="size-4 text-muted-foreground" />
                <span className="text-sm">
                  {plans[0].metadata.trialDays} jours d&apos;essai
                </span>
              </div>
            )}
            {/* Actions */}
            {isOwnProfile && (
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={plans[0].status === "active"}
                    onCheckedChange={() =>
                      handleToggleStatus(plans[0].id, plans[0].status)
                    }
                  />
                  <span className="text-sm">Actif</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeletePlan(plans[0].id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            )}
            <CardDescription>
              {plans[0].metadata?.description || "Aucune description"}
            </CardDescription>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
