import ChatRoomLayout from "@/components/ChatRoomLayout"
import type { ReactNode } from "react"

type ChatRoomWithIdLayoutProps = {
  children: ReactNode
  params: { id: string }
}

const ChatRoomWithIdLayout = async ({
  children,
  params,
}: ChatRoomWithIdLayoutProps) => {
  const id = await params.id

  return <ChatRoomLayout current={id}> {children}</ChatRoomLayout>
}

export default ChatRoomWithIdLayout
