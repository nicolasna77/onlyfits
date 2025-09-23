import { returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import * as CommentService from "@/server/services/comment.service"
import mongoose from "mongoose"

const addCommentController = async ({ text, contentId, commentsLength }) => {
  try {
    const userId = await getUserIdFromSession()
    const castedCreatorId = new mongoose.Types.ObjectId(userId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)
    return CommentService.addComment({
      text,
      commentsLength,
      contentId: castedContentId,
      creatorId: castedCreatorId,
    })
  } catch (error) {
    return returnError(error)
  }
}

const deleteCommentController = async () => {}

const updateCommentController = async () => {}

const likeCommentController = async () => {}

export {
  addCommentController as addComment,
  deleteCommentController as deleteComment,
  likeCommentController as likeComment,
  updateCommentController as updateComment,
}
