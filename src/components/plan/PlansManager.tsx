"use client"

import { Card, CardContent } from "@/components/ui/card"
import { useSubscriptionPlans } from "@/hooks/useSubscriptionPlans"

import { Crown } from "lucide-react"
import CreateSubscription from "./CreatePlan"
import CreatorPlanItem from "./CreatorPlanItem"

interface SubscriptionPlansManagerProps {
  userId: string
  isOwnProfile?: boolean
}

export default function PlansManager({
  userId,
  isOwnProfile = false,
}: SubscriptionPlansManagerProps) {
  const { plans, fetchPlans, togglePlanStatus, deletePlanById } =
    useSubscriptionPlans(userId)

  return (
    <div className="space-y-6 flex">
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
                <CreateSubscription userId={userId} onSuccess={fetchPlans} />
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <CreatorPlanItem
          plan={plans[0]}
          isOwnProfile={isOwnProfile}
          onToggleStatus={togglePlanStatus}
          onDelete={deletePlanById}
        />
      )}
    </div>
  )
}
