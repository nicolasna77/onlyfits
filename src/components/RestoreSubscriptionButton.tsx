"use client"

import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface RestoreSubscriptionButtonProps {
  subscriptionId?: string
  onRefresh?: () => void
}

export default function RestoreSubscriptionButton({
  subscriptionId,
  onRefresh,
}: RestoreSubscriptionButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          const { restoreSubscription } = await import(
            "@/services/Subscription"
          )
          const result = await restoreSubscription({
            subscriptionId,
          })

          if (result.error) {
            toast.error(
              result.error.message ||
                "Erreur lors de la réactivation",
            )
          } else {
            toast.success("Abonnement réactivé avec succès !")
            onRefresh?.()
          }
        } catch (error) {
          console.error("Erreur lors de la réactivation:", error)
          toast.error("Erreur lors de la réactivation")
        }
      }}
    >
      Réactiver l'abonnement
    </Button>
  )
}