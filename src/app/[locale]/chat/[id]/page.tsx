import ChatRoom from "@/components/ChatRoom"
import { auth } from "@/lib/auth"
import { findUserById } from "@/services/Users"
import type { NextPage } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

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
      <div className="min-h-screen flex items-center justify-center text-foreground px-4">
        <div className="text-center">
          <span className="text-lg sm:text-xl">User not found</span>
        </div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)] text-foreground flex flex-col">
      <div className="p-3 sm:p-4 lg:p-6 border-b border-border flex-shrink-0 bg-card">
        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="sm:hidden p-2 hover:bg-accent rounded-lg transition-colors"
            aria-label="Retour à la liste des conversations"
          >
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </Link>
          <Link
            href={`/user/${id}`}
            className="text-base sm:text-lg lg:text-xl font-semibold hover:underline text-card-foreground transition-colors"
          >
            {userResult.name}
          </Link>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto bg-background">
        <ChatRoom chatId={chatId} />
      </div>
    </div>
  )
}

export default MessagePage
