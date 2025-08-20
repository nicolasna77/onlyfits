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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import {
  Bookmark,
  Calendar,
  MessageCircle,
  Share2,
  Edit,
  Trash2,
  MoreVertical,
} from "lucide-react"
import Link from "next/link"
import {
  type FunctionComponent,
  useState,
  useOptimistic,
  useTransition,
  useMemo,
} from "react"
import CommentFrom from "./forms/CommentFrom"
import { useTranslations } from "next-intl"
import AvatarUser from "./AvatarUser"
import { Types } from "mongoose"
import type { User } from "better-auth"
import { deleteContent } from "@/services/Content"
import { useRouter } from "next/navigation"
import EditContentModal from "@/components/EditContentModal"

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
}

const ContentCard: FunctionComponent<ContentCardProps> = ({
  content,
  userSession,
}) => {
  const t = useTranslations("posts")
  const [showCommentForm, setShowCommentForm] = useState(false)
  const [deletedComments, setDeletedComments] = useState<Set<string>>(new Set())
  const [isDeleted, setIsDeleted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [showEditModal, setShowEditModal] = useState(false)
  const [currentContent, setCurrentContent] = useState(
    content.description || "",
  )
  const [showAllComments, setShowAllComments] = useState(false)
  const router = useRouter()

  // Memoize computed values for stability
  const isAuthor = useMemo(
    () =>
      userSession?.id && content.creator
        ? userSession.id ===
          (content.creator._id?.toString() ||
            content.creator.id?.toString() ||
            content.creator.toString())
        : false,
    [userSession?.id, content.creator],
  )

  const isUserPage = useMemo(
    () => content.creator.name === undefined,
    [content.creator.name],
  )

  // Debug pour voir la structure des données
  console.log("Debug ContentCard:", {
    userId: userSession?.id,
    creator: content.creator,
    creatorId: content.creator._id,
    isAuthor,
  })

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

  const handleDeleteContent = () => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce contenu ?")) {
      startTransition(async () => {
        // Optimistic UI update - hide content immediately
        setIsDeleted(true)

        try {
          const result = await deleteContent(content._id)

          if (result && "error" in result) {
            console.error("Delete failed:", result.error.message)
            // Restore content if deletion failed
            setIsDeleted(false)
            alert("Erreur lors de la suppression du contenu")
          } else {
            // Content deleted successfully, refresh to remove from list
            router.refresh()
          }
        } catch (error) {
          console.error("Error deleting content:", error)
          // Restore content if deletion failed
          setIsDeleted(false)
          alert("Erreur lors de la suppression du contenu")
        }
      })
    }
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

  if (isDeleted) {
    return null
  }

  return (
    <Card className="w-full  mx-auto rounded-3xl backdrop-blur-lg transition-all relative">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          {!isUserPage ? (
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
          ) : (
            <div></div>
          )}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Bookmark className="w-4 h-4" />
            </Button>
            {isAuthor ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleEditContent}>
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleDeleteContent}
                    disabled={isPending}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {isPending ? "Suppression..." : "Supprimer"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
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
