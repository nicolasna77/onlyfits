import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import * as CommentService from "@/server/services/comment.service"
import type {
  AddCommentType,
  LikeCommentType,
  UpdateCommentType,
} from "@/types/controllers/comment"
import mongoose from "mongoose"

const addCommentController: AddCommentType = async ({
  text,
  contentId,
  commentsLength,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const castedCreatorId = new mongoose.Types.ObjectId(userId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)
    const { comment } = await CommentService.addComment({
      text,
      commentsLength,
      contentId: castedContentId,
      creatorId: castedCreatorId,
    })

    return { success: true, comment }
  } catch (err) {
    const { error } = returnError(err)

    return { success: false, error }
  }
}
const deleteCommentController = async (
  commentId: string,
  contentId: string,
) => {
  try {
    const userId = await getUserIdFromSession()
    const castedUserId = new mongoose.Types.ObjectId(userId)
    const castedCommentId = new mongoose.Types.ObjectId(commentId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)

    await CommentService.deleteComment({
      userId: castedUserId,
      commentId: castedCommentId,
      contentId: castedContentId,
    })

    
return { success: true, message: "Comment deleted successfully" }
  } catch (error) {
    return { success: false, error }
  }
}
const updateCommentController: UpdateCommentType = async ({
  newText,
  contentId,
  commentId,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const castedUserId = new mongoose.Types.ObjectId(userId)
    const castedCommentId = new mongoose.Types.ObjectId(commentId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)

    if (!newText.trim()) {
      await errorHandling("invalidInput", () => null, HTTP_STATUS.BAD_REQUEST)
    }

    const { comment } = await CommentService.updateComment({
      newText,
      contentId: castedContentId,
      commentId: castedCommentId,
      creatorId: castedUserId,
    })

    return { success: true, comment }
  } catch (err) {
    const { error } = returnError(err)

    return { success: false, error }
  }
}
const likeCommentController: LikeCommentType = async ({
  contentId,
  commentId,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const castedUserId = new mongoose.Types.ObjectId(userId)
    const castedCommentId = new mongoose.Types.ObjectId(commentId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)
    const { liked, likesCount } = await CommentService.likeComment({
      commentId: castedCommentId,
      contentId: castedContentId,
      userId: castedUserId,
    })

    return { success: true, liked, contentId, likesCount }
  } catch (err) {
    const { error } = returnError(err)

    return { success: false, error }
  }
}

export {
  addCommentController as addComment,
  deleteCommentController as deleteComment,
  likeCommentController as likeComment,
  updateCommentController as updateComment,
}
