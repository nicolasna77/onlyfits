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

import DropDownNav from "@/components/DropDownNav"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import ThemeSwitcher from "./switchTheme"

export default async function Header() {
  const session = await auth.api.getSession({
    headers: await headers(), // you need to pass the headers object.
  })

  const user = session
    ? {
        id: session.user.id,
        email: session.user.email,
        image: session.user.image,
        name: session.user.name,
      }
    : null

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
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2"></div>
        <div className="flex items-center gap-5">
          <ThemeSwitcher />
          <DropDownNav user={user} />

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
