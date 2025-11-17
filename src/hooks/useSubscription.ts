import { useState } from "react"
import { subscribeToCreator } from "@/services/Subscription"
import { toast } from "sonner"

type UseSubscriptionProps = {
  creatorId: string
  planName: string
  onSuccess?: () => void
  onClose?: () => void
}

export const useSubscription = ({ creatorId, planName, onSuccess, onClose }: UseSubscriptionProps) => {
  const [loading, setLoading] = useState(false)
  const handleSubscribe = async () => {
    setLoading(true)

    try {
      const result = await subscribeToCreator(creatorId, planName)

      if ("error" in result && result.error) {
        toast.error(result.error.message || "Erreur lors de l'abonnement")

        
return
      }

      if ("redirectUrl" in result && result.redirectUrl) {
        window.location.href = result.redirectUrl
      } else if ("success" in result && result.success) {
        toast.success("Abonnement réussi !")
        onClose?.()
        onSuccess?.()
        window.location.reload()
      }
    } catch (error) {
      console.error("Erreur lors de l'abonnement:", error)
      toast.error("Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    handleSubscribe,
  }
}