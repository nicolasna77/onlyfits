"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import type { FunctionComponent } from "react"
import { Heart, Edit, Trash2, Check, X } from "lucide-react"
import { useState, useTransition } from "react"

import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { deleteComment, updateComment, likeComment } from "@/services/Comment"
import AvatarUser from "./AvatarUser"

type CommentProps = {
  comment: {
    _id: string
    text: string
    createdAt: string
    likes: string[]
    author: {
      _id: string
      name: string
      image?: string
    }
  }
  contentId: string
  onCommentUpdate?: () => void
}

const Comment: FunctionComponent<CommentProps> = ({
  comment,
  contentId,
  onCommentUpdate,
}) => {
  const { data: session } = authClient.useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.text)
  const [likesCount, setLikesCount] = useState(comment.likes.length)
  const [isLiked, setIsLiked] = useState(
    session?.user?.id ? comment.likes.includes(session.user.id) : false,
  )
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const isAuthor = session?.user?.id === comment.author._id

  const handleDelete = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce commentaire ?")) return

    startTransition(async () => {
      const result = await deleteComment(comment._id, contentId)
      if (result && "success" in result) {
        onCommentUpdate?.()
      }
    })
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSaveEdit = async () => {
    if (!editText.trim()) return

    startTransition(async () => {
      const result = await updateComment(comment._id, editText, contentId)
      if (result && "success" in result) {
        setIsEditing(false)
        onCommentUpdate?.()
      }
    })
  }

  const handleCancelEdit = () => {
    setEditText(comment.text)
    setIsEditing(false)
  }

  const handleLike = async () => {
    if (!session) {
      router.push("/auth/sign-in")
      return
    }

    startTransition(async () => {
      const result = await likeComment(comment._id, contentId)
      if (result && "success" in result) {
        setIsLiked(result.liked)
        setLikesCount(result.likesCount)
      }
    })
  }
  return (
    <Card className="border-0 flex flex-col gap-2 shadow-none bg-muted w-full">
      <CardContent>
        <div className="flex items-start gap-3">
          <AvatarUser
            user={{
              _id: comment.author._id,
              name: comment.author.name,
              image: comment.author.image,
            }}
            className="size-8 flex-shrink-0"
          />

          <div className="flex-1 w-full justify-between min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {comment.author.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>

              {isAuthor && !isEditing && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEdit}
                    disabled={isPending}
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    disabled={isPending}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-2 mb-3">
                <Textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="resize-none min-h-16"
                  disabled={isPending}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSaveEdit}
                    disabled={isPending || !editText.trim()}
                  >
                    <Check className="w-3 h-3 mr-1" />
                    publier
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={isPending}
                  >
                    <X className="w-3 h-3 mr-1" />
                    Annuler
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-foreground leading-relaxed mb-3">
                {comment.text}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  disabled={isPending}
                  className={isLiked ? "text-red-500" : ""}
                >
                  <Heart
                    className={`size-3 mr-1 ${isLiked ? "fill-current" : ""}`}
                  />
                  {likesCount > 0 && (
                    <span className="text-xs">{likesCount}</span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default Comment
