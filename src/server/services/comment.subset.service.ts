"use server"

import { Content } from "@/models/Content"
import { serializeComment } from "@/server/helpers/commentHelper"
import type { PopulatedComment } from "@/types/comment"
import type { FlattenMaps, Types } from "mongoose"

type AddCommentArgsType = {
  text: string
  contentId: Types.ObjectId
  creatorId: Types.ObjectId
}

type UpdateCommentArgsType = {
  newText: string
  contentId: Types.ObjectId
  commentId: Types.ObjectId
}

type PopulatedContentLean = FlattenMaps<{
  _id: Types.ObjectId
  commentsSubset: FlattenMaps<PopulatedComment>[]
}>

const addCommentSubset = async ({
  text,
  creatorId,
  contentId,
}: AddCommentArgsType) => {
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
}
const updateCommentSubset = async ({
  newText,
  contentId,
  commentId,
}: UpdateCommentArgsType) => {
  const updatedContent = (await Content.findOneAndUpdate(
    { _id: contentId, "commentsSubset._id": commentId },
    {
      $set: {
        "commentsSubset.$.text": newText,
        "commentsSubset.$.updatedAt": new Date(),
      },
    },
  )
    .populate({
      path: "commentsSubset.author",
      select: "name image",
    })
    .lean()) as PopulatedContentLean | null

  return updatedContent?.commentsSubset.find((c: { _id: Types.ObjectId }) =>
    c._id.equals(commentId),
  )
}

export { addCommentSubset, updateCommentSubset }
