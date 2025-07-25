"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Crown, Users, Zap, Check } from "lucide-react"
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

interface CreatorPlansDisplayProps {
  initialPlans?: CreatorPlan[]
}

export default function CreatorPlansDisplay({
  initialPlans = [],
}: CreatorPlansDisplayProps) {
  const [plans] = useState<CreatorPlan[]>(initialPlans)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  const handleSubscribe = async (planId: string) => {
    try {
      setSelectedPlan(planId)
      toast.info("Fonctionnalité d&apos;abonnement à venir")
      setTimeout(() => setSelectedPlan(null), 2000)
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de l&apos;abonnement")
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
          const isSelected = selectedPlan === plan.id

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
                          {plan.metadata?.description || "Aucune description"}
                        </p>
                      </div>
                    </div>

                    {/* Features */}
                    {features.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-muted-foreground">
                          Fonctionnalités :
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
                          par mois
                        </div>
                      </div>
                    )}

                    {/* Trial badge */}
                    {plan.metadata?.hasTrial === "true" && (
                      <Badge variant="outline" className="text-xs">
                        <Zap className="size-3 mr-1" />
                        {plan.metadata.trialDays}j essai
                      </Badge>
                    )}

                    {/* Seats info */}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="size-3" />
                      <span>
                        {plan.seats === 0 ? "Illimité" : `${plan.seats} max`}
                      </span>
                    </div>

                    {/* Subscribe button */}
                    <Button
                      size="sm"
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={isSelected}
                      className="w-full"
                    >
                      {isSelected ? (
                        <>
                          <Check className="size-4 mr-1" />
                          Traitement...
                        </>
                      ) : (
                        "S'abonner"
                      )}
                    </Button>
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
