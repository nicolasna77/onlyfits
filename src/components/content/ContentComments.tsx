"use client"
import Comment from "@/components/Comment"
import CommentFrom from "@/components/forms/CommentFrom"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { Contents } from "@/models/Content"
import type { User } from "better-auth"
import type { Types } from "mongoose"
import { useOptimistic, useState, type FunctionComponent } from "react"

type ContentCommentsProps = {
  postId: string
  userSession?: User
  numberOfComments: number
  filteredComments: {
    _id: Types.ObjectId
    text: string
    createdAt: Date
    author: Types.ObjectId
    likes: Types.ObjectId[]
  }[]
  setDeletedComments: React.Dispatch<React.SetStateAction<Set<string>>>
}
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

const ContentComments: FunctionComponent<ContentCommentsProps> = ({
  postId,
  numberOfComments,
  userSession,
  filteredComments,
  setDeletedComments,
}) => {
  const [showAllComments, setShowAllComments] = useState(false)
  const [showCommentForm, setShowCommentForm] = useState(false)
  const addOptimisticComment = (comment: CommentData) => {
    setOptimisticComments({ type: "add", comment })
  }
  const deleteOptimisticComment = (commentId: string) => {
    setDeletedComments((prev) => new Set([...prev, commentId]))
    setOptimisticComments({ type: "delete", commentId })
  }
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
    <>
      {showCommentForm && (
        <div className="w-full">
          <Separator className="my-0" />
          <CommentFrom
            contentId={postId}
            commentsLength={numberOfComments}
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
                  contentId={postId}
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
    </>
  )
}

export default ContentComments
