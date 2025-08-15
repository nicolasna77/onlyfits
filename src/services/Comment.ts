"use server"

import dbConnect from "@/lib/dbConnect"
import { returnError } from "@/lib/errorHandling"

import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { getContentApiHelper } from "@/lib/getContentApiHelper"
import Comment, { type Comments } from "@/models/Comment"
import { Content } from "@/models/Content"

// todo: add this somewhere else... .config ? .env ? database ?
const MAX_COMMENTS_ALLOWED = 5

type AddCommentResult =
  | { success: true; comment: Comments }
  | { error: { message: string; code: 401 } }
  | undefined

// addComment("test", post._id, post.number_of_comments)
const addComment = async (
  text: string,
  contentId: string,
  commentsLength: number,
): Promise<AddCommentResult> => {
  try {
    const creatorId = await getUserIdFromSession()
    await dbConnect()
    await getContentApiHelper(contentId)

    // If commentsSubset has not reached max_comments_allowed, add comment directly to commentsSubset
    if (commentsLength < MAX_COMMENTS_ALLOWED) {
      const newComment = {
        text,
        createdAt: new Date(),
        author: creatorId,
        likes: [],
      }
      await Content.findByIdAndUpdate(
        contentId,
        {
          $push: { commentsSubset: newComment },
          $inc: { number_of_comments: 1 },
        },
        { new: true },
      )

      // Fetch the updated content to get the last comment in commentsSubset
      const updatedContent = await Content.findById(contentId).lean<{
        commentsSubset?: Comments[]
      }>()
      const commentsSubset = updatedContent?.commentsSubset
      if (
        !updatedContent ||
        !Array.isArray(commentsSubset) ||
        commentsSubset.length === 0
      ) {
        return { error: { message: "Failed to add comment", code: 401 } }
      }
      const lastComment = commentsSubset[commentsSubset.length - 1]

      return { success: true, comment: lastComment }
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
  } catch (error) {
    return returnError(error)
  }
}

export { addComment }
