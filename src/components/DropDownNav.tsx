import SignOutButton from "@/components/SignOutButton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Calendar, Mail, User } from "lucide-react"
import Link from "next/link"
import { FunctionComponent } from "react"

type Props = {
  user: {
    name: string
    email: string
    image: string | null | undefined
    id: string
  } | null
}

const DropDownNav: FunctionComponent<Props> = ({ user }) => {
  if (!user) {
    return (
      <div className="flex gap-2">
        <Link
          href="/auth/sign-in"
          className={buttonVariants({ variant: "default" })}
        >
          S&apos;identifier
        </Link>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity">
        <Avatar className="size-10 border-2 border-primary/10">
          <AvatarImage src={user.image || undefined} />
          <AvatarFallback className="bg-primary/5">
            {user.name
              ?.split(" ")
              .map((name: string) => name[0])
              .join("")}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuLabel className="flex flex-col space-y-1">
          <div className="flex items-center gap-2">
            <User className="size-4" />
            <span className="font-medium">{user.name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-3" />
            <span>{user.email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`user/${user.id}`} className="flex items-center gap-2">
            <User className="size-4" />
            <span>Mon profil</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profil/orders" className="flex items-center gap-2">
            <Calendar className="size-4" />
            <span>Mes commandes</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <SignOutButton />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropDownNav
