"use server"

import dbConnect from "@/lib/dbConnect"
import { returnError } from "@/lib/errorHandling"

import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { getContentApiHelper } from "@/lib/getContentApiHelper"
import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { type Types, type FlattenMaps } from "mongoose"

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
  | { error: { message: string; code: number } }
  | undefined

const addComment = async (
  text: string,
  contentId: string,
  commentsLength: number,
): Promise<AddCommentResult> => {
  try {
    const creatorId = await getUserIdFromSession()
    await dbConnect()
    await getContentApiHelper(contentId)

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
        return { error: { message: "Failed to add comment", code: 401 } }
      }
      const lastComment = commentsSubset[commentsSubset.length - 1]

      // Serialize the comment to avoid MongoDB object issues
      const serializedComment: SerializedComment = {
        _id: lastComment._id.toString(),
        text: lastComment.text,
        createdAt: lastComment.createdAt.toISOString(),
        author: {
          _id: lastComment.author._id.toString(),
          name: lastComment.author.name,
          image: lastComment.author.image,
        },
        likes: lastComment.likes.map((like: Types.ObjectId) => like.toString()),
      }

      return { success: true, comment: serializedComment }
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

    // Populate the author information for the overflow comment
    const populatedComment = (await Comment.findById(commentDoc._id)
      .populate({
        path: "author",
        select: "name image",
      })
      .lean()) as PopulatedCommentLean | null

    if (!populatedComment || !populatedComment.author) {
      return {
        error: { message: "Failed to populate comment author", code: 401 },
      }
    }

    // Serialize the overflow comment
    const serializedOverflowComment: SerializedComment = {
      _id: populatedComment._id.toString(),
      text: populatedComment.text,
      createdAt: populatedComment.createdAt.toISOString(),
      author: {
        _id: populatedComment.author._id.toString(),
        name: populatedComment.author.name,
        image: populatedComment.author.image,
      },
      likes: populatedComment.likes.map((like: Types.ObjectId) =>
        like.toString(),
      ),
    }

    return { success: true, comment: serializedOverflowComment }
  } catch (error) {
    return returnError(error)
  }
}

export { addComment }
