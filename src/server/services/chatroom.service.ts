"use server"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import ChatRoom from "@/models/ChatRoom"
import type { Types } from "mongoose"

const sortParticipants = (id1: string, id2: string) =>
  [id1, id2].sort() as [string, string]

export type PopulatedChatRoom = Omit<typeof ChatRoom, "participants"> & {
  _id: string
  participants: { _id: string; name: string }[]
  lastMessageAt: string
}

const getChatHistory = async (
  userId: Types.ObjectId,
): Promise<PopulatedChatRoom[]> => {
  const chatRooms = await ChatRoom.find({ participants: userId })
    .populate("participants", "_id name")
    .sort({ lastMessageAt: -1 })
    .lean({ virtuals: true })

  return chatRooms as unknown as PopulatedChatRoom[]
}
const updateChatRoom = async (
  chatRoomId: string,
  participants: Types.ObjectId[],
): Promise<{ success: true }> => {
  const chatRoom = await errorHandling(
    "badRequest.chatroomID",
    async () => {
      const currentChatRoom = await ChatRoom.findById(chatRoomId)

      if (currentChatRoom) {
        return currentChatRoom
      }

      const res = await errorHandling(
        "internal.create",
        async () => {
          await ChatRoom.create({
            _id: chatRoomId,
            participants,
            lastMessageAt: new Date(),
          })

          return { success: true }
        },
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      )

      return res
    },
    HTTP_STATUS.BAD_REQUEST,
  )

  if (chatRoom && chatRoom.success) {
    return chatRoom
  }

  chatRoom.lastMessageAt = new Date()
  await errorHandling(
    "internal.update",
    () => chatRoom.save(),
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )

  return { success: true }
}

export { getChatHistory, sortParticipants, updateChatRoom }
