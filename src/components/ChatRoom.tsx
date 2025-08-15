"use client"
import Messages from "@/components/Messages"
import { ChatClient } from "@ably/chat"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import * as Ably from "ably"
import type { FunctionComponent } from "react"

type ChatRoomProps = {
  chatId: string
}

const ChatRoom: FunctionComponent<ChatRoomProps> = ({ chatId }) => {
  const ablyClient = new Ably.Realtime({
    authUrl: `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/AblyToken`,
  })
  const chatClient = new ChatClient(ablyClient)

  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name={chatId}>
        <div className="h-full">
          <Messages chatId={chatId} />
        </div>
      </ChatRoomProvider>
    </ChatClientProvider>
  )
}

export default ChatRoom
