import Link from "next/link"
import type { FunctionComponent } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

type ChatRoomItemProps = {
  userId: string
  userName?: string
  lastMessageAt: string
}

const ChatRoomItem: FunctionComponent<ChatRoomItemProps> = ({
  userId,
  userName,
  lastMessageAt,
}) => {
  return (
    <li className="flex items-center gap-3 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer">
      <Avatar className="w-10 h-10">
        <AvatarImage src={""} />
        <AvatarFallback className="bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium">
          {userName?.charAt(0).toUpperCase() || "?"}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <Link href={`/chat/${userId}`} className="block">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate hover:underline">
            {userName || userId}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {lastMessageAt ? new Date(lastMessageAt).toLocaleString() : "Never"}
          </p>
        </Link>
      </div>
    </li>
  )
}

export default ChatRoomItem
