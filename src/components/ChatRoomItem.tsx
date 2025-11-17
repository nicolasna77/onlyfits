"use client"
import Link from "next/link"
import type { FunctionComponent } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

type ChatRoomItemProps = {
  userId: string
  userName?: string
  lastMessageAt: string
  isOnline?: boolean
}

const ChatRoomItem: FunctionComponent<ChatRoomItemProps> = ({
  userId,
  userName,
  lastMessageAt,
  isOnline = false,
}) => (
  <li className="flex items-center gap-3 p-3 hover:bg-accent rounded-lg transition-colors cursor-pointer">
    <Avatar className="w-10 h-10">
      <AvatarImage src={""} />
      <AvatarFallback className="bg-muted text-muted-foreground font-medium">
        {userName?.charAt(0).toUpperCase() || "?"}
      </AvatarFallback>
    </Avatar>
    <div className="flex-1 min-w-0">
      <Link href={`/chat/${userId}`} className="block">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-foreground truncate hover:underline">
            {userName || userId}
          </p>
          {isOnline && (
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-500"
              aria-hidden
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {lastMessageAt ? new Date(lastMessageAt).toLocaleString() : "Never"}
        </p>
      </Link>
    </div>
  </li>
)

export default ChatRoomItem
