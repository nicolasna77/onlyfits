import ChatRoomLayout from "@/components/ChatRoomLayout"
import type { NextPage } from "next"
import { getTranslations } from "next-intl/server"

const ChatListPage: NextPage = async () => {
  const t = await getTranslations("chat")

  return (
    <ChatRoomLayout>
      <div className="flex flex-col items-center justify-center h-full py-20 text-center text-muted-foreground">
        <h2 className="text-2xl font-semibold mb-2">
          {t("noMessageSelected")}
        </h2>
        <p className="text-base">{t("selectChatToStart")}</p>
      </div>
    </ChatRoomLayout>
  )
}

export default ChatListPage
