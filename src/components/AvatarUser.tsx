import type { User } from "better-auth"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

type AvatarUserProps = {
  name?: string
  image?: string | null
}

const AvatarUser = ({
  user,
  className,
}: {
  user: (User | AvatarUserProps) | undefined
  className?: string
}) => {
  if (!user) return null
  return (
    <Avatar className={className}>
      <AvatarImage src={user.image || "/default-avatar.png"} alt={user.name} />
      <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
    </Avatar>
  )
}
export default AvatarUser
