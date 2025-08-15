"use client"
import { MessageSquareText, SearchIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import DropDownNav from "@/components/DropDownNav"
import { AutoComplete } from "@/components/SearchAutoComplete"
import LocaleSwitcher from "./LocalSwitcher"
import { getSearchResults } from "@/services/search"
import { Button, buttonVariants } from "./ui/button"
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover"

export default function Header() {
  const [isMounted, setIsMounted] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [items, setItems] = useState<
    { value: string; label: string; type: "user" | "content" }[]
  >([])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    const fetchResults = async () => {
      if (!searchValue) {
        setItems([])
        return
      }
      const results = await getSearchResults(searchValue)
      const mappedItems = [
        ...results.users.map(
          (user: { id: string; name: string; email: string }) => ({
            value: user.id,
            label: `${user.name} (${user.email})`,
            type: "user" as const,
          }),
        ),
        ...results.contents.map((content: { id: string; title: string }) => ({
          value: content.id,
          label: content.title,
          type: "content" as const,
        })),
      ]
      setItems(mappedItems)
    }
    fetchResults()
  }, [searchValue])

  return (
    <header className="fixed bg-background w-full mx-auto  top-0 z-50 border-b border-border px-4 md:px-6">
      <div className="flex h-16 items-center justify-between gap-4">
        <div className="flex-1">
          <Link href="/" className="text-xl font-bold">
            <Image
              src="/favicon.ico"
              alt="logo"
              width={40}
              height={40}
              quality={100}
              priority
            />
          </Link>
        </div>

        <div className="grow max-sm:hidden">
          {/* Search form */}
          <div className="relative mx-auto w-full max-w-xs">
            {isMounted ? (
              <AutoComplete
                selectedValue={searchValue}
                onSelectedValueChange={setSearchValue}
                searchValue={searchValue}
                onSearchValueChange={setSearchValue}
                items={items}
              />
            ) : (
              <div className="w-64 h-10 bg-muted rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-1 items-center justify-end gap-2">
          <div className="sm:hidden">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant={"outline"} size={"icon"}>
                  <SearchIcon className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <AutoComplete
                  selectedValue={searchValue}
                  onSelectedValueChange={setSearchValue}
                  searchValue={searchValue}
                  onSearchValueChange={setSearchValue}
                  items={items}
                />
              </PopoverContent>
            </Popover>
          </div>
          <Link className={buttonVariants({ variant: "outline" })} href="/chat">
            <MessageSquareText className="h-5 w-5" />
          </Link>
          <LocaleSwitcher />
          <DropDownNav />
        </div>
      </div>
    </header>
  )
}
