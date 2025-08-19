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
import { type FunctionComponent, useState, useOptimistic } from "react"
import CommentFrom from "./forms/CommentFrom"
import { useTranslations } from "next-intl"
import AvatarUser from "./AvatarUser"
import { Types } from "mongoose"

type CommentData = {
  _id: string
  text: string
  createdAt: string
  author: {
    _id: string
    name: string
    image?: string | null
  }
  likes: string[]
}

type PopulatedAuthor = {
  _id: Types.ObjectId
  name: string
  image?: string | null
}

type CommentSubsetItem = Contents["commentsSubset"][0]
type OptimisticCommentState = CommentSubsetItem | CommentData

type CommentAction =
  | { type: "add"; comment: CommentData }
  | { type: "delete"; commentId: string }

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
  const [deletedComments, setDeletedComments] = useState<Set<string>>(new Set())

  // Filter out deleted comments from the original data
  const filteredComments = content.commentsSubset.filter((comment) => {
    const commentId =
      typeof comment._id === "string" ? comment._id : comment._id.toString()
    return !deletedComments.has(commentId)
  })

  const [optimisticComments, setOptimisticComments] = useOptimistic(
    filteredComments as OptimisticCommentState[],
    (
      state: OptimisticCommentState[],
      action: CommentAction,
    ): OptimisticCommentState[] => {
      switch (action.type) {
        case "add": {
          const optimisticComment: CommentData = {
            _id: Date.now().toString(),
            text: action.comment.text,
            createdAt: action.comment.createdAt,
            author: action.comment.author,
            likes: [],
          }
          return [optimisticComment, ...state]
        }
        case "delete": {
          return state.filter((comment) => {
            const commentId =
              typeof comment._id === "string"
                ? comment._id
                : comment._id.toString()
            return commentId !== action.commentId
          })
        }
        default:
          return state
      }
    },
  )

  const addOptimisticComment = (comment: CommentData) => {
    setOptimisticComments({ type: "add", comment })
  }

  const deleteOptimisticComment = (commentId: string) => {
    // Add to permanent deleted set to persist across re-renders
    setDeletedComments((prev) => new Set([...prev, commentId]))
    // Also remove from optimistic state immediately
    setOptimisticComments({ type: "delete", commentId })
  }

  // Helper function to transform comments for the Comment component
  const transformCommentForComponent = (comment: OptimisticCommentState) => {
    const isOptimisticComment = typeof comment._id === "string"

    if (isOptimisticComment) {
      const optimisticComment = comment as CommentData
      return {
        _id: optimisticComment._id,
        text: optimisticComment.text,
        createdAt: optimisticComment.createdAt,
        author: {
          _id: optimisticComment.author._id,
          name: optimisticComment.author.name,
          image: optimisticComment.author.image || "",
        },
        likes: optimisticComment.likes,
      }
    } else {
      const dbComment = comment as CommentSubsetItem
      return {
        _id: dbComment._id.toString(),
        text: dbComment.text,
        createdAt:
          typeof dbComment.createdAt === "string"
            ? dbComment.createdAt
            : dbComment.createdAt.toISOString(),
        author:
          typeof dbComment.author === "string"
            ? {
                _id: dbComment.author,
                name: "Utilisateur",
                image: "",
              }
            : typeof dbComment.author === "object" &&
                dbComment.author !== null &&
                "name" in dbComment.author
              ? {
                  _id:
                    (dbComment.author as PopulatedAuthor)._id?.toString() ||
                    dbComment.author.toString(),
                  name:
                    (dbComment.author as PopulatedAuthor).name || "Utilisateur",
                  image: (dbComment.author as PopulatedAuthor).image || "",
                }
              : {
                  _id: dbComment.author.toString(),
                  name: "Utilisateur",
                  image: "",
                },
        likes: Array.isArray(dbComment.likes)
          ? dbComment.likes.map((like) => like.toString())
          : [],
      }
    }
  }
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
            onOptimisticComment={addOptimisticComment}
          />
        </div>
      )}

      {/* Comments Section */}
      {optimisticComments.length > 0 && (
        <div className="w-full">
          <Separator className="my-0" />
          <div className="p-6 space-y-3 w-full">
            {optimisticComments.map((comment, index) => (
              <Comment
                key={index}
                contentId={content._id}
                comment={transformCommentForComponent(comment)}
                onOptimisticDelete={deleteOptimisticComment}
              />
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}

export default ContentCard
