"use server"
import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import * as ContentService from "@/server/services/content.service"
import type {
  AddContentType,
  AddLikesType,
  DeleteContentType,
  GetContentType,
  GetLikesType,
  UpdateContentType,
} from "@/types/controllers/content"
import mongoose from "mongoose"
import { headers } from "next/headers"

const getContentController: GetContentType = async ({
  filter,
  limit,
  offset,
  creator,
}) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const userId = session?.user?.id
    ? new mongoose.Types.ObjectId(session.user.id)
    : null
  const castedCreatorId =
    creator === undefined ? null : new mongoose.Types.ObjectId(creator)
  const content = await ContentService.getContent({
    userId,
    filter,
    limit,
    offset,
    creator: castedCreatorId,
  })

  return content
}
const getLikesController: GetLikesType = async ({ contentId }) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const userId = session?.user?.id
    ? new mongoose.Types.ObjectId(session.user.id)
    : null
  const castedContentId = new mongoose.Types.ObjectId(contentId)

  return ContentService.getLikes(userId, castedContentId)
}
const addLikesController: AddLikesType = async ({ contentId }) => {
  try {
    const userId = await getUserIdFromSession()
    const castedUserId = new mongoose.Types.ObjectId(userId)
    const castedContentId = new mongoose.Types.ObjectId(contentId)

    return ContentService.addLike(castedUserId, castedContentId)
  } catch (error) {
    return returnError(error)
  }
}
const addContentController: AddContentType = async ({
  description,
  isPublic,
  program_id,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const creatorId = new mongoose.Types.ObjectId(userId)
    const treatedDescription = await errorHandling(
      "badRequest.description",
      () => description.trim(),
      HTTP_STATUS.BAD_REQUEST,
    )
    const res = await ContentService.addContent({
      description: treatedDescription,
      isPublic,
      program_id,
      creatorId,
    })

    return {
      success: true,
      content: res,
      message: "Contenu créé avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}
const updateContentController: UpdateContentType = async ({
  contentId,
  description,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const creatorId = new mongoose.Types.ObjectId(userId)
    const treatedDescription = await errorHandling(
      "badRequest.description",
      () => description.trim(),
      HTTP_STATUS.BAD_REQUEST,
    )
    const updatedContent = await ContentService.updateContent({
      contentId: new mongoose.Types.ObjectId(contentId),
      description: treatedDescription,
      creatorId,
    })

    return {
      success: true,
      message: "Contenu mis à jour avec succès",
      content: JSON.parse(JSON.stringify(updatedContent)),
    }
  } catch (error) {
    return returnError(error)
  }
}
const deleteContentController: DeleteContentType = async ({ contentId }) => {
  try {
    const userId = await getUserIdFromSession()
    const creatorId = new mongoose.Types.ObjectId(userId)
    const res = await ContentService.deleteContent({
      contentId: new mongoose.Types.ObjectId(contentId),
      creatorId,
    })

    return { success: res, message: "Contenu supprimé avec succès" }
  } catch (error) {
    return returnError(error)
  }
}

export {
  addContentController as addContent,
  addLikesController as addLike,
  deleteContentController as deleteContent,
  getContentController as getContent,
  getLikesController as getLikes,
  updateContentController as updateContent,
}
