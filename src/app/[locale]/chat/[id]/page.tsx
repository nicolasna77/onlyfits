import ChatRoom from "@/components/ChatRoom"
import { auth } from "@/lib/auth"
import { findUserById } from "@/services/Users"
import type { NextPage } from "next"
import { headers } from "next/headers"
import Link from "next/link"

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

  const userResult = await findUserById(id)
  if ("error" in userResult) {
    return (
      <div className="min-h-screen flex items-center justify-center text-foreground">
        <span>User not found</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-foreground">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-700">
        <Link
          href={`/user/${id}`}
          className="text-lg font-semibold hover:underline"
        >
          {userResult.name}
        </Link>
      </div>
      <div>
        <ChatRoom chatId={chatId} />
      </div>
    </div>
  )
}

export default MessagePage
