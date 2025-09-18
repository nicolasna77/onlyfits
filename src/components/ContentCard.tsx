"use client"
import ContentButtonsHeader from "@/components/content/ContentButtonsHeader"
import ContentComments from "@/components/content/ContentComments"
import ContentUserHeader from "@/components/content/ContentUserHeader"
import EditContentModal from "@/components/EditContentModal"
import Likes from "@/components/Likes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import type { User } from "better-auth"
import { MessageCircle, Share2 } from "lucide-react"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { type FunctionComponent, useState } from "react"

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

  if (!content.creator) {
    return null
  }

  const filteredComments = content.commentsSubset.filter((comment) => {
    const commentId =
      typeof comment._id === "string" ? comment._id : comment._id.toString()

    return !deletedComments.has(commentId)
  })

  const handleEditContent = () => {
    setShowEditModal(true)
  }
  const handleContentUpdate = (newContent: string) => {
    setCurrentContent(newContent)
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
      <ContentComments
        postId={content._id}
        numberOfComments={content.number_of_likes}
        userSession={userSession}
        filteredComments={filteredComments}
        setDeletedComments={setDeletedComments}
      />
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
