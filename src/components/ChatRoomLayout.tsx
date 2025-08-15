import ChatRoomList from "@/components/ChatRoomList"
import { auth } from "@/lib/auth"
import { getChatHistory } from "@/services/ChatRoom"
import { getTranslations } from "next-intl/server"
import { headers } from "next/headers"
import type { FunctionComponent, ReactNode } from "react"

type ChatRoomLayoutProps = {
  children: ReactNode
  current?: string
}

const ChatRoomLayout: FunctionComponent<ChatRoomLayoutProps> = async ({
  children,
  current = null,
}) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user?.id) {
    return <div>Unauthorized</div>
  }

  const t = await getTranslations("chat")
  const myId = session.user.id
  const chatRoomsResult = await getChatHistory(myId)

  if ("error" in chatRoomsResult) {
    console.error("Error fetching chat history:", chatRoomsResult.error)
    return (
      <div className="flex min-h-screen bg-background">
        <aside className="w-1/4 border-r border-zinc-200 dark:border-zinc-700 p-4">
          <h2 className="text-lg font-semibold mb-4">{t("title")}</h2>
          <div className="text-muted-foreground">{t("error")}</div>
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    )
  }

  // todo: fix type
  const chatRooms = chatRoomsResult

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-1/4 border-r border-zinc-200 dark:border-zinc-700 p-4">
        <h2 className="text-lg font-semibold mb-4">{t("title")}</h2>
        <ChatRoomList
          chatRooms={chatRooms}
          userId={myId}
          current={current ?? undefined}
        />
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  )
}

export default ChatRoomLayout
