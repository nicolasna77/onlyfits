"use client"
import { ChatClient } from "@ably/chat"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import * as Ably from "ably"
import type { FunctionComponent } from "react"

type ClientChatRoomProvider = {
  chatId: string
  children: React.ReactNode
}

const ClientChatRoomProvider: FunctionComponent<ClientChatRoomProvider> = ({
  chatId,
  children,
}) => {
  const ablyClient = new Ably.Realtime({
    authUrl: `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/AblyToken`,
  })
  const chatClient = new ChatClient(ablyClient)

  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name={chatId}>{children}</ChatRoomProvider>
    </ChatClientProvider>
  )
}

export default ClientChatRoomProvider
