import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import ChatRoom from "@/models/ChatRoom"

type ErrorResultType = {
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

export type GetChatHistoryType = (args: {
  userId: string
}) => Promise<PopulatedChatRoom[] | ErrorResultType>

export type UpdateChatRoomType = (args: {
  chatRoomId: string
}) => Promise<{ success: true; message: string } | ErrorResultType>
