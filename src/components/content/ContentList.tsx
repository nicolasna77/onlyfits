"use client"
import ContentCard from "@/components/ContentCard"
import type { Contents } from "@/models/Content"
import type { Users } from "@/models/User"
import { useState, type FunctionComponent } from "react"

import * as ContentController from "@/server/controller/content.controller"
import type { User } from "better-auth"

type ContentListProps = {
  initialPosts: Contents[]
  userSession?: User
}

const ContentList: FunctionComponent<ContentListProps> = ({
  initialPosts,
  userSession,
}) => {
  const [posts, setPosts] = useState<Contents[]>(initialPosts)
  const handleDelete = async (postId: string) => {
    const result = await ContentController.deleteContent({
      contentId: postId,
    })

    if (!("success" in result) || !result.success) {
      console.log("error deleting element")
    }

    setPosts((prevContent) =>
      prevContent.filter((item) => {
        const itemId =
          typeof item._id === "string" ? item._id : item._id?.toString()

        
return itemId !== postId
      }),
    )
  }

  return posts.map((post) => {
    const postId =
      typeof post._id === "string" ? post._id : post._id?.toString()

    
return (
      <article key={postId}>
        <ContentCard
          content={
            post as Contents & {
              creator: Users
              userLiked?: boolean
              _id: string
            }
          }
          userSession={userSession}
          onDelete={handleDelete}
        />
      </article>
    )
  })
}

export default ContentList
