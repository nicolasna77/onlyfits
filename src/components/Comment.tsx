import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { FunctionComponent } from "react"
import { Heart } from "lucide-react"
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
}

const Comment: FunctionComponent<CommentProps> = ({ comment }) => {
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

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-foreground">
                {comment.author.name}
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
              <Button variant="ghost" size="sm" className="">
                <Heart className="size-3 mr-1" />
                {comment.likes.length > 0 && (
                  <span className="text-xs">{comment.likes.length}</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default Comment
