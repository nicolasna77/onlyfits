import ChatRoomLayout from "@/components/ChatRoomLayout"
import type { NextPage } from "next"
import { getTranslations } from "next-intl/server"

const ChatListPage: NextPage = async () => {
  const t = await getTranslations("chat")

  return (
    <ChatRoomLayout>
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground px-4 overflow-hidden">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold mb-2 max-w-md">
          {t("noMessageSelected")}
        </h2>
        <p className="text-sm sm:text-base lg:text-lg max-w-sm">{t("selectChatToStart")}</p>
      </div>
    </ChatRoomLayout>
  )
}

export default ChatListPage
