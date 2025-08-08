import ChatRoomItem from "@/components/ChatRoomItem"
import type { FunctionComponent } from "react"

type ChatRoomListProps = {
  chatRooms: {
    _id: string
    participants: {
      _id: string
      name: string
    }[]
    lastMessageAt: string
  }[]
  userId: string
  current?: string
}

const ChatRoomList: FunctionComponent<ChatRoomListProps> = ({
  chatRooms,
  userId,
  current,
}) => {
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
        lastMessageAt: "",
        __isPlaceholder: true,
      }
      rooms = [placeholderRoom, ...rooms]
    }
  }

  return (
    <div>
      <ul className="space-y-4">
        {rooms.length === 0 ? (
          <li className="text-muted-foreground">No messages sent yet.</li>
        ) : (
          rooms.map((room: any) => {
            const participants = room.participants || []
            const otherParticipant = participants.find(
              (participant: any) => participant._id?.toString() !== userId,
            ) || { name: "Unknown", _id: "" }

            const isCurrent =
              !!current && otherParticipant._id?.toString() === current

            return (
              <div
                key={room._id + (room.__isPlaceholder ? "-placeholder" : "")}
                className={
                  isCurrent ? "bg-zinc-200 dark:bg-zinc-700 rounded-md" : ""
                }
              >
                <ChatRoomItem
                  userName={otherParticipant.name}
                  userId={otherParticipant._id}
                  lastMessageAt={room.lastMessageAt}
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
