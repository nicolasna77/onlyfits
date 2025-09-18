"use client"
import Comment from "@/components/Comment"
import ContentButtonsHeader from "@/components/content/ContentButtonsHeader"
import ContentUserHeader from "@/components/content/ContentUserHeader"
import EditContentModal from "@/components/EditContentModal"
import Likes from "@/components/Likes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import type { User } from "better-auth"
import { MessageCircle, Share2 } from "lucide-react"
import { Types } from "mongoose"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { type FunctionComponent, useOptimistic, useState } from "react"
import CommentFrom from "./forms/CommentFrom"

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
  userSession?: User
  onDelete: (postId: string) => void
}

const ContentCard: FunctionComponent<ContentCardProps> = ({
  content,
  userSession,
  onDelete,
}) => {
  const t = useTranslations("posts")
  const [showCommentForm, setShowCommentForm] = useState(false)
  const [deletedComments, setDeletedComments] = useState<Set<string>>(new Set())
  const [showEditModal, setShowEditModal] = useState(false)
  const [currentContent, setCurrentContent] = useState(
    content.description || "",
  )
  const [showAllComments, setShowAllComments] = useState(false)

  if (!content.creator) {
    return null
  }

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
    setDeletedComments((prev) => new Set([...prev, commentId]))
    setOptimisticComments({ type: "delete", commentId })
  }

  const handleEditContent = () => {
    setShowEditModal(true)
  }
  const handleContentUpdate = (newContent: string) => {
    setCurrentContent(newContent)
  }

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
    }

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

  return (
    <Card className="w-full  mx-auto rounded-3xl backdrop-blur-lg transition-all relative">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <ContentUserHeader
            creator={content.creator}
            createdAt={content.createdAt}
          />

          <ContentButtonsHeader
            postId={content._id}
            creator={content.creator}
            userSession={userSession}
            onDelete={onDelete}
            onEdit={handleEditContent}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-3">
          {currentContent && (
            <div
              className="text-muted-foreground text-base leading-relaxed"
              dangerouslySetInnerHTML={{ __html: currentContent }}
            />
          )}
        </div>
      </CardContent>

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
        </div>
      </CardFooter>

      {showCommentForm && (
        <div className="w-full">
          <Separator className="my-0" />
          <CommentFrom
            contentId={content._id}
            commentsLength={content.number_of_comments}
            userSession={userSession}
            onClose={() => setShowCommentForm(false)}
            onOptimisticComment={addOptimisticComment}
          />
        </div>
      )}

      {optimisticComments.length > 0 && (
        <div className="w-full">
          <Separator className="my-0" />
          <div className="p-6 space-y-3 w-full">
            {/* Afficher les commentaires (limité à 2 ou tous selon l'état) */}
            {(showAllComments
              ? optimisticComments
              : optimisticComments.slice(0, 2)
            ).map((comment) => {
              const transformedComment = transformCommentForComponent(comment)

              return (
                <Comment
                  key={transformedComment._id}
                  contentId={content._id}
                  comment={transformedComment}
                  onOptimisticDelete={deleteOptimisticComment}
                />
              )
            })}

            {/* Boutons pour afficher plus/moins de commentaires */}
            {optimisticComments.length > 2 && (
              <div className="pt-2 border-t w-auto mx-auto flex align-middle justify-center">
                {!showAllComments ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllComments(true)}
                  >
                    Afficher plus
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllComments(false)}
                  >
                    Afficher moins
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <EditContentModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        contentId={content._id}
        currentContent={content.description || ""}
        onContentUpdate={handleContentUpdate}
      />
    </Card>
  )
}

export default ContentCard
