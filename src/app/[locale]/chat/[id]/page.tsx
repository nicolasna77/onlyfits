import ChatRoom from "@/components/ChatRoom"
import { auth } from "@/lib/auth"
import type { NextPage } from "next"
import { headers } from "next/headers"

type MessagePageProps = {
  params: Promise<{ id: string }>
}
const sortParticipants = (id1: string, id2: string) => {
  return [id1, id2].sort() as [string, string]
}

const MessagePage: NextPage<MessagePageProps> = async ({ params }) => {
  const { id } = await params
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session || !session.user || !session.user.id) {
    throw new Error("ERR_UNAUTHORIZED")
  }

  const [user1, user2] = sortParticipants(session.user.id, id)

  const chatId = `chat:${user1}:${user2}`
  console.log(`chat id: ${chatId}`)

  return <ChatRoom chatId={chatId} />
}

export default MessagePage
