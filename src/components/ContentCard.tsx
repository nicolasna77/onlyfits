"use client"
import Comment from "@/components/Comment"
import Likes from "@/components/Likes"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import Image from "next/image"
import Link from "next/link"
import { type FunctionComponent, useState } from "react"
import CommentFrom from "./forms/CommentFrom"
import { useTranslations } from "next-intl"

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
    <Card className="w-full  mx-auto rounded-3xl border-zinc-200 dark:border-zinc-700 shadow-xl backdrop-blur-lg transition-all">
      {/* Header */}
      {!isUserPage && (
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/user/${content.creator._id}`}>
                <Avatar className="w-11 h-11 ring-2 ring-primary/10">
                  <AvatarImage
                    src={content.creator.profileImage || "/default-avatar.png"}
                  />
                  <AvatarFallback className="bg-primary/5 text-primary font-medium">
                    {content.creator.name?.split(" ")[0][0]}
                  </AvatarFallback>
                </Avatar>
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
              <Badge variant="secondary" className="text-xs">
                {content.type}
              </Badge>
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
          <h2 className="text-xl font-semibold leading-tight">
            {content.title}
          </h2>
          {content.description && (
            <div
              className="text-muted-foreground text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: content.description }}
            />
          )}
        </div>

        {content.type === "image" && (
          <div className="relative aspect-video overflow-hidden rounded-xl border bg-muted">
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
          <div className="relative aspect-video overflow-hidden rounded-xl border bg-muted">
            <iframe
              src={content.url}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title={content.title}
            />
          </div>
        )}
      </CardContent>

      {/* Reactions Footer */}
      <CardFooter className="p-0">
        <div className="grid grid-cols-3 divide-x divide-border w-full text-sm text-center">
          <Likes
            id={content._id}
            number_of_likes={content.number_of_likes}
            userLiked={content.userLiked || false}
          />
          <Button
            variant="ghost"
            className="py-3 h-auto rounded-none hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            onClick={() => setShowCommentForm(!showCommentForm)}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            <span>Commenter</span>
          </Button>
          <Button
            variant="ghost"
            className="py-3 h-auto rounded-none hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            asChild
          >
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
    </Card>
  )
}

export default ContentCard
