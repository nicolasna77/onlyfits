"use server"

import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { errorHandling, returnError } from "@/lib/errorHandling"

import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { getContentApiHelper } from "@/lib/getContentApiHelper"
import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { type FlattenMaps, type Types } from "mongoose"

const MAX_COMMENTS_ALLOWED = 5

type PopulatedAuthor = {
  _id: Types.ObjectId
  name: string
  image?: string
}

type PopulatedComment = {
  _id: Types.ObjectId
  text: string
  createdAt: Date
  author: PopulatedAuthor
  likes: Types.ObjectId[]
}

type PopulatedContentLean = FlattenMaps<{
  _id: Types.ObjectId
  commentsSubset: FlattenMaps<PopulatedComment>[]
}>

type PopulatedCommentLean = FlattenMaps<PopulatedComment>

type SerializedComment = {
  _id: string
  text: string
  createdAt: string
  author: {
    _id: string
    name: string
    image?: string
  }
  likes: string[]
}

type AddCommentResult =
  | { success: true; comment: SerializedComment }
  | { success: false; error: { message: string; code: number } }
  | undefined

type DeleteCommentResult =
  | { success: true; message: string }
  | { error: { message: string; code: number } }
  | undefined

type UpdateCommentResult =
  | { success: true; comment: SerializedComment }
  | { error: { message: string; code: number } }
  | undefined

type LikeCommentResult =
  | { success: true; liked: boolean; likesCount: number }
  | { success: false; error: { message: string; code: number } }
  | undefined

type AddCommentType = (args: {
  text: string
  contentId: Types.ObjectId
  commentsLength: number
  creatorId: Types.ObjectId
}) => Promise<{ comment: SerializedComment }>

const serializeComment = (comment): SerializedComment => {
  return {
    _id: comment._id.toString(),
    text: comment.text,
    createdAt: comment.createdAt.toISOString(),
    author: {
      _id: comment.author._id.toString(),
      name: comment.author.name,
      image: comment.author.image,
    },
    likes: comment.likes.map((like: Types.ObjectId) => like.toString()),
  }
}

