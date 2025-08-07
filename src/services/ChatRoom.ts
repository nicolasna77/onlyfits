"use server"
// todo: i18n for error msgs
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import ChatRoom from "@/models/ChatRoom"

const sortParticipants = (id1: string, id2: string) => {
  return [id1, id2].sort() as [string, string]
}

type ErrorResult = { error: { message: string[]; code: number } }

const getChatHistory = async (userId: string) => {
  const rooms = await ChatRoom.find({ participants: userId }).sort({
    lastMessageAt: -1,
  })
  return rooms
}

const setLastMessageAt = async (
  chatRoomId: string,
  date: Date,
): Promise<unknown | ErrorResult> => {
  if (!chatRoomId || !date) {
    return {
      error: {
        message: ["ERR_SET_LAST_MESSAGE_AT_INVALID_PARAMS"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }

  const updatedChatRoom = await ChatRoom.findByIdAndUpdate(
    chatRoomId,
    { lastMessageAt: date },
    { new: true },
  )

  if (!updatedChatRoom) {
    return {
      error: {
        message: ["ERR_CHAT_ROOM_NOT_FOUND"],
        code: HTTP_STATUS.NOT_FOUND,
      },
    }
  }

  return updatedChatRoom
}

const updateLastMessageAtNow = async (
  chatRoomId: string,
): Promise<unknown | ErrorResult> => {
  if (!chatRoomId) {
    return {
      error: {
        message: ["ERR_UPDATE_LAST_MESSAGE_AT_NOW_INVALID_ID"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }

  const updatedChatRoom = await ChatRoom.findByIdAndUpdate(
    chatRoomId,
    { lastMessageAt: new Date() },
    { new: true },
  )

  if (!updatedChatRoom) {
    return {
      error: {
        message: ["ERR_CHAT_ROOM_NOT_FOUND"],
        code: HTTP_STATUS.NOT_FOUND,
      },
    }
  }

  return updatedChatRoom
}

export {
  getChatHistory,
  setLastMessageAt,
  sortParticipants,
  updateLastMessageAtNow,
}
