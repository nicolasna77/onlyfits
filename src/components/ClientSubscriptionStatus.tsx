"use client"

import { Badge } from "@/components/ui/badge"
import { Crown } from "lucide-react"

interface ClientSubscriptionStatusProps {
  isSubscribed?: boolean
}

export default function ClientSubscriptionStatus({
  isSubscribed,
}: ClientSubscriptionStatusProps) {
  console.log("🎭 ClientSubscriptionStatus props:", { isSubscribed })

  if (isSubscribed) {
    console.log("✅ Affichage du badge Abonné")

    return (
      <Badge variant="default" className="bg-green-500">
        <Crown className="size-3 mr-1" />
        Abonné
      </Badge>
    )
  }

  return null
}
