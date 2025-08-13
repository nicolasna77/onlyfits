"use server"
// todo: i18n for error msgs
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import ChatRoom from "@/models/ChatRoom"

const sortParticipants = (id1: string, id2: string) => {
  return [id1, id2].sort() as [string, string]
}

type ErrorResult = { error: { message: string[]; code: number } }

export type PopulatedChatRoom = Omit<typeof ChatRoom, "participants"> & {
  _id: string
  participants: { _id: string; name: string }[]
  lastMessageAt: string
}

const getChatHistory = async (
  userId: string,
): Promise<PopulatedChatRoom[] | ErrorResult> => {
  if (!userId) {
    return {
      error: {
        message: ["ERR_USER_ID_REQUIRED"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }

  const chatRooms = await ChatRoom.find({ participants: userId })
    .populate("participants", "_id name")
    .sort({ lastMessageAt: -1 })
    .lean({ virtuals: true })

  return chatRooms as unknown as PopulatedChatRoom[]
}

const updateChatRoom = async (
  chatRoomId: string,
): Promise<unknown | { error: { message: string[]; code: number } }> => {
  if (!chatRoomId) {
    return {
      error: {
        message: ["ERR_SET_LAST_MESSAGE_AT_INVALID_ID"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }

  let chatRoom
  try {
    chatRoom = await ChatRoom.findById(chatRoomId)
  } catch {
    return {
      error: {
        message: ["ERR_DATABASE_FIND_BY_ID"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }

  if (!chatRoom) {
    const participants = chatRoomId.split(":").slice(1)
    if (participants.length !== 2) {
      return {
        error: {
          message: ["ERR_SET_LAST_MESSAGE_AT_INVALID_CHAT_ROOM_ID_FORMAT"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
    try {
      chatRoom = await ChatRoom.create({
        _id: chatRoomId,
        participants,
        lastMessageAt: new Date(),
      })
      return { success: true, message: "Chat room created successfully" }
    } catch {
      return {
        error: {
          message: ["ERR_DATABASE_CREATE_CHAT_ROOM"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
  }

  chatRoom.lastMessageAt = new Date()
  try {
    await chatRoom.save()
  } catch {
    return {
      error: {
        message: ["ERR_DATABASE_SAVE_CHAT_ROOM"],
        code: HTTP_STATUS.BAD_REQUEST,
      },
    }
  }
  return { success: true, message: "Chat room created successfully" }
}
export { getChatHistory, sortParticipants, updateChatRoom }
