"use client"
import { chatClient } from "@/lib/ably"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import type { FunctionComponent, ReactNode } from "react"

type ClientChatRoomProvider = {
  chatId: string
  children: ReactNode
}

const ClientChatRoomProvider: FunctionComponent<ClientChatRoomProvider> = ({
  chatId,
  children,
}) => (
  <ChatClientProvider client={chatClient}>
    <ChatRoomProvider name={chatId}>{children}</ChatRoomProvider>
  </ChatClientProvider>
)

export default ClientChatRoomProvider
