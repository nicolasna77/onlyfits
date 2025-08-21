"use client"
import { MessageSquareText } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useSearch, DesktopSearch, MobileSearch } from "./SearchBar"
import DropDownNav from "@/components/header/DropDownNav"
import LocaleSwitcher from "./LocalSwitcher"

export default function HeaderClient() {
  const { data: session } = authClient.useSession()
  const { searchValue, setSearchValue, items, handleSearchChange } = useSearch()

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
          <Button variant={"outline"} asChild>
            <Link href="/chat">
              <MessageSquareText className="h-5 w-5" />
            </Link>
          </Button>
        )}
        <LocaleSwitcher />
        <DropDownNav />
      </div>
    </>
  )
}
