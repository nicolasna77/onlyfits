"use server"

import Comment from "@/models/Comment"
import { Content } from "@/models/Content"
import { serializeComment } from "@/server/helpers/commentHelper"
import type { PopulatedComment } from "@/types/comment"
import type { FlattenMaps, Types } from "mongoose"

type AddCommentArgsType = {
  text: string
  contentId: Types.ObjectId
  creatorId: Types.ObjectId
}

type PopulatedCommentLean = FlattenMaps<PopulatedComment>
const addCommentOverflow = async ({
  text,
  creatorId,
  contentId,
}: AddCommentArgsType) => {
  const commentDoc = await Comment.create({
    text,
    createdAt: new Date(),
    author: creatorId,
    post: contentId,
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

  
return serializeComment(populatedComment)
}
type UpdateCommentArgsType = {
  newText: string
  contentId: Types.ObjectId
  commentId: Types.ObjectId
}

const updateCommentOverflow = async ({
  newText,
  commentId,
}: UpdateCommentArgsType) => (await Comment.findByIdAndUpdate(commentId, {
    text: newText,
    updatedAt: new Date(),
  })
    .populate({
      path: "author",
      select: "name image",
    })
    .lean()) as PopulatedCommentLean | null

export { addCommentOverflow, updateCommentOverflow }
