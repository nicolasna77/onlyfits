"use client"

import { Button } from "@/components/ui/button"
import { addLike } from "@/services/Content"
import { Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import React, { useState, useTransition } from "react"
import { toast } from "sonner"

type Props = {
  number_of_likes: number
  id: string
  userLiked: boolean
}

const Likes: React.FC<Props> = ({ id, number_of_likes, userLiked }) => {
  const [likesCount, setLikesCount] = useState(number_of_likes)
  const [isLiked, setIsLiked] = useState(userLiked)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleLike = async () => {
    if (isPending) return // Éviter les clics multiples

    startTransition(async () => {
      // Optimistic update - mise à jour immédiate de l'UI
      const newIsLiked = !isLiked
      const newLikesCount = newIsLiked ? likesCount + 1 : likesCount - 1

      setIsLiked(newIsLiked)
      setLikesCount(newLikesCount)

      try {
        const result = await addLike(id)

        if (!result || "error" in result) {
          // Annuler l'optimistic update en cas d'erreur
          setIsLiked(isLiked)
          setLikesCount(likesCount)

          if (result && "error" in result && result.error.code === 401) {
            toast.error("Vous devez être connecté pour liker")
            router.push("/auth/sign-in")
            return
          }

          toast.error("Erreur lors du like")
          return
        }

        // Mettre à jour avec la valeur réelle du serveur
        setLikesCount(result.likes)
      } catch (error) {
        // Annuler l'optimistic update en cas d'erreur réseau
        setIsLiked(isLiked)
        setLikesCount(likesCount)
        console.error("Erreur lors du like:", error)
        toast.error("Erreur de connexion")
      }
    })
  }

  return (
    <Button
      onClick={handleLike}
      disabled={isPending}
      variant="ghost"
      className="py-3 h-auto rounded-none hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors disabled:opacity-50"
    >
      {isLiked ? (
        <Heart className="w-4 h-4 mr-2 text-red-500 fill-red-500 transition-colors" />
      ) : (
        <Heart className="w-4 h-4 mr-2 transition-colors" />
      )}
      <span>{likesCount}</span>
    </Button>
  )
}

export default Likes
