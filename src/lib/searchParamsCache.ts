import { createSearchParamsCache, parseAsString } from "nuqs/server"
// Note: import from 'nuqs/server' to avoid the "use client" directive

const searchParams = {
  filter: parseAsString.withDefault("all"),
}

export const searchParamsCache = createSearchParamsCache(searchParams)
