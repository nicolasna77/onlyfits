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
  size = "default"
}: {
  user: (User | AvatarUserProps) | undefined
  className?: string
  size?: "sm" | "default" | "lg"
}) => {
  if (!user) return null
  
  const imageUrl = user.image || user.profileImage || "/default-avatar.png"
  
  return (
    <Avatar className={className}>
      <AvatarImage src={imageUrl} alt={user.name} />
      <AvatarFallback>{user.name?.charAt(0) || "U"}</AvatarFallback>
    </Avatar>
  )
}
export default AvatarUser
