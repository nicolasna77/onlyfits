import { findUserById } from "@/services/Users"
import Link from "next/link"
import type { ReactNode } from "react"

type ChatRoomWithIdLayoutProps = {
  children: ReactNode
  params: { id: string }
}

const ChatRoomWithIdLayout = async ({
  children,
  params,
}: ChatRoomWithIdLayoutProps) => {
  const id = await params.id
  const userResult = await findUserById(id)
  if ("error" in userResult) {
    return (
      <div className="min-h-screen flex items-center justify-center text-foreground">
        <span>User not found</span>
      </div>
    )
  }
  const userName = userResult.name
  return (
    <div className="min-h-screen text-foreground">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-700">
        <Link
          href={`/user/${id}`}
          className="text-lg font-semibold hover:underline"
        >
          {userName}
        </Link>
      </div>
      <div>{children}</div>
    </div>
  )
}

export default ChatRoomWithIdLayout
