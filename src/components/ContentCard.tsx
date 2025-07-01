import Comment from "@/components/Comment"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Contents } from "@/models/Content"
import { Users } from "@/models/User"
import Image from "next/image"
import Link from "next/link"
import { FunctionComponent } from "react"
import { Heart, MessageCircle, Bookmark, Share2, Calendar } from "lucide-react"

type ContentCardProps = {
  content: Contents & { creator: Users }
}

const ContentCard: FunctionComponent<ContentCardProps> = ({ content }) => {
  const isUserPage = content.creator.name === undefined

  return (
    <Card className="overflow-hidden">
      {!isUserPage && (
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href={`/user/${content.creator._id}`}>
                <Avatar className="size-10 ring-2 ring-primary/10">
                  <AvatarImage
                    src={content.creator.profileImage || "/default-avatar.png"}
                  />
                  <AvatarFallback className="bg-primary/5 text-primary font-medium">
                    {content.creator.name?.split(" ")[0][0]}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="space-y-1">
                <Link href={`/user/${content.creator._id}`}>
                  <CardTitle className="text-base hover:underline transition-colors">
                    {content.creator.name}
                  </CardTitle>
                </Link>
                <CardDescription className="flex items-center gap-1 text-xs">
                  <Calendar className="size-3" />
                  {new Date(content.createdAt).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">
              {content.type}
            </Badge>
          </div>
        </CardHeader>
      )}

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold leading-tight">
            {content.title}
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            {content.description}
          </p>
        </div>

        {content.type === "image" && (
          <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
            <Image
              src={content.url}
              alt={content.title}
              fill
              className="object-cover transition-transform hover:scale-105"
              unoptimized={true}
            />
          </div>
        )}

        {content.type === "video" && (
          <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
            <iframe
              src={content.url}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title={content.title}
            />
          </div>
        )}
      </CardContent>

      <Separator />

      <CardFooter className="flex flex-col space-y-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="gap-2">
              <Heart className="size-4" />
              <span className="text-sm">J&apos;aime</span>
            </Button>

            <Button variant="ghost" size="sm" className="gap-2">
              <MessageCircle className="size-4" />
              <span className="text-sm">Commenter</span>
            </Button>

            <Button variant="ghost" size="sm" className="gap-2">
              <Share2 className="size-4" />
              <span className="text-sm">Partager</span>
            </Button>
          </div>

          <Button variant="ghost" size="sm" className="gap-2">
            <Bookmark className="size-4" />
            <span className="text-sm">Sauvegarder</span>
          </Button>
        </div>

        {content.commentsSubset.length > 0 && (
          <div className="max-w-lg">
            <Separator />
            <div className="space-y-3 w-full">
              {content.commentsSubset.map((comment, index) => (
                <Comment
                  key={index}
                  comment={{
                    ...comment,
                    _id: comment._id.toString(),
                    author: comment.author.toString(),
                    likes: comment.likes.map((like) => like.toString()),
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  )
}

export default ContentCard
