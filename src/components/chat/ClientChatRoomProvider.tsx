"use client"
import { chatClient } from "@/lib/ably"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import type { FunctionComponent } from "react"

type ClientChatRoomProvider = {
  chatId: string
  children: React.ReactNode
}

const ClientChatRoomProvider: FunctionComponent<ClientChatRoomProvider> = ({
  chatId,
  children,
}) => {
  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name={chatId}>{children}</ChatRoomProvider>
    </ChatClientProvider>
  )
}

export default ClientChatRoomProvider
