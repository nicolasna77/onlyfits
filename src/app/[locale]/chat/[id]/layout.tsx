import ChatRoomLayout from "@/components/ChatRoomLayout"
import type { ReactNode } from "react"

type ChatRoomWithIdLayoutProps = {
  children: ReactNode
  params: Promise<{ id: string }>
}

const ChatRoomWithIdLayout = async ({
  children,
  params,
}: ChatRoomWithIdLayoutProps) => {
  const { id } = await params

  return <ChatRoomLayout current={id}> {children}</ChatRoomLayout>
}

export default ChatRoomWithIdLayout
