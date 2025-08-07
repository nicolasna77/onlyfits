import { auth } from "@/lib/auth"
import { getChatHistory } from "@/services/ChatRoom"
import { headers } from "next/headers"
import Link from "next/link"
import type { ReactNode } from "react"

type ChatLayoutProps = {
  children: ReactNode
  params: { id: string; lang: string }
}

const ChatLayout = async ({ children, params }: ChatLayoutProps) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user?.id) {
    return <div>Unauthorized</div>
  }

  const myId = session.user.id
  const chatRoomsResult = await getChatHistory(myId)

  if ("error" in chatRoomsResult) {
    console.error("Error fetching chat history:", chatRoomsResult.error)
    return (
      <div className="flex min-h-screen bg-background">
        <aside className="w-1/4 border-r border-zinc-200 dark:border-zinc-700 p-4">
          <h2 className="text-lg font-semibold mb-4">Last Messages Sent</h2>
          <div className="text-muted-foreground">
            Error loading chat history.
          </div>
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    )
  }

  const chatRooms = chatRoomsResult as any[]

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-1/4 border-r border-zinc-200 dark:border-zinc-700 p-4">
        <h2 className="text-lg font-semibold mb-4">Last Messages Sent</h2>
        <ul className="space-y-4">
          {chatRooms.length === 0 ? (
            <li className="text-muted-foreground">No messages sent yet.</li>
          ) : (
            chatRooms.map((room: any) => {
              const participants = room.participants || []
              const otherParticipant = participants.find(
                (participant: any) => participant._id?.toString() !== myId,
              )

              const otherParticipantId =
                otherParticipant?._id?.toString() || "Unknown"

              // Do not duplicate the current userId item
              if (otherParticipantId === myId) {
                return null
              }

              return (
                <li key={room._id} className="flex flex-col">
                  <span className="text-sm text-zinc-700 dark:text-zinc-200">
                    To:
                    <Link
                      href={`/chat/${otherParticipantId}`}
                      className="hover:underline"
                    >
                      {otherParticipant?.name || otherParticipantId}
                    </Link>
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {new Date(room.lastMessageAt).toLocaleString()}
                  </span>
                </li>
              )
            })
          )}
        </ul>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  )
}

export default ChatLayout
