"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Crown, Euro } from "lucide-react"
import DeletePlan from "./DeletePlan"

interface SubscriptionPlan {
  id: string
  plan: string
  name?: string
  status: string
  seats?: number
  price?: string
  description?: string
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
  createdAt?: string
}

interface CreatorPlanProps {
  plan: SubscriptionPlan
  isOwnProfile?: boolean
  onToggleStatus?: (planId: string, currentStatus: string) => void
  onDelete?: (planId: string) => void
}

const getPlanIcon = () => <Crown className="size-5 text-primary" />

export default function CreatorPlanItem({
  plan,
  isOwnProfile = false,
  onToggleStatus,
  onDelete,
}: CreatorPlanProps) {
  const planName = plan.plan || plan.name || "Plan sans nom"
  const planPrice = plan.metadata?.price || plan.price
  const planDescription = plan.metadata?.description || plan.description

  return (
    <Card className="relative">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {getPlanIcon()}
            <CardTitle className="text-base sm:text-lg">{planName}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {planPrice && (
          <div className="flex items-center gap-2">
            <Euro className="size-4 text-muted-foreground" />
            <span className="font-semibold text-lg sm:text-xl">
              {planPrice}€
            </span>
            <span className="text-xs sm:text-sm text-muted-foreground">
              /mois
            </span>
          </div>
        )}
        <CardDescription className="text-sm sm:text-base">
          {planDescription || "Aucune description"}
        </CardDescription>
        {isOwnProfile && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Switch
                checked={plan.status === "active"}
                onCheckedChange={() => onToggleStatus?.(plan.id, plan.status)}
              />
            </div>
            <div className="flex items-center gap-2">
              <DeletePlan
                planId={plan.id}
                planName={planName}
                onDelete={onDelete}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
