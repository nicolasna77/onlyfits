"use client"

import { Button } from "@/components/ui/button"
import { addLike } from "@/services/Content"
import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"

type Props = {
  number_of_likes: number
  id: string
  userLiked: boolean
}

const Likes: React.FC<Props> = ({ id, number_of_likes, userLiked }) => {
  const [likesCount, setLikesCount] = useState(number_of_likes)
  const [isLiked, setIsLiked] = useState(userLiked)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const handleLike = async () => {
    try {
      setLoading(true)
      const res = await addLike(id)
      if ("error" in res) {
        if (res.error.code === 401) {
          return router.push("/auth/sign-in")
        }
        return
      }
      setIsLiked(!isLiked)
      setLikesCount(res.likes)
    } catch (error) {
      console.error("Error liking content:", error)
    } finally {
      setLoading(false)
    }
  }
  console.log(isLiked)

  return (
    <Button
      onClick={handleLike}
      disabled={loading}
      variant="ghost"
      className="py-3 h-auto rounded-none hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
    >
      {isLiked ? (
        <Heart color="red" fill={"red"} className="w-4 h-4 mr-2" />
      ) : (
        <Heart className="w-4 h-4 mr-2" />
      )}
      <span>{likesCount}</span>
    </Button>
  )
}

export default Likes
