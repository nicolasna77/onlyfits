import { NextRequest, NextResponse } from "next/server"
import createMiddleware from "next-intl/middleware"
import { routing } from "./i18n/routing"

export default createMiddleware(routing)

const locales = ["fr", "en"]
const defaultLocale = "fr"

function getLocale(request: NextRequest): string {
  const acceptLang = request.headers.get("accept-language")
  const preferred = acceptLang?.split(",")?.[0]?.split("-")?.[0]

  return locales.includes(preferred || "") ? preferred! : defaultLocale
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  )

  if (pathnameHasLocale) return

  const locale = getLocale(request)
  request.nextUrl.pathname = `/${locale}${pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
}
