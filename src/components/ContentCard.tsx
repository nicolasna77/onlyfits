"use client"
import Comment from "@/components/Comment"
import Likes from "@/components/Likes"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import { Bookmark, Calendar, MessageCircle, Share2 } from "lucide-react"
import Link from "next/link"
import { type FunctionComponent, useState } from "react"
import CommentFrom from "./forms/CommentFrom"
import { useTranslations } from "next-intl"
import AvatarUser from "./AvatarUser"

type ContentCardProps = {
  content: Contents & { creator: Users; userLiked?: boolean; _id: string }
  userSession?: {
    user: {
      id: string
      name: string
    }
  } | null
}

const ContentCard: FunctionComponent<ContentCardProps> = ({
  content,
  userSession,
}) => {
  const t = useTranslations("posts")
  const [showCommentForm, setShowCommentForm] = useState(false)
  const isUserPage = content.creator.name === undefined
  return (
    <Card className="w-full  mx-auto rounded-3xl   backdrop-blur-lg transition-all">
      {/* Header */}
      {!isUserPage && (
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/user/${content.creator._id}`}>
                <AvatarUser user={content.creator} />
              </Link>
              <div>
                <Link href={`/user/${content.creator._id}`}>
                  <CardTitle className="text-sm font-semibold hover:underline transition-colors">
                    {content.creator.name}
                  </CardTitle>
                </Link>
                <CardDescription className="flex items-center gap-1 text-xs">
                  <Calendar className="w-3 h-3" />
                  {new Date(content.createdAt).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Bookmark className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      )}

      {/* Content */}
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {content.description && (
            <div
              className="text-muted-foreground text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: content.description }}
            />
          )}
        </div>
      </CardContent>

      {/* Reactions Footer */}
      <CardFooter>
        <div className="flex gap-4 text-sm text-center">
          <Likes
            id={content._id}
            number_of_likes={content.number_of_likes}
            userLiked={content.userLiked || false}
          />
          <Button
            variant="ghost"
            size={"icon"}
            onClick={() => setShowCommentForm(!showCommentForm)}
          >
            <MessageCircle className="w-4 h-4" />
          </Button>
          <Button variant="ghost" asChild>
            <Link href={`/post/${content._id}`}>
              <Share2 className="w-4 h-4 mr-2" />
              <span>{t("share")}</span>
            </Link>
          </Button>
          {/* ici pour test, si nico ou sryo voit ca c'est à modif */}
        </div>
      </CardFooter>

      {/* Comment Form Section */}
      {showCommentForm && (
        <div className="w-full">
          <Separator className="my-0" />
          <CommentFrom
            contentId={content._id}
            commentsLength={content.number_of_comments}
            userSession={userSession || null}
            onClose={() => setShowCommentForm(false)}
          />
        </div>
      )}

      {/* Comments Section */}
      {content.commentsSubset.length > 0 && (
        <div className="w-full">
          <Separator className="my-0" />
          <div className="p-6 space-y-3 w-full">
            {content.commentsSubset.map((comment, index) => (
              <Comment
                key={index}
                contentId={content._id}
                comment={{
                  _id: comment._id.toString(),
                  text: comment.text,
                  createdAt: typeof comment.createdAt === 'string' 
                    ? comment.createdAt 
                    : comment.createdAt.toISOString(),
                  author: typeof comment.author === 'string' 
                    ? { _id: comment.author, name: 'Utilisateur', image: undefined }
                    : {
                        _id: comment.author._id.toString(),
                        name: comment.author.name || 'Utilisateur',
                        image: comment.author.image
                      },
                  likes: comment.likes.map((like) => like.toString()),
                }}
                onCommentUpdate={() => window.location.reload()}
              />
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}

export default ContentCard
