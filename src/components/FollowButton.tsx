"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, UserCheck, UserPlus } from "lucide-react"
import { followUser, unfollowUser } from "@/services/Follow"
import { toast } from "sonner"

interface FollowButtonProps {
  userId: string
  initialIsFollowing: boolean
  className?: string
  variant?: "default" | "secondary" | "outline"
  size?: "default" | "sm" | "lg"
}

function getButtonIcon(loading: boolean, isUserFollowing: boolean) {
  if (loading) {
    return <Loader2 className="size-4 animate-spin" />
  }

  if (isUserFollowing) {
    return <UserCheck className="size-4" />
  }

  return <UserPlus className="size-4" />
}

function getButtonText(loading: boolean, isUserFollowing: boolean) {
  if (isUserFollowing) {
    return "Suivi"
  }

  return "Suivre"
}

async function handleFollowAction(
  isUserFollowing: boolean,
  userId: string,
  setIsUserFollowing: (v: boolean) => void,
  setLoading: (v: boolean) => void,
) {
  setLoading(true)

  try {
    if (isUserFollowing) {
      const result = await unfollowUser(userId)

      if ("success" in result && result.success) {
        setIsUserFollowing(false)
        toast.success("Vous ne suivez plus cet utilisateur")
      } else if ("error" in result) {
        toast.error(result.error.message || "Erreur lors de l'arrêt du suivi")
      }
    } else {
      const result = await followUser(userId)

      if ("success" in result && result.success) {
        setIsUserFollowing(true)
        toast.success("Vous suivez maintenant cet utilisateur")
      } else if ("error" in result) {
        toast.error(result.error.message || "Erreur lors du suivi")
      }
    }
  } catch (error) {
    console.error("Erreur:", error)
    toast.error("Une erreur est survenue")
  } finally {
    setLoading(false)
  }
}

export default function FollowButton({
  userId,
  initialIsFollowing,
  size = "default",
}: FollowButtonProps) {
  const [isUserFollowing, setIsUserFollowing] = useState(initialIsFollowing)
  const [loading, setLoading] = useState(false)
  const handleFollow = () =>
    handleFollowAction(isUserFollowing, userId, setIsUserFollowing, setLoading)

  return (
    <Button
      variant={isUserFollowing ? "outline" : "secondary"}
      size={size}
      onClick={handleFollow}
      disabled={loading}
    >
      {getButtonIcon(loading, isUserFollowing)}
      {getButtonText(loading, isUserFollowing)}
    </Button>
  )
}
