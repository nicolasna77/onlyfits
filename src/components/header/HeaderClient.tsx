"use client"
import { MessageSquareText } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useSearch, DesktopSearch, MobileSearch } from "./SearchBar"
import DropDownNav from "@/components/header/DropDownNav"
import LocaleSwitcher from "./LocalSwitcher"
import { useState, useEffect } from "react"

export default function HeaderClient() {
  const { data: session } = authClient.useSession()
  const { searchValue, setSearchValue, items, handleSearchChange } = useSearch()
  const [unreadCount, setUnreadCount] = useState(0)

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
                <Badge 
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground rounded-full"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Link>
          </Button>
        )}
        <LocaleSwitcher />
        <DropDownNav />
      </div>
    </>
  )
}
