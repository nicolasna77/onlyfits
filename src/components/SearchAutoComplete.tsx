"use client"
import { cn } from "@/lib/utils"
import type React from "react"

import { Command as CommandPrimitive } from "cmdk"
import { Check, FileIcon, SearchIcon, User, Hash } from "lucide-react"
import { useMemo, useState } from "react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "./ui/command"
import { Input } from "./ui/input"
import { Popover, PopoverAnchor, PopoverContent } from "./ui/popover"
import { Skeleton } from "./ui/skeleton"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { Badge } from "./ui/badge"
import { useRouter } from "next/navigation"

type ItemType = {
  value: string
  label: string
  type: "user" | "content"
  description?: string
}

type Props<T extends string> = {
  selectedValue: T
  onSelectedValueChange: (value: T) => void
  searchValue: string
  onSearchValueChange: (value: string) => void
  items: ItemType[]
  isLoading?: boolean
  emptyMessage?: string
  placeholder?: string
}

export function AutoComplete<T extends string>({
  selectedValue,
  onSelectedValueChange,
  searchValue,
  onSearchValueChange,
  items,
  isLoading,
  emptyMessage = "No items found.",
  placeholder = "Search users and content...",
}: Props<T>) {
  const [open, setOpen] = useState(false)

  const labels = useMemo(
    () =>
      items.reduce(
        (acc, item) => {
          acc[item.value] = item.label
          return acc
        },
        {} as Record<string, string>,
      ),
    [items],
  )

  const reset = () => {
    onSelectedValueChange("" as T)
    onSearchValueChange("")
  }

  const onInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (
      !e.relatedTarget?.hasAttribute("cmdk-list") &&
      labels[selectedValue] !== searchValue
    ) {
      reset()
    }
  }
  const router = useRouter()

  const groupedItems = useMemo(() => {
    const users = items.filter((item) => item.type === "user")
    const content = items.filter((item) => item.type === "content")
    return { users, content }
  }, [items])

  return (
    <div className="relative mx-auto w-full max-w-md">
      <Popover open={open} onOpenChange={setOpen}>
        <Command shouldFilter={false}>
          <PopoverAnchor asChild>
            <CommandPrimitive.Input
              asChild
              value={searchValue}
              onValueChange={onSearchValueChange}
              onKeyDown={(e) => setOpen(e.key !== "Escape")}
              onMouseDown={() => setOpen((open) => !!searchValue || !open)}
              onFocus={() => setOpen(true)}
              onBlur={onInputBlur}
            >
              <div className="relative">
                <Input
                  placeholder={placeholder}
                  className="h-11 pl-10 pr-16 text-sm transition-all duration-200 border-2 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 hover:border-border/80"
                  type="search"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3">
                  <SearchIcon size={18} className="text-muted-foreground/70" />
                </div>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center pr-3">
                  <kbd className="inline-flex h-6 items-center rounded border border-border/50 bg-muted/50 px-2 font-mono text-xs font-medium text-muted-foreground/80 shadow-sm">
                    ⌘K
                  </kbd>
                </div>
              </div>
            </CommandPrimitive.Input>
          </PopoverAnchor>
          {!open && <CommandList aria-hidden="true" className="hidden" />}
          <PopoverContent
            asChild
            onOpenAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              if (
                e.target instanceof Element &&
                e.target.hasAttribute("cmdk-input")
              ) {
                e.preventDefault()
              }
            }}
            className="w-(--radix-popover-trigger-width) p-0 shadow-lg border-2"
          >
            <CommandList className="max-h-80">
              {isLoading && (
                <CommandPrimitive.Loading>
                  <div className="p-3 space-y-2">
                    <Skeleton className="h-8 w-full rounded-md" />
                    <Skeleton className="h-8 w-3/4 rounded-md" />
                    <Skeleton className="h-8 w-1/2 rounded-md" />
                  </div>
                </CommandPrimitive.Loading>
              )}

              {!isLoading &&
              (groupedItems.users.length > 0 ||
                groupedItems.content.length > 0) ? (
                <>
                  {groupedItems.users.length > 0 && (
                    <CommandGroup heading="Users" className="px-2 py-1.5">
                      {groupedItems.users.map((option) => (
                        <CommandItem
                          key={option.value}
                          value={option.value}
                          onMouseDown={(e) => e.preventDefault()}
                          onSelect={() => {
                            router.push(`/user/${option.value}`)
                          }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 hover:bg-accent/80 data-[selected=true]:bg-accent"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Avatar className="h-8 w-8 border-2 border-background shadow-sm">
                              <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                                {option.label.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">
                                {option.label}
                              </div>
                              {option.description && (
                                <div className="text-xs text-muted-foreground truncate">
                                  {option.description}
                                </div>
                              )}
                            </div>
                            <Badge
                              variant="secondary"
                              className="text-xs font-medium"
                            >
                              <User size={10} className="mr-1" />
                              User
                            </Badge>
                          </div>
                          <Check
                            className={cn(
                              "h-4 w-4 text-primary",
                              selectedValue === option.value
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}

                  {groupedItems.content.length > 0 && (
                    <CommandGroup heading="Content" className="px-2 py-1.5">
                      {groupedItems.content.map((option) => (
                        <CommandItem
                          key={option.value}
                          value={option.value}
                          onMouseDown={(e) => e.preventDefault()}
                          onSelect={() => {
                            router.push(`/post/${option.value}`)
                          }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 hover:bg-accent/80 data-[selected=true]:bg-accent"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="h-8 w-8 rounded-md bg-secondary/50 border-2 border-background shadow-sm flex items-center justify-center">
                              <FileIcon
                                size={14}
                                className="text-muted-foreground"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">
                                {option.label}
                              </div>
                              {option.description && (
                                <div className="text-xs text-muted-foreground truncate">
                                  {option.description}
                                </div>
                              )}
                            </div>
                            <Badge
                              variant="outline"
                              className="text-xs font-medium"
                            >
                              <Hash size={10} className="mr-1" />
                              Post
                            </Badge>
                          </div>
                          <Check
                            className={cn(
                              "h-4 w-4 text-primary",
                              selectedValue === option.value
                                ? "opacity-100"
                                : "opacity-0",
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </>
              ) : null}

              {!isLoading &&
              searchValue.length > 0 &&
              groupedItems.users.length === 0 &&
              groupedItems.content.length === 0 ? (
                <CommandEmpty className="py-8 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <SearchIcon
                      size={24}
                      className="text-muted-foreground/50"
                    />
                    <div className="text-sm font-medium">{emptyMessage}</div>
                    <div className="text-xs text-muted-foreground">
                      Try adjusting your search terms
                    </div>
                  </div>
                </CommandEmpty>
              ) : null}
            </CommandList>
          </PopoverContent>
        </Command>
      </Popover>
    </div>
  )
}
