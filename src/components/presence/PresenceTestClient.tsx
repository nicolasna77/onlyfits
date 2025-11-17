"use client"
import useAblyPresence from "@/hooks/useAblyPresence"
import { useMemo } from "react"

export default function PresenceTestClient() {
  // We only want to observe presence here — don't auto-enter from the test page.
  const { members } = useAblyPresence("presence:site", { autoEnter: false })

  const uniqueMembers = useMemo(() => {
    const byClient = new Map<string, any>()
    ;(members || []).forEach((m: any) => {
      if (m?.clientId) byClient.set(m.clientId, m)
    })
    return Array.from(byClient.values())
  }, [members])

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-lg font-medium mb-3">Online users ({uniqueMembers.length})</h1>
      <div className="space-y-2">
        {uniqueMembers.length === 0 && (
          <div className="text-sm text-muted-foreground">No users currently online (or not joined to presence:site).</div>
        )}
        <ul className="space-y-2">
          {uniqueMembers.map((m: any) => (
            <li key={m.clientId} className="flex items-center gap-3">
              {m.data?.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.data.avatar} alt={m.data?.name ?? m.clientId} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs">{(m.data?.name || m.clientId || "?").charAt(0).toUpperCase()}</div>
              )}
              <div>
                <div className="font-medium text-sm">{m.data?.name ?? m.clientId}</div>
                <div className="text-xs text-muted-foreground">{m.connectionId ?? "connection"}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
