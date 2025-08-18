"use client"

import { Badge } from "@/components/ui/badge"
import { Crown } from "lucide-react"
import { useRouter } from "next/navigation"

interface ClientSubscriptionStatusProps {
  isSubscribed?: boolean
}

export default function ClientSubscriptionStatus({
  isSubscribed,
}: ClientSubscriptionStatusProps) {
  const router = useRouter()

  console.log("🎭 ClientSubscriptionStatus props:", { isSubscribed })

  // Exposer une fonction pour rafraîchir la page
  if (typeof window !== "undefined") {
    ;(window as any).refreshSubscriptionStatus = () => {
      router.refresh()
    }
  }

  if (isSubscribed) {
    console.log("✅ Affichage du badge Abonné")
    return (
      <Badge variant="default" className="bg-green-500">
        <Crown className="size-3 mr-1" />
        Abonné
      </Badge>
    )
  }

  console.log("❌ Pas d'affichage du badge (isSubscribed:", isSubscribed, ")")
  return null
}