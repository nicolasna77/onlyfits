"use client"
import { chatClient, ablyClient } from "@/lib/ably"
import { ChatClientProvider, ChatRoomProvider } from "@ably/chat/react"
import type { FunctionComponent, ReactNode } from "react"
import { useEffect } from "react"

type ClientChatRoomProvider = {
  chatId: string
  children: ReactNode
}

const ClientChatRoomProvider: FunctionComponent<ClientChatRoomProvider> = ({
  chatId,
  children,
}) => {
  useEffect(() => {
    // Se connecter à Ably quand le composant est monté
    if (ablyClient && ablyClient.connection.state === 'initialized') {
      ablyClient.connect()
    }
  }, [])

  return (
    <ChatClientProvider client={chatClient}>
      <ChatRoomProvider name={chatId}>{children}</ChatRoomProvider>
    </ChatClientProvider>
  )
}

export default ClientChatRoomProvider
