import type { ReactNode } from "react"
import Image from "next/image"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid  min-h-[calc(100vh_-_theme(spacing.16))] lg:grid-cols-2">
      <div className="flex flex-col  gap-4 p-6 md:p-10 border-r border-border">
        <div className="flex flex-1 items-center m-auto justify-center">
          {children}
        </div>
      </div>
      <div className=" relative bg-secondary hidden lg:block">
        <Image
          src={"/auth-illustration.svg"}
          alt="Image"
          width={700}
          height={700}
          priority
          className="absolute inset-0 m-auto   "
        />
      </div>
    </div>
  )
}
