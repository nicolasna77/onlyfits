import createMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "./lib/auth"
import { headers } from "next/headers"

export default async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.match(/\.(svg|png|jpg|jpeg|gif|ico|webp)$/)) {
    return NextResponse.next()
  }

  const handleI18nRouting = createMiddleware({
    locales: ["en", "fr"],
    defaultLocale: "fr",
  })
  const i18nResponse = handleI18nRouting(request)
  const isAuthPage =
    request.nextUrl.pathname.includes("/sign-in") ||
    request.nextUrl.pathname.includes("/sign-up")

  if (isAuthPage) {
    return i18nResponse
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  }

  const isAdminRoute = request.nextUrl.pathname.includes("/admin")

  if (isAdminRoute && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  return i18nResponse
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
}
