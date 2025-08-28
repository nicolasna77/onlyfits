"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import { UserMinus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface UnsubscriptionProps {
  subscriptionId: string
  creatorName: string
  onSuccess?: () => void
}

const Unsubscription = ({
  subscriptionId,
  creatorName,
  onSuccess,
}: UnsubscriptionProps) => {
  const [loading, setLoading] = useState(false)
  const handleUnsubscribe = async () => {
    setLoading(true)

    try {
      const { unsubscribeFromCreator } = await import("@/services/Subscription")
      const result = await unsubscribeFromCreator(
        subscriptionId,
        window.location.href,
      )

      if (result.error) {
        toast.error(result.error.message || "Erreur lors du désabonnement")
      } else if (result.url && result.redirect) {
        window.location.replace(result.url)
      } else if (result.success) {
        toast.success(
          "Désabonnement réussi ! L'abonnement restera actif jusqu'à la fin de la période.",
        )
        onSuccess?.()
      }
    } catch (error) {
      console.error("Erreur lors du désabonnement:", error)
      toast.error("Erreur lors du désabonnement")
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogForm
      trigger={
        <Button variant="outline" className="gap-2">
          <UserMinus className="size-4" />
          Se désabonner
        </Button>
      }
      title={`Se désabonner de ${creatorName}`}
      description="Êtes-vous sûr de vouloir vous désabonner ? Vous perdrez l'accès au contenu exclusif."
      maxWidth="sm"
      onSubmit={handleUnsubscribe}
      loading={loading}
      submitText="Confirmer le désabonnement"
    >
      {() => (
        <div className="space-y-4 px-6 pt-4 pb-6">
          <p className="text-sm text-muted-foreground">
            Cette action annulera votre abonnement et vous perdrez l'accès au
            contenu exclusif de {creatorName}.
          </p>
          <p className="text-sm font-medium">
            Votre abonnement restera actif jusqu'à la fin de la période de
            facturation en cours.
          </p>
        </div>
      )}
    </DialogForm>
  )
}

export default Unsubscription
