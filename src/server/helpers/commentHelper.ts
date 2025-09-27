import type { PopulatedComment } from "@/types/comment"
import type { SerializedComment } from "@/types/controllers/comment"
import type { Types } from "mongoose"

const serializeComment = (comment: PopulatedComment): SerializedComment => ({
    _id: comment._id.toString(),
    text: comment.text,
    createdAt: comment.createdAt.toISOString(),
    author: {
      _id: comment.author._id.toString(),
      name: comment.author.name,
      image: comment.author.image,
    },
    likes: comment.likes.map((like: Types.ObjectId) => like.toString()),
  })
const findCommentIndex = (
  comments: PopulatedComment[],
  commentId: Types.ObjectId,
) => comments.findIndex((comment) => comment._id.equals(commentId))

export { findCommentIndex, serializeComment }
