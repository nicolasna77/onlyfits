import Header from "@/components/header/Header"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { routing } from "@/i18n/routing"
import type { Metadata } from "next"
import { NextIntlClientProvider, hasLocale } from "next-intl"
import { notFound } from "next/navigation"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { Suspense, type PropsWithChildren, type ReactNode } from "react"
import "../globals.css"
import Loading from "../loading"

export const metadata: Metadata = {
  title: "OnlyFits",
  description: "Partager votre savoir",
}

export default async function RootLayout({
  children,
  modal,
  params,
}: PropsWithChildren<
  Readonly<{
    modal: ReactNode
    params: Promise<{ locale: string }>
  }>
>) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={` bg-background`}>
        <NuqsAdapter>
          <NextIntlClientProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <Header />
              <div className="mt-16">
                {modal}
                <Suspense fallback={<Loading />}>{children}</Suspense>
              </div>
            </ThemeProvider>
          </NextIntlClientProvider>
        </NuqsAdapter>
        <Toaster />
      </body>
    </html>
  )
}
