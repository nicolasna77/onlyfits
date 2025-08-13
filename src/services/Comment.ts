"use server"

import { auth } from "@/lib/auth"
import dbConnect from "@/lib/dbConnect"
import { headers } from "next/headers"

import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import Comment, { Comments } from "@/models/Comment"
import { Content } from "@/models/Content"

// todo: add this somewhere else... .config ? .env ? database ?
const MAX_COMMENTS_ALLOWED = 5

type AddCommentResult =
  | { success: true; comment: Comments }
  | { error: { message: string[]; code: number } }

// addComment("test", post._id, post.number_of_comments)
const addComment: (
  text: string,
  contentId: string,
  commentsLength: number,
) => Promise<AddCommentResult> = async (text, contentId, commentsLength) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session)
    return {
      error: { message: ["Unauthorized"], code: HTTP_STATUS.UNAUTHORIZED },
    }

  const creatorId = session.user.id

  await dbConnect()

  const content = await Content.exists({ _id: contentId })

  if (!content) {
    return {
      error: { message: ["Content not found"], code: HTTP_STATUS.UNAUTHORIZED },
    }
  }

  // If commentsSubset has not reached max_comments_allowed, add comment directly to commentsSubset
  if (commentsLength < MAX_COMMENTS_ALLOWED) {
    const newComment = {
      text,
      createdAt: new Date(),
      author: creatorId,
      likes: [],
    }
    await Content.findByIdAndUpdate(contentId, {
      $push: { commentsSubset: newComment },
      $inc: { number_of_comments: 1 },
    })

    return { success: true, comment: newComment }
  }
  // Otherwise, create a Comment document and add its _id to commentsOverflow
  const commentDoc = await Comment.create({
    text,
    author: creatorId,
    post: contentId,
    createdAt: new Date(),
    likes: [],
    updatedAt: new Date(),
  })
  await Content.findByIdAndUpdate(contentId, {
    $push: { commentsOverflow: commentDoc._id },
    $inc: { number_of_comments: 1 },
  })

  return { success: true, comment: commentDoc }
}

export { addComment }
