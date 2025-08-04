import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import type { FunctionComponent } from "react"
import { Heart, MessageCircle } from "lucide-react"

type CommentProps = {
  comment: {
    _id: string
    text: string
    createdAt: Date
    likes: string[]
    author: string
  }
}

const Comment: FunctionComponent<CommentProps> = ({ comment }) => {
  return (
    <Card className="border-0 flex flex-col gap-2 shadow-none bg-muted/30 w-full">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="size-8 flex-shrink-0">
            <AvatarImage src={undefined} />
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              U
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-foreground">
                Utilisateur
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(comment.createdAt).toLocaleDateString("fr-FR", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <p className="text-sm text-foreground leading-relaxed mb-3">
              {comment.text}
            </p>

            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <Heart className="size-3 mr-1" />
                {comment.likes.length > 0 && (
                  <span className="text-xs">{comment.likes.length}</span>
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <MessageCircle className="size-3 mr-1" />
                Répondre
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default Comment
