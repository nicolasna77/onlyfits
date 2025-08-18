"use client"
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
import { authClient } from "@/lib/auth-client"
import { Mail, User } from "lucide-react"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useEffect, useState } from "react"
import type { FunctionComponent } from "react"
import ThemeSwitcher from "./SwitchTheme"

const DropDownNav: FunctionComponent = () => {
  const t = useTranslations("auth")
  const tCommon = useTranslations("common")
  const tProfile = useTranslations("profile")
  const { data: session, isPending } = authClient.useSession()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Ne pas rendre le contenu jusqu'à ce que le composant soit monté côté client
  if (!isMounted) {
    return (
      <div className="flex gap-2">
        <div className={buttonVariants({ variant: "default" })}>
          {t("signIn")}
        </div>
      </div>
    )
  }

  // Afficher un état de chargement pendant que la session se charge
  if (isPending) {
    return (
      <div className="flex gap-2">
        <div className={buttonVariants({ variant: "default" })}>
          {tCommon("loading")}
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex gap-2">
        <Link
          href="/auth/sign-in"
          className={buttonVariants({ variant: "default" })}
        >
          {t("signIn")}
        </Link>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity">
        <Avatar className="size-10 border-2 border-primary/10">
          <AvatarImage src={session.user.image || undefined} />
          <AvatarFallback className="bg-primary/5">
            {session.user.name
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
        {session.user.role == "ADMIN" && (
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