const addComment: AddCommentType = async ({
  text,
  contentId,
  commentsLength,
  creatorId,
}): Promise<AddCommentResult> => {
  await dbConnect()
  await getContentApiHelper(contentId)

  if (commentsLength < MAX_COMMENTS_ALLOWED) {
    const res = await errorHandling(
      "internal.createComment",
      async () => {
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
        const updatedContent = (await Content.findById(contentId)
          .populate({
            path: "commentsSubset.author",
            select: "name image",
          })
          .lean()) as PopulatedContentLean | null
        const commentsSubset = updatedContent?.commentsSubset

        if (
          !updatedContent ||
          !Array.isArray(commentsSubset) ||
          commentsSubset.length === 0
        ) {
          // Return Error
          return null
        }

        const lastComment = commentsSubset[commentsSubset.length - 1]
        // Serialize the comment to avoid MongoDB object issues
        return serializeComment(lastComment)
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )
    if (res === null) {
      throw new Error("unreachable (comment service addComment)")
    }

    return { success: true, comment: res }
  }
  const res = await errorHandling(
    "internal.createComment",
    async () => {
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

      // Populate the author information for the overflow comment
      const populatedComment = (await Comment.findById(commentDoc._id)
        .populate({
          path: "author",
          select: "name image",
        })
        .lean()) as PopulatedCommentLean | null

      if (!populatedComment || !populatedComment.author) {
        return null
      }
      // Serialize the overflow comment
      return serializeComment(populatedComment)
    },
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )
  if (res === null) {
    throw new Error("unreachable (comment service addComment)")
  }

  return { success: true, comment: res }
}

const deleteComment = async (
  commentId: string,
  contentId: string,
): Promise<DeleteCommentResult> => {
  try {
    const userId = await errorHandling(
      "unauthenticated",
      getUserIdFromSession,
      HTTP_STATUS.UNAUTHORIZED,
    )

    await dbConnect()

    await errorHandling(
      "contentNotFound",
      () => getContentApiHelper(contentId),
      HTTP_STATUS.NOT_FOUND,
    )

    // First, try to find in commentsSubset
    const content = await errorHandling(
      "contentNotFound",
      () => Content.findById(contentId),
      HTTP_STATUS.NOT_FOUND,
    )
    // Check if comment is in commentsSubset
    const commentIndex = content.commentsSubset.findIndex(
      (comment: { _id: Types.ObjectId }) =>
        comment._id.toString() === commentId,
    )

    if (commentIndex !== -1) {
      // Check if user is the author
      if (content.commentsSubset[commentIndex].author.toString() !== userId) {
        await errorHandling("unauthorized", () => null, HTTP_STATUS.FORBIDDEN)
      }

      // Remove from commentsSubset
      await Content.findByIdAndUpdate(contentId, {
        $pull: { commentsSubset: { _id: commentId } },
        $inc: { number_of_comments: -1 },
      })

      return { success: true, message: "Comment deleted successfully" }
    }

    // If not in commentsSubset, check commentsOverflow
    const overflowComment = await errorHandling(
      "commentNotFound",
      () => Comment.findById(commentId),
      HTTP_STATUS.NOT_FOUND,
    )

    // Check if user is the author
    if (overflowComment.author.toString() !== userId) {
      await errorHandling("unauthorized", () => null, HTTP_STATUS.FORBIDDEN)
    }

    // Delete the comment document
    await Comment.findByIdAndDelete(commentId)

    // Remove from commentsOverflow array
    await Content.findByIdAndUpdate(contentId, {
      $pull: { commentsOverflow: commentId },
      $inc: { number_of_comments: -1 },
    })

    return { success: true, message: "Comment deleted successfully" }
  } catch (error) {
    return returnError(error)
  }
}
const updateComment = async (
  commentId: string,
  newText: string,
  contentId: string,
): Promise<UpdateCommentResult> => {
  try {
    const userId = await errorHandling(
      "unauthenticated",
      getUserIdFromSession,
      HTTP_STATUS.UNAUTHORIZED,
    )

    await dbConnect()

    await errorHandling(
      "contentNotFound",
      () => getContentApiHelper(contentId),
      HTTP_STATUS.NOT_FOUND,
    )

    if (!newText.trim()) {
      await errorHandling("invalidInput", () => null, HTTP_STATUS.BAD_REQUEST)
    }

    // First, try to find in commentsSubset
    const content = await errorHandling(
      "contentNotFound",
      () => Content.findById(contentId),
      HTTP_STATUS.NOT_FOUND,
    )
    // Check if comment is in commentsSubset
    const commentIndex = content.commentsSubset.findIndex(
      (comment: { _id: Types.ObjectId }) =>
        comment._id.toString() === commentId,
    )

    if (commentIndex !== -1) {
      // Check if user is the author
      if (content.commentsSubset[commentIndex].author.toString() !== userId) {
        await errorHandling("unauthorized", () => null, HTTP_STATUS.FORBIDDEN)
      }

      // Update in commentsSubset
      await Content.findOneAndUpdate(
        { _id: contentId, "commentsSubset._id": commentId },
        {
          $set: {
            "commentsSubset.$.text": newText,
            "commentsSubset.$.updatedAt": new Date(),
          },
        },
      )

      // Get updated comment
      const updatedContent = (await Content.findById(contentId)
        .populate({
          path: "commentsSubset.author",
          select: "name image",
        })
        .lean()) as PopulatedContentLean | null
      const updatedComment = updatedContent?.commentsSubset.find(
        (c: { _id: Types.ObjectId }) => c._id.toString() === commentId,
      )

      if (!updatedComment) {
        return { error: { message: "Failed to update comment", code: 500 } }
      }

      const serializedComment: SerializedComment = {
        _id: updatedComment._id.toString(),
        text: updatedComment.text,
        createdAt: updatedComment.createdAt.toISOString(),
        author: {
          _id: updatedComment.author._id.toString(),
          name: updatedComment.author.name,
          image: updatedComment.author.image,
        },
        likes: updatedComment.likes.map((like: Types.ObjectId) =>
          like.toString(),
        ),
      }

      return { success: true, comment: serializedComment }
    }

    // If not in commentsSubset, check commentsOverflow
    const overflowComment = await errorHandling(
      "commentNotFound",
      () => Comment.findById(commentId),
      HTTP_STATUS.NOT_FOUND,
    )

    // Check if user is the author
    if (overflowComment.author.toString() !== userId) {
      await errorHandling("unauthorized", () => null, HTTP_STATUS.FORBIDDEN)
    }

    // Update the overflow comment
    await Comment.findByIdAndUpdate(commentId, {
      text: newText,
      updatedAt: new Date(),
    })

    // Get updated comment with populated author
    const updatedOverflowComment = (await Comment.findById(commentId)
      .populate({
        path: "author",
        select: "name image",
      })
      .lean()) as PopulatedCommentLean | null

    if (!updatedOverflowComment) {
      return { error: { message: "Failed to update comment", code: 500 } }
    }

    const serializedComment: SerializedComment = {
      _id: updatedOverflowComment._id.toString(),
      text: updatedOverflowComment.text,
      createdAt: updatedOverflowComment.createdAt.toISOString(),
      author: {
        _id: updatedOverflowComment.author._id.toString(),
        name: updatedOverflowComment.author.name,
        image: updatedOverflowComment.author.image,
      },
      likes: updatedOverflowComment.likes.map((like: Types.ObjectId) =>
        like.toString(),
      ),
    }

    return { success: true, comment: serializedComment }
  } catch (error) {
    return returnError(error)
  }
}
const likeComment = async (
  commentId: string,
  contentId: string,
): Promise<LikeCommentResult> => {
  try {
    const userId = await errorHandling(
      "unauthenticated",
      getUserIdFromSession,
      HTTP_STATUS.UNAUTHORIZED,
    )

    await dbConnect()

    await errorHandling(
      "contentNotFound",
      () => getContentApiHelper(contentId),
      HTTP_STATUS.NOT_FOUND,
    )

    // First, try to find in commentsSubset
    const content = await errorHandling(
      "contentNotFound",
      () => Content.findById(contentId),
      HTTP_STATUS.NOT_FOUND,
    )
    // Check if comment is in commentsSubset
    const commentIndex = content.commentsSubset.findIndex(
      (comment: { _id: Types.ObjectId }) =>
        comment._id.toString() === commentId,
    )

    if (commentIndex !== -1) {
      const comment = content.commentsSubset[commentIndex]
      const hasLiked = comment.likes.some(
        (like: Types.ObjectId) => like.toString() === userId,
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
        (c: { _id: Types.ObjectId }) => c._id.toString() === commentId,
      )

      return {
        success: true,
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
    const hasLiked = overflowComment.likes.some(
      (like: Types.ObjectId) => like.toString() === userId,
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
      success: true,
      liked: !hasLiked,
      likesCount: updatedOverflowComment?.likes.length || 0,
    }
  } catch (error) {
    return returnError(error)
  }
}

export { addComment, deleteComment, likeComment, updateComment }
