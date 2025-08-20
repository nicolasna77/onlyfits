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
} from "@/services/Subscription"
import { Check, Crown, Euro, Zap } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

interface CreatorPlan {
  id: string
  name: string
  price?: string
  description?: string
  hasTrial?: string
  trialDays?: string
}

interface UserSubscriptionStatus {
  isSubscribed: boolean
  subscription?: {
    _id: string
    plan: string
    status: string
  }
}

interface CreatorPlanCardProps {
  plan: CreatorPlan
  subscriptionStatus?: UserSubscriptionStatus
  onSubscriptionChange?: () => void
}

export default function CreatorPlanCard({
  plan,
  subscriptionStatus,
  onSubscriptionChange,
}: CreatorPlanCardProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const handleSubscribe = async () => {
    try {
      setLoading(true)
      console.log("🎯 Début handleSubscribe avec plan:", plan.name)

      const result = await createUserSubscription(plan.name)
      console.log("📥 Résultat createUserSubscription:", result)

      if (result && "error" in result && result.error) {
        console.error("❌ Erreur dans createUserSubscription:", result.error)
        toast.error(
          (Array.isArray(result.error.message)
            ? result.error.message[0]
            : result.error.message) || "Erreur lors de l'abonnement",
        )

        return
      }

      // Si BetterAuth retourne une URL de checkout, rediriger vers Stripe
      if (result && "checkoutUrl" in result && result.checkoutUrl) {
        console.log("🔗 Redirection vers Stripe checkout:", result.checkoutUrl)
        window.location.href = result.checkoutUrl as string

        return
      }

      console.log("✅ Abonnement créé avec succès!")
      toast.success("Abonnement créé avec succès!")
      onSubscriptionChange?.()

      // Rafraîchir la page pour mettre à jour le statut
      setTimeout(() => {
        console.log("🔄 Refresh de la page...")
        router.refresh()
      }, 1000)
    } catch (error) {
      console.error("💥 Erreur dans handleSubscribe:", error)
      toast.error("Erreur lors de l'abonnement")
    } finally {
      setLoading(false)
    }
  }
  const handleUnsubscribe = async () => {
    if (!subscriptionStatus?.subscription?._id) {
      return
    }

    try {
      setLoading(true)
      const result = await cancelUserSubscription(
        subscriptionStatus.subscription._id,
      )

      if (result && "error" in result && result.error) {
        toast.error(
          (Array.isArray(result.error.message)
            ? result.error.message[0]
            : result.error.message) || "Erreur lors de l'annulation",
        )

        return
      }

      toast.success("Abonnement annulé avec succès")
      onSubscriptionChange?.()

      // Rafraîchir la page pour mettre à jour le statut
      setTimeout(() => {
        router.refresh()
      }, 1000)
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de l'annulation")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="size-5" />
          Plan d&apos;abonnement
        </CardTitle>
        <CardDescription>Soutenez ce créateur</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg">{plan.name}</h3>
          {plan.description && (
            <p className="text-sm text-muted-foreground">{plan.description}</p>
          )}
        </div>

        {plan.price && (
          <div className="flex items-center gap-2">
            <Euro className="size-4 text-muted-foreground" />
            <span className="text-2xl font-bold">{plan.price}€</span>
            <span className="text-sm text-muted-foreground">/mois</span>
          </div>
        )}

        {plan.hasTrial === "true" && plan.trialDays && (
          <Badge variant="outline" className="text-xs">
            <Zap className="size-3 mr-1" />
            {plan.trialDays} jours d&apos;essai gratuit
          </Badge>
        )}

        {subscriptionStatus?.isSubscribed ? (
          <Button
            variant="destructive"
            onClick={handleUnsubscribe}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Check className="size-4 mr-1" />
                Traitement...
              </>
            ) : (
              "Se désabonner"
            )}
          </Button>
        ) : (
          <Button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Check className="size-4 mr-1" />
                Traitement...
              </>
            ) : (
              "S'abonner"
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
