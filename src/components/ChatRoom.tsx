"use client"
import { Messages } from "@/components/Messages"
import { ChatClient } from "@ably/chat"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import * as Ably from "ably"
import { FunctionComponent } from "react"

type ChatRoomProps = {
  chatId: string
}

const ChatRoom: FunctionComponent<ChatRoomProps> = ({ chatId }) => {
  const ablyClient = new Ably.Realtime({
    authUrl: `${window.location.origin}/api/AblyToken`,
  })
  const chatClient = new ChatClient(ablyClient)

  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name={chatId}>
        <div>
          <Messages />
        </div>
      </ChatRoomProvider>
    </ChatClientProvider>
  )
}

export default ChatRoom
