import ChatRoomItem from "@/components/ChatRoomItem"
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
            console.log("room", room)
            const participants = room.participants || []
            const otherParticipant = participants.find(
              (participant) => participant._id?.toString() !== userId,
            ) || { name: "Unknown", _id: "" }

            const isCurrent =
              !!current && otherParticipant._id?.toString() === current

            return (
              <div
                key={room._id}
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
