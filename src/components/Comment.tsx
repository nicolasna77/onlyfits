"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { FunctionComponent } from "react"
import { Heart, Edit, Trash2, Check, X, MoreVertical } from "lucide-react"
import { useState, useTransition, useMemo, useEffect } from "react"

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
      image: string
    }
  }
  contentId: string
  onCommentUpdate?: () => void
  onOptimisticDelete?: (commentId: string) => void
}

const Comment: FunctionComponent<CommentProps> = ({
  comment,
  contentId,
  onCommentUpdate,
  onOptimisticDelete,
}) => {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.text)
  const [likesCount, setLikesCount] = useState(comment.likes.length)
  const [isLiked, setIsLiked] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [isClient, setIsClient] = useState(false)
  const router = useRouter()

  // Ensure client-only rendering for session-dependent features
  useEffect(() => {
    setIsClient(true)
    if (session?.user?.id) {
      setIsLiked(comment.likes.includes(session.user.id))
    }
  }, [session?.user?.id, comment.likes])

  // Memoize computed values to prevent unnecessary re-renders
  const isAuthor = useMemo(
    () => isClient && session?.user?.id === comment.author._id,
    [isClient, session?.user?.id, comment.author._id]
  )
  
  const shouldShowDropdown = useMemo(
    () => isClient && isAuthor && !isEditing && !sessionPending,
    [isClient, isAuthor, isEditing, sessionPending]
  )

  const handleDelete = async () => {
    if (!session?.user?.id) {
      router.push("/auth/sign-in")
      return
    }

    startTransition(async () => {
      onOptimisticDelete?.(comment._id)

      try {
        const deleter = await deleteComment(comment._id, contentId)

        if (deleter && "error" in deleter) {
          console.error("Delete failed:", deleter.error.message)
          onCommentUpdate?.()
        }
      } catch (error) {
        console.error("Error deleting comment:", error)
        router.refresh()
      }
    })
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSaveEdit = async () => {
    if (!editText.trim()) return

    const update = await updateComment(comment._id, editText, contentId)
    if (update && "success" in update) {
      setIsEditing(false)
      onCommentUpdate?.()
    }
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

    const like = await likeComment(comment._id, contentId)
    if (like && "success" in like) {
      setIsLiked(like.liked)
      setLikesCount(like.likesCount)
    }
  }
  return (
    <article className="text-base  border-t border-border first:border-t-0">
      <div className="p-4">
        <footer className="flex justify-between items-center mb-2">
          <div className="flex items-center">
            <div className="inline-flex items-center mr-3 text-sm text-foreground font-semibold">
              <AvatarUser
                user={{
                  _id: comment.author._id,
                  name: comment.author.name,
                  image: comment.author.image,
                }}
                className="mr-2 w-6 h-6"
              />
              {comment.author.name}
            </div>
            <time className="text-sm text-muted-foreground">
              {new Date(comment.createdAt).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </div>

          {shouldShowDropdown && (
            <DropdownMenu key={`comment-dropdown-${comment._id}`}>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex items-center p-2 text-sm font-medium text-center text-muted-foreground bg-background rounded-lg hover:bg-accent focus:ring-4 focus:outline-none focus:ring-ring/50">
                  <MoreVertical className="w-4 h-4" />
                  <span className="sr-only">Comment settings</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  disabled={isPending}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {isPending ? "Suppression..." : "Supprimer"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </footer>

        {isEditing ? (
          <div className="space-y-3 mb-4">
            <div className="py-2 px-4 bg-background rounded-lg border border-border">
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="px-0 w-full text-sm text-foreground border-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground bg-background resize-none"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveEdit}>
                <Check className="w-3 h-3 mr-1" />
                Enregistrer
              </Button>
              <Button onClick={handleCancelEdit}>
                <X className="w-3 h-3 mr-1" />
                Annuler
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground mb-4">{editText}</p>
        )}

        <div className="flex items-center space-x-4">
          <Button
            type="button"
            size={"icon"}
            onClick={handleLike}
            variant="secondary"
          >
            <Heart
              className={`mr-1.5 w-3.5 h-3.5 ${isLiked ? "fill-current" : ""}`}
            />
          </Button>
          {likesCount > 0 && `${likesCount} J'`}
        </div>
      </div>
    </article>
  )
}

export default Comment
