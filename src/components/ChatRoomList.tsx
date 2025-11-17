"use client"
import ChatRoomItem from "@/components/ChatRoomItem"
import useAblyPresence from "@/hooks/useAblyPresence"
import type { PopulatedChatRoom } from "@/services/ChatRoom"
import type { FunctionComponent } from "react"

type ChatRoomListProps = {
  chatRooms: PopulatedChatRoom[]
  userId: string
  current?: string
}

const ChatRoomList: FunctionComponent<ChatRoomListProps> = ({
  chatRooms,
  userId,
  current,
}) => {
  // observe presence but don't auto-enter from this list
  const { members } = useAblyPresence("presence:site", { autoEnter: false })
  const presenceSet = new Set((members || []).map((m) => m.clientId))
  let rooms = chatRooms || []

  if (current) {
    const foundRoom = rooms.find((room) =>
      room.participants.some(
        (participant) => participant._id?.toString() === current,
      ),
    )

    if (!foundRoom) {
      const placeholderRoom = {
        _id: "",
        participants: [
          {
            _id: current,
            name: "Unknown",
          },
        ],
        lastMessageAt: new Date(),
        createdAt: new Date(),
        __isPlaceholder: true,
      } as unknown as PopulatedChatRoom & { __isPlaceholder: boolean }

      rooms = [placeholderRoom, ...rooms]
    }
  }

  return (
    <div>
      <ul className="space-y-4">
        {rooms.length === 0 ? (
          <li className="text-muted-foreground">No messages sent yet.</li>
        ) : (
          rooms.map((room) => {
            const participants = room.participants || []
            const otherParticipant = participants.find(
              (participant) => participant._id?.toString() !== userId,
            ) || { name: "Unknown", _id: "" }
            const isCurrent =
              Boolean(current) && otherParticipant._id?.toString() === current

            return (
              <div
                key={room._id}
                className={
                  isCurrent ? "bg-zinc-200 dark:bg-zinc-700 rounded-md" : ""
                }
              >
                <ChatRoomItem
                  userName={otherParticipant.name}
                  userId={otherParticipant._id?.toString()}
                  lastMessageAt={room.lastMessageAt}
                  isOnline={presenceSet.has(otherParticipant._id?.toString())}
                />
              </div>
            )
          })
        )}
      </ul>
    </div>
  )
}

export default ChatRoomList
