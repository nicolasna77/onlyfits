"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Check, Heart, HeartIcon, Loader2 } from "lucide-react"
import { followUser, unfollowUser } from "@/services/Follow"
import { toast } from "sonner"

interface FollowButtonProps {
  userId: string
  initialIsFollowing: boolean
  className?: string
  variant?: "default" | "secondary" | "outline"
  size?: "default" | "sm" | "lg"
}

export default function FollowButton({
  userId,
  initialIsFollowing,
  size = "default",
}: FollowButtonProps) {
  const [isUserFollowing, setIsUserFollowing] = useState(initialIsFollowing)
  const [loading, setLoading] = useState(false)
  const handleFollow = async () => {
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

  return (
    <Button
      variant={isUserFollowing ? "default" : "secondary"}
      size={size}
      onClick={handleFollow}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : isUserFollowing ? (
        <HeartIcon className="size-4 fill-current" />
      ) : (
        <Heart className="size-4" />
      )}

      {loading ? "..." : isUserFollowing ? "Suivi" : "Suivre"}
      {isUserFollowing && <Check />}
    </Button>
  )
}
