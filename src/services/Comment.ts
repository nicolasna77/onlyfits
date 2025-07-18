"use server"

import { auth } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import { headers } from "next/headers"

import Comment from "@/models/Comment"
import { Content } from "@/models/Content"

// todo: add this somewhere else... .config ? .env ? database ?
const MAX_COMMENTS_ALLOWED = 5

type AddCommentResult =
  | { success: true; comment: any }
  | { error: { message: string[]; code: number } }

const addComment: (
  text: string,
  contentId: string,
) => Promise<AddCommentResult> = async (text, contentId) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session) return { error: { message: ["Unauthorized"], code: 401 } }

  const creatorId = session.user.id

  await dbConnect()

  // get content
  const content = await Content.findById(contentId)

  if (!content) {
    return { error: { message: ["Content not found"], code: 404 } }
  }

  // If commentsSubset has not reached max_comments_allowed, add comment directly to commentsSubset
  if (content.commentsSubset.length < MAX_COMMENTS_ALLOWED) {
    const newComment = {
      text,
      createdAt: new Date(),
      author: creatorId,
      likes: [],
    }
    content.commentsSubset.push(newComment)
    content.number_of_comments += 1
    await content.save()

    return { success: true, comment: newComment }
  } else {
    // Otherwise, create a Comment document and add its _id to commentsOverflow
    const commentDoc = await Comment.create({
      text,
      author: creatorId,
      post: contentId,
      createdAt: new Date(),
      likes: [],
      updatedAt: new Date(),
    })
    content.commentsOverflow.push(commentDoc._id)
    content.number_of_comments += 1
    await content.save()

    return { success: true, comment: commentDoc }
  }
}

export { addComment }
