"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Crown, Euro, Calendar } from "lucide-react"
import DeletePlanButton from "./DeletePlanButton"
import EditPlanButton from "./EditPlanButton"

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
  onDelete?: (planId: string) => void
  onSuccess?: () => void // Callback appelé après succès d'une action
}

export default function CreatorPlanItem({
  plan,
  isOwnProfile = false,
  onDelete,
  onSuccess,
}: CreatorPlanProps) {
  const planName = plan.plan || plan.name || "Plan sans nom"
  const planPrice = plan.metadata?.price || plan.price
  const planDescription = plan.metadata?.description || plan.description
  const hasTrial = plan.metadata?.hasTrial === "true"
  const trialDays = plan.metadata?.trialDays || "7"

  return (
    <Card className="overflow-hidden transition-all duration-200 hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Crown className="size-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold">
                {planName}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                {planPrice && (
                  <>
                    <div className="flex items-baseline gap-1">
                      <Euro className="size-4 text-muted-foreground" />
                      <span className="text-2xl font-bold text-foreground">
                        {planPrice}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        €/mois
                      </span>
                    </div>
                    {hasTrial && (
                      <Badge variant="outline" className="text-xs font-medium">
                        <Calendar className="size-3 mr-1" />
                        {trialDays}j essai
                      </Badge>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
          {plan.status === "active" && (
            <Badge variant="default" className="text-xs">
              Actif
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <CardDescription className="text-sm leading-relaxed">
          {planDescription || "Aucune description disponible pour ce plan."}
        </CardDescription>
      </CardContent>

      {isOwnProfile && (
        <>
          <Separator />
          <CardFooter>
            <div className="flex items-center justify-end gap-2 w-full">
              <EditPlanButton plan={plan} onSuccess={onSuccess} />
              <DeletePlanButton
                planId={plan.id}
                planName={planName}
                onDelete={onDelete}
              />
            </div>
          </CardFooter>
        </>
      )}
    </Card>
  )
}
