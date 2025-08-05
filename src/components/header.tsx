"use client"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Menu } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import DropDownNav from "@/components/DropDownNav"
import ThemeSwitcher from "@/components/SwitchTheme"
import { AutoComplete } from "@/components/SearchAutoComplete"
import LocaleSwitcher from "./LocalSwitcher"

export default function Header() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  return (
    <header className="fixed bg-background border-b border-border top-0 inset-x-0 z-50">
      <nav className="mx-auto max-w-screen-3xl px-4 flex items-center justify-between h-16">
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
        <div className="block absolute w-1/4 left-1/2 -translate-x-1/2">
          {isMounted ? (
            <AutoComplete
              selectedValue={"dezdz"}
              onSelectedValueChange={(value) => {
                console.log(value)
              }}
              searchValue={"dezdz"}
              onSearchValueChange={(value) => {
                handleSearch(value)
              }}
              items={[]}
            />
          ) : (
            <div className="w-64 h-10 bg-muted rounded-md animate-pulse" />
          )}
        </div>
        <div className="flex items-center gap-5">
          <ThemeSwitcher />
          <LocaleSwitcher />
          <DropDownNav />
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="md:hidden p-2 hover:bg-accent rounded-md transition-colors"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-6 w-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-1/2">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
