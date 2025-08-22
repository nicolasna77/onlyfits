import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { checkId } from "@/lib/getAuthApiHelper"
import {
  getChatHistory,
  updateChatRoom,
} from "@/server/services/chatroom.service"
import type {
  GetChatHistoryType,
  UpdateChatRoomType,
} from "@/types/controllers/chatroom"
import mongoose from "mongoose"

const getChatHistoryController: GetChatHistoryType = async ({ userId }) => {
  try {
    await checkId(userId)

    const id = new mongoose.Types.ObjectId(userId)
    const chatRooms = await getChatHistory(id)

    return chatRooms
  } catch (error) {
    return returnError(error)
  }
}
const updateChatRoomController: UpdateChatRoomType = async ({ chatRoomId }) => {
  try {
    const participants = await errorHandling(
      "badRequest.chatroomID",
      () => {
        if (!chatRoomId) {
          return null
        }

        const currentParticipants = chatRoomId.split(":").slice(1)

        if (currentParticipants.length !== 2) {
          return null
        }

        return currentParticipants
      },
      HTTP_STATUS.BAD_REQUEST,
    )
    const castedParticipants = participants!.map(
      (id: string) => new mongoose.Types.ObjectId(id),
    )
    const { success } = await updateChatRoom(chatRoomId, castedParticipants)

    return { success, message: "Chat room created successfully" }
  } catch (error) {
    return returnError(error)
  }
}

export {
  getChatHistoryController as getChatHistory,
  updateChatRoomController as updateChatRoom,
}
