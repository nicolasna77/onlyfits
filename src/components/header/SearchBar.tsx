"use client"
import { SearchIcon } from "lucide-react"
import { useState, useCallback } from "react"
import { AutoComplete } from "@/components/SearchAutoComplete"
import { getSearchResults } from "@/services/search"
import { Button } from "../ui/button"
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover"

type SearchItem = {
  value: string
  label: string
  type: "user" | "content"
}

type User = {
  id: string
  name: string
  email: string
}

type Content = {
  id: string
  description: string
}

function useSearch() {
  const [searchValue, setSearchValue] = useState("")
  const [items, setItems] = useState<SearchItem[]>([])
  const handleSearchChange = useCallback(async (value: string) => {
    setSearchValue(value)

    if (!value.trim()) {
      setItems([])

      return
    }

    try {
      const results = await getSearchResults(value)
      const mappedItems = [
        ...results.users.map((user: User) => ({
          value: user.id,
          label: `${user.name} (${user.email})`,
          type: "user" as const,
        })),
        ...results.contents.map((content: Content) => ({
          value: content.id,
          label: content.description,
          type: "content" as const,
        })),
      ]
      setItems(mappedItems)
    } catch (error) {
      console.error("Erreur lors de la recherche:", error)
      setItems([])
    }
  }, [])

  return { searchValue, setSearchValue, items, handleSearchChange }
}

type SearchComponentProps = {
  searchValue: string
  items: SearchItem[]
  onSearchValueChange: (value: string) => void
  onSelectedValueChange: (value: string) => void
}

function DesktopSearch({
  searchValue,
  items,
  onSearchValueChange,
  onSelectedValueChange,
}: SearchComponentProps) {
  return (
    <div className="grow max-sm:hidden">
      <div className="relative mx-auto w-full max-w-xs">
        <AutoComplete
          selectedValue={searchValue}
          onSelectedValueChange={onSelectedValueChange}
          searchValue={searchValue}
          onSearchValueChange={onSearchValueChange}
          items={items}
        />
      </div>
    </div>
  )
}

function MobileSearch({
  searchValue,
  items,
  onSearchValueChange,
  onSelectedValueChange,
}: SearchComponentProps) {
  return (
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
            onSelectedValueChange={onSelectedValueChange}
            searchValue={searchValue}
            onSearchValueChange={onSearchValueChange}
            items={items}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

function SearchBarProvider() {
  const { searchValue, setSearchValue, items, handleSearchChange } = useSearch()

  return {
    DesktopSearch: () => (
      <DesktopSearch
        searchValue={searchValue}
        items={items}
        onSearchValueChange={handleSearchChange}
        onSelectedValueChange={setSearchValue}
      />
    ),
    MobileSearch: () => (
      <MobileSearch
        searchValue={searchValue}
        items={items}
        onSearchValueChange={handleSearchChange}
        onSelectedValueChange={setSearchValue}
      />
    ),
  }
}

export { useSearch, DesktopSearch, MobileSearch, SearchBarProvider }
