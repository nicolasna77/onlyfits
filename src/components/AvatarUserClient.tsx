"use client"
import type { User } from "better-auth"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

type AvatarUserProps = {
  _id?: string
  name?: string
  image?: string | null
  profileImage?: string | null
}

const AvatarUser = ({
  user,
  className,
}: {
  user: (User | AvatarUserProps) | undefined
  className?: string
}) => {
  if (!user) {
    return null
  }

  const imageUrl = user.image || "/default-avatar.png"

  return (
    <Avatar className={`${className} w-10 h-10`}>
      <AvatarImage src={imageUrl} alt={user.name} />
      <AvatarFallback>{user.name?.charAt(0) || "U"}</AvatarFallback>
    </Avatar>
  )
}

export default AvatarUser
