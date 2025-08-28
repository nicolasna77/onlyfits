import NavSetting from "@/components/NavSetting"
import { useTranslations } from "next-intl"
import type React from "react"

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("settings")

  return (
    <main className="flex min-h-[calc(100vh_-_theme(spacing.16))] bg-background flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10 ">
      <div className="container w-full mx-auto grid gap-2">
        <h1 className="font-semibold text-3xl">{t("title")}</h1>
      </div>
      <div className="grid md:grid-cols-[180px_1fr] lg:grid-cols-[250px_1fr] items-start gap-6 container w-full mx-auto">
        <NavSetting />
        <div>{children}</div>
      </div>
    </main>
  )
}
