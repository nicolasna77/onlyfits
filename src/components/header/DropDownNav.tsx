"use client"
import SignOutButton from "@/components/auth/SignOutButton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { Mail, User } from "lucide-react"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { type FunctionComponent } from "react"
import ThemeSwitcher from "../SwitchTheme"
import AvatarUser from "../AvatarUserClient"
import SignInButton from "./SignInButton"

const DropDownNav: FunctionComponent = () => {
  const tProfile = useTranslations("profile")
  const { data: session } = authClient.useSession()

  if (!session) {
    return <SignInButton />
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity">
        <AvatarUser user={session.user} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuLabel className="flex flex-col space-y-1">
          <div className="flex items-center gap-2">
            <User className="size-4" />
            <span className="font-medium">{session.user.name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-3" />
            <span>{session.user.email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href={`/user/${session.user.id}`}
            className="flex items-center gap-2"
          >
            <User className="size-4" />
            <span>{tProfile("profile")}</span>
          </Link>
        </DropdownMenuItem>
        <ThemeSwitcher />
        {session.user.role === "ADMIN" && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard" className="flex items-center gap-2">
              <span>{"Dashboard"}</span>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <SignOutButton />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropDownNav
