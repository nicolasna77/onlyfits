import ChatRoomLayout from "@/components/ChatRoomLayout"
import type { NextPage } from "next"

const ChatListPage: NextPage = () => {
  return (
    <ChatRoomLayout>
      <div className="flex flex-col items-center justify-center h-full py-20 text-center text-muted-foreground">
        <h2 className="text-2xl font-semibold mb-2">No message selected</h2>
        <p className="text-base">Please select a chat to start messaging.</p>
      </div>
    </ChatRoomLayout>
  )
}

export default ChatListPage
