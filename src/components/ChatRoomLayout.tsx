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
      <div className="flex bg-background h-screen overflow-hidden">
        <aside
          className={`w-full sm:w-1/3 lg:w-1/5  border-r border-border p-4 overflow-y-auto ${current ? "hidden sm:block" : "block"}`}
        >
          <h2 className="text-lg font-semibold mb-4 text-foreground">
            {t("title")}
          </h2>
          <div className="text-muted-foreground">{t("error")}</div>
        </aside>
        <main
          className={`flex-1 overflow-hidden ${current ? "block" : "hidden sm:block"}`}
        >
          {children}
        </main>
      </div>
    )
  }

  // Todo: fix type
  // sanitize chatRooms to plain JS objects so they can be passed to client components
  const chatRooms = (chatRoomsResult as any[]).map((r) => ({
    ...r,
    _id: r._id?.toString?.() ?? String(r._id ?? ""),
    lastMessageAt: r.lastMessageAt
      ? new Date(r.lastMessageAt).toISOString()
      : null,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : null,
    participants: (r.participants || []).map((p: any) => ({
      ...p,
      _id: p._id?.toString?.() ?? String(p._id ?? ""),
    })),
  }))

  return (
    <div className="flex bg-background  overflow-hidden">
      <aside
        className={`w-full sm:w-1/3 md:w-2/6 lg:w-1/6 min-w-[30vw] border-r border-border p-4 overflow-y-auto ${current ? "hidden sm:block" : "block"}`}
      >
        <h2 className="text-lg font-semibold mb-4 text-foreground">
          {t("title")}
        </h2>
        <ChatRoomList
          chatRooms={chatRooms}
          userId={myId}
          current={current ?? undefined}
        />
      </aside>
      <main className={`flex-1  ${current ? "block" : "hidden sm:block"}`}>
        {children}
      </main>
    </div>
  )
}

export default ChatRoomLayout
