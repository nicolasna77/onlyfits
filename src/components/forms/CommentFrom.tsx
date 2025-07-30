"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, LogIn } from "lucide-react"
import { addComment } from "@/services/Comment"
import { authClient } from "@/lib/auth-client"

type CommentFromProps = {
  contentId: string
  commentsLength: number
  userSession: {
    user: {
      id: string
      name: string
    }
  } | null
  onClose?: () => void
}

const CommentFrom = ({
  contentId,
  commentsLength,
  userSession,
  onClose,
}: CommentFromProps) => {
  const [commentText, setCommentText] = useState("")
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string>("")
  const router = useRouter()
  const { data: session } = authClient.useSession()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!commentText.trim()) {
      setError("Le commentaire ne peut pas être vide")
      return
    }

    if (!userSession) {
      router.push("/auth/sign-in")
      return
    }

    startTransition(async () => {
      setError("")
      const result = await addComment(commentText, contentId, commentsLength)

      if ("error" in result) {
        setError(result.error.message.join(", "))
      } else {
        setCommentText("")
        onClose?.()
        router.refresh()
      }
    })
  }

  const redirectToSignIn = () => {
    router.push("/auth/sign-in")
  }

  if (!session) {
    return (
      <div className="p-4 border-t border-border">
        <Button
          onClick={redirectToSignIn}
          variant="ghost"
          className="w-full gap-2 text-muted-foreground hover:text-foreground"
        >
          <LogIn className="w-4 h-4" />
          Se connecter pour commenter
        </Button>
      </div>
    )
  }

  return (
    <div className="p-4 border-t border-border space-y-3">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-start gap-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {session.user.name?.charAt(0) || "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea
              value={commentText}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setCommentText(e.target.value)
              }
              placeholder="Écrivez votre commentaire..."
              className="resize-none min-h-16"
              disabled={isPending}
              rows={2}
            />
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setCommentText("")
                  setError("")
                  onClose?.()
                }}
                disabled={isPending}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={isPending || !commentText.trim()}
                size="sm"
                className="gap-2"
              >
                <Send className="w-3 h-3" />
                {isPending ? "Publication..." : "Publier"}
              </Button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-2">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
      </form>
    </div>
  )
}

export default CommentFrom
