"use client"
import useAblyPresence from "@/hooks/useAblyPresence"
import type { FC } from "react"

type Props = {
  user: { id: string; name?: string | null; image?: string | null }
}

const SitePresenceClient: FC<Props> = ({ user }) => {
  // Use a single site-wide presence channel. Adjust name if you want per-locale or per-region.
  const channel = "presence:site"

  // autoEnter: true — the hook will call enter() for us with initialData
  useAblyPresence(channel, {
    autoEnter: true,
    initialData: { id: user.id, name: user.name ?? undefined, avatar: user.image ?? undefined },
  })

  // This component is purely side-effecting (no UI). Returning null prevents any DOM changes.
  return null
}

export default SitePresenceClient
