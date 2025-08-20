import { defineRouting } from "next-intl/routing"

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "fr",
  pathnames: {
    "/": "/",
    "/pathnames": {
      en: "/pathnames",
      fr: "/pathnames",
    },
  },
})

export type Pathnames = keyof typeof routing.pathnames

export type Locale = (typeof routing.locales)[number]
