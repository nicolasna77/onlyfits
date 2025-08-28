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
import { Mail, Settings, User } from "lucide-react"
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

  const links = [
    {
      href: `/user/${session.user.id}`,
      label: tProfile("profile"),
      icon: <User className="size-4" />,
    },
    {
      href: `/setting`,
      label: tProfile("settings"),
      icon: <Settings className="size-4" />,
    },
  ]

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
        {links.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href} className="flex items-center gap-2">
              {link.icon}
              <span>{link.label}</span>
            </Link>
          </DropdownMenuItem>
        ))}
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
