import Image from "next/image"
import Link from "next/link"
import HeaderClient from "./HeaderClient"

export default function Header() {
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

        <HeaderClient />
      </div>
    </header>
  )
}
