"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { subscribeToCreator } from "@/services/Subscription"
import { Crown, Euro, Star, UserPlus } from "lucide-react"
import { useState, type ReactNode } from "react"
import { toast } from "sonner"

interface CreatorPlan {
  id: string
  name: string
  price?: string
  description?: string
  hasTrial?: string
  trialDays?: string
}

interface Creator {
  id: string
  name: string
  profileImage?: string
  bio?: string
  profession?: string
  subscribersCount?: number
}

interface SubscriptionModalProps {
  creator: Creator
  plan: CreatorPlan
  children?: ReactNode
}

export default function SubscriptionModal({
  creator,
  plan,
  children,
}: SubscriptionModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const handleSubscribe = async () => {
    setLoading(true)

    try {
      const result = await subscribeToCreator(creator.id, plan.name)

      if ("error" in result && result.error) {
        toast.error(result.error.message || "Erreur lors de l'abonnement")

        return
      }

      if ("redirectUrl" in result && result.redirectUrl) {
        window.location.href = result.redirectUrl
      } else if ("success" in result && result.success) {
        toast.success("Abonnement réussi !")
        setOpen(false)
        window.location.reload()
      }
    } catch (error) {
      console.error("Erreur lors de l'abonnement:", error)
      toast.error("Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="gap-2">
            <UserPlus className="size-4" />
            S&apos;abonner
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="size-5 text-primary" />
            S&apos;abonner à {creator.name}
          </DialogTitle>
          <DialogDescription>
            Soutenez ce créateur et accédez à son contenu exclusif
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profil du créateur */}
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage
                src={creator.profileImage || "/default-avatar.png"}
                alt={creator.name}
              />
              <AvatarFallback>{creator.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{creator.name}</h3>
              {creator.profession && (
                <p className="text-sm text-muted-foreground font-medium">
                  {creator.profession}
                </p>
              )}
              {creator.bio && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {creator.bio}
                </p>
              )}
              {creator.subscribersCount !== undefined && (
                <div className="flex items-center gap-1 mt-1">
                  <Star className="size-3 text-yellow-500" />
                  <span className="text-xs text-muted-foreground">
                    {creator.subscribersCount} abonnés
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Plan d'abonnement */}
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-lg">{plan.name}</h4>
                  <Badge
                    variant="outline"
                    className="border-primary text-primary"
                  >
                    Premium
                  </Badge>
                </div>

                {plan.price && (
                  <div className="flex items-center gap-2">
                    <Euro className="size-4 text-muted-foreground" />
                    <span className="font-bold text-xl">{plan.price}€</span>
                    <span className="text-sm text-muted-foreground">/mois</span>
                  </div>
                )}

                {plan.description && (
                  <p className="text-sm text-muted-foreground">
                    {plan.description}
                  </p>
                )}

                {plan.hasTrial === "true" && plan.trialDays && (
                  <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                      🎉 Essai gratuit de {plan.trialDays} jours inclus !
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Avantages */}
          <div className="space-y-2">
            <h5 className="font-medium text-sm">Ce que vous obtenez :</h5>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Crown className="size-3 text-primary" />
                Accès aux contenus exclusifs
              </li>
              <li className="flex items-center gap-2">
                <Crown className="size-3 text-primary" />
                Support prioritaire du créateur
              </li>
              <li className="flex items-center gap-2">
                <Crown className="size-3 text-primary" />
                Badge d&apos;abonné premium
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={loading}
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubscribe}
            disabled={loading}
            className="bg-primary hover:bg-primary/90"
          >
            {loading
              ? "Traitement..."
              : plan.hasTrial === "true"
                ? "Commencer l'essai gratuit"
                : `S'abonner pour ${plan.price}€/mois`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
