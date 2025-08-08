import Link from "next/link"
import type { FunctionComponent } from "react"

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
    <li className="flex flex-col">
      <span className="text-sm text-zinc-700 dark:text-zinc-200">
        To:
        <Link href={`/chat/${userId}`} className="hover:underline">
          {userName || userId}
        </Link>
      </span>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {new Date(lastMessageAt).toLocaleString()}
      </span>
    </li>
  )
}

export default ChatRoomItem
