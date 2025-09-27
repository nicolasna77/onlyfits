"use server"

import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling } from "@/lib/errorHandling"

import { getContentApiHelper } from "@/lib/getContentApiHelper"
import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { checkIsAuthor } from "@/server/helpers/check"
import {
  findCommentIndex,
  serializeComment,
} from "@/server/helpers/commentHelper"
import {
  addCommentOverflow,
  updateCommentOverflow,
} from "@/server/services/comment.overflow.service"
import {
  addCommentSubset,
  updateCommentSubset,
} from "@/server/services/comment.subset.service"
import type { PopulatedComment } from "@/types/comment"
import type { SerializedComment } from "@/types/controllers/comment"
import { type Types } from "mongoose"

const MAX_COMMENTS_ALLOWED = 5

type AddCommentArgsType = {
  text: string
  contentId: Types.ObjectId
  creatorId: Types.ObjectId
}
type AddCommentType = (
  args: AddCommentArgsType & { commentsLength: number },
) => Promise<{ comment: SerializedComment }>

const addComment: AddCommentType = async ({
  text,
  contentId,
  commentsLength,
  creatorId,
}) => {
  await dbConnect()
  await getContentApiHelper(contentId)

  if (commentsLength < MAX_COMMENTS_ALLOWED) {
    const res = await errorHandling(
      "internal.createComment",
      async () => await addCommentSubset({ text, contentId, creatorId }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    if (res === null) {
      throw new Error("unreachable (comment service addComment)")
    }

    return { comment: res }
  }

  const res = await errorHandling(
    "internal.createComment",
    async () => await addCommentOverflow({ text, contentId, creatorId }),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  if (res === null) {
    throw new Error("unreachable (comment service addComment)")
  }

  return { comment: res }
}

type DeleteCommentType = (args: {
  userId: Types.ObjectId
  commentId: Types.ObjectId
  contentId: Types.ObjectId
}) => Promise<true>

const deleteComment: DeleteCommentType = async ({
  userId,
  commentId,
  contentId,
}) => {
  await dbConnect()
  getContentApiHelper(contentId)

  // First, try to find in commentsSubset
  const content = await errorHandling(
    "contentNotFound",
    () => Content.findById(contentId),
    HTTP_STATUS.NOT_FOUND,
  )
  // Check if comment is in commentsSubset
  const commentIndex = findCommentIndex(content.commentsSubset, commentId)

  if (commentIndex !== -1) {
    checkIsAuthor(content.commentsSubset[commentIndex].author, userId)

    // Remove from commentsSubset
    await Content.findByIdAndUpdate(contentId, {
      $pull: { commentsSubset: { _id: commentId } },
      $inc: { number_of_comments: -1 },
    })

    return true
  }

  // If not in commentsSubset, check commentsOverflow
  const overflowComment = await errorHandling(
    "commentNotFound",
    () => Comment.findById(commentId),
    HTTP_STATUS.NOT_FOUND,
  )

  checkIsAuthor(overflowComment.author, userId)

  await Comment.findByIdAndDelete(commentId)

  // Remove from commentsOverflow array
  await Content.findByIdAndUpdate(contentId, {
    $pull: { commentsOverflow: commentId },
    $inc: { number_of_comments: -1 },
  })

  return true
}
type UpdateCommentArgsType = {
  newText: string
  contentId: Types.ObjectId
  commentId: Types.ObjectId
  creatorId: Types.ObjectId
}
type UpdateCommentType = (
  args: UpdateCommentArgsType,
) => Promise<{ comment: SerializedComment }>

const updateComment: UpdateCommentType = async ({
  newText,
  contentId,
  commentId,
  creatorId,
}) => {
  await dbConnect()
  getContentApiHelper(contentId)
  // First, try to find in commentsSubset
  const content = await errorHandling(
    "contentNotFound",
    () => Content.findById(contentId),
    HTTP_STATUS.NOT_FOUND,
  )
  // Check if comment is in commentsSubset
  const commentIndex = findCommentIndex(content.commentsSubset, commentId)

  if (commentIndex !== -1) {
    checkIsAuthor(content.commentsSubset[commentIndex].author, creatorId)
    const updatedComment = await errorHandling(
      "internal.updateComment",
      async () => await updateCommentSubset({ newText, contentId, commentId }),
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
    const serializedComment = serializeComment(
      updatedComment as PopulatedComment,
    )

    return { comment: serializedComment }
  }

  // If not in commentsSubset, check commentsOverflow
  const overflowComment = await errorHandling(
    "commentNotFound",
    () => Comment.findById(commentId),
    HTTP_STATUS.NOT_FOUND,
  )
  checkIsAuthor(overflowComment.author, creatorId)

  const updatedComment = await errorHandling(
    "internal.updateComment",
    async () => await updateCommentOverflow({ newText, contentId, commentId }),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )
  const serializedComment = serializeComment(updatedComment as PopulatedComment)

  return { comment: serializedComment }
}

type LikeCommentType = (args: {
  commentId: Types.ObjectId
  contentId: Types.ObjectId
  userId: Types.ObjectId
}) => Promise<{ liked: boolean; likesCount: number }>

const likeComment: LikeCommentType = async ({
  commentId,
  contentId,
  userId,
}) => {
  await dbConnect()
  getContentApiHelper(contentId)

  // First, try to find in commentsSubset
  const content = await errorHandling(
    "contentNotFound",
    () => Content.findById(contentId),
    HTTP_STATUS.NOT_FOUND,
  )
  // Check if comment is in commentsSubset
  const commentIndex = findCommentIndex(content.commentsSubset, commentId)

  if (commentIndex !== -1) {
    const comment = content.commentsSubset[commentIndex]
    const hasLiked = comment.likes.some((like: Types.ObjectId) =>
      like.equals(userId),
    )

    if (hasLiked) {
      // Unlike
      await Content.findOneAndUpdate(
        { _id: contentId, "commentsSubset._id": commentId },
        { $pull: { "commentsSubset.$.likes": userId } },
      )
    } else {
      // Like
      await Content.findOneAndUpdate(
        { _id: contentId, "commentsSubset._id": commentId },
        { $push: { "commentsSubset.$.likes": userId } },
      )
    }

    // Get updated likes count
    const updatedContent = await Content.findById(contentId)
    const updatedComment = updatedContent?.commentsSubset.find(
      (c: { _id: Types.ObjectId }) => c._id.equals(commentId),
    )

    return {
      liked: !hasLiked,
      likesCount: updatedComment?.likes.length || 0,
    }
  }

  // If not in commentsSubset, check commentsOverflow
  const overflowComment = await errorHandling(
    "commentNotFound",
    () => Comment.findById(commentId),
    HTTP_STATUS.NOT_FOUND,
  )
  const hasLiked = overflowComment.likes.some((like: Types.ObjectId) =>
    like.equals(userId),
  )

  if (hasLiked) {
    // Unlike
    await Comment.findByIdAndUpdate(commentId, {
      $pull: { likes: userId },
    })
  } else {
    // Like
    await Comment.findByIdAndUpdate(commentId, {
      $push: { likes: userId },
    })
  }

  // Get updated likes count
  const updatedOverflowComment = await Comment.findById(commentId)

  return {
    liked: !hasLiked,
    likesCount: updatedOverflowComment?.likes.length || 0,
  }
}

export { addComment, deleteComment, likeComment, updateComment }
