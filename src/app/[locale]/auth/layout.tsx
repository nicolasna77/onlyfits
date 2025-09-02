import type { ReactNode } from "react"
import Image from "next/image"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid  min-h-screen lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 items-center m-auto justify-center">
          {children}
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src={"/auth-illustration.svg"}
          alt="Image"
          width={500}
          height={500}
          priority
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.4] "
        />
      </div>
    </div>
  )
}
