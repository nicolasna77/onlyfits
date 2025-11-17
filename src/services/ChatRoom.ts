"use server"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { checkId } from "@/lib/getAuthApiHelper"
import ChatRoom from "@/models/ChatRoom"

const sortParticipants = (id1: string, id2: string) =>
  [id1, id2].sort() as [string, string]

type ErrorResult = {
  error: {
    message: string
    code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  }
}

export type PopulatedChatRoom = Omit<typeof ChatRoom, "participants"> & {
  _id: string
  participants: { _id: string; name: string }[]
  lastMessageAt: string
}

const getChatHistory = async (
  userId: string,
): Promise<PopulatedChatRoom[] | ErrorResult> => {
  try {
    await checkId(userId)
  } catch (error) {
    const errorResult = returnError(error)

    if (errorResult) {
      return errorResult
    }

    return {
      error: {
        message: "Unknown error",
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }

  // where participants are at least 2 and if only participants are not the same user twice
  const chatRooms = await ChatRoom.find({
    participants: userId,
    $expr: {
      $gt: [{ $size: { $setUnion: ["$participants"] } }, 1], // at least 2 UNIQUE participants
    },
  })
    .populate("participants", "_id name")
    .sort({ lastMessageAt: -1 })
    .lean({ virtuals: true })

  const rooms = chatRooms.filter(
    (room) => room.participants && room.participants.length > 1,
  )

  return rooms as unknown as PopulatedChatRoom[]
}
const updateChatRoom = async (
  chatRoomId: string,
): Promise<unknown | { error: { message: string; code: number } }> => {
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

            return { success: true, message: "Chat room created successfully" }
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

    return { success: true, message: "Chat room created successfully" }
  } catch (error) {
    return returnError(error)
  }
}

export { getChatHistory, sortParticipants, updateChatRoom }
