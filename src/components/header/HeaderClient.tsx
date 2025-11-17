"use client"
import DropDownNav from "@/components/header/DropDownNav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import useAblyPresence from "@/hooks/useAblyPresence"
import { authClient } from "@/lib/auth-client"
import { MessageSquareText } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import LocaleSwitcher from "./LocalSwitcher"
import { DesktopSearch, MobileSearch, useSearch } from "./SearchBar"

export default function HeaderClient() {
  const { data: session } = authClient.useSession()
  const { searchValue, setSearchValue, items, handleSearchChange } = useSearch()
  const [unreadCount, setUnreadCount] = useState(0)
  // presence hook: always called, but autoEnter only when session exists
  const { members } = useAblyPresence("presence:site", {
    autoEnter: !!session?.user?.id,
    initialData: session?.user
      ? {
          id: session.user.id,
          name: session.user.name ?? undefined,
          avatar: session.user.image ?? undefined,
        }
      : undefined,
  })

  const onlineCount = useMemo(() => {
    if (!members || members.length === 0) return 0
    // dedupe by clientId (your token creation sets clientId to userId)
    return new Set(members.map((m) => m.clientId)).size
  }, [members])

  // TODO: Remplacer par la vraie logique pour récupérer les messages non lus
  useEffect(() => {
    if (session?.user?.id) {
      // Pour l'instant, on met 0 en attendant l'implémentation de la vraie logique
      setUnreadCount(0)
    }
  }, [session?.user?.id])

  return (
    <>
      <DesktopSearch
        searchValue={searchValue}
        items={items}
        onSearchValueChange={handleSearchChange}
        onSelectedValueChange={setSearchValue}
      />

      <div className="flex flex-1 items-center justify-end gap-2">
        <MobileSearch
          searchValue={searchValue}
          items={items}
          onSearchValueChange={handleSearchChange}
          onSelectedValueChange={setSearchValue}
        />
        {session?.user.id && (
          <Button variant={"outline"} asChild className="relative">
            <Link href="/chat">
              <MessageSquareText className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground rounded-full">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Badge>
              )}
            </Link>
          </Button>
        )}
        {session?.user?.id && (
          <div className="flex items-center">
            <Badge className="h-5 min-w-[1.25rem] px-1 text-xs rounded-full">
              {onlineCount}
            </Badge>
          </div>
        )}
        <LocaleSwitcher />
        <DropDownNav />
      </div>
    </>
  )
}
