import { ablyClient } from "@/lib/ably"
import { useCallback, useEffect, useRef, useState } from "react"

type PresenceMember = {
  clientId: string
  connectionId?: string
  data?: any
}

type UseAblyPresenceReturn = {
  members: PresenceMember[]
  enter: (data?: any) => Promise<void>
  update: (data?: any) => Promise<void>
  leave: () => Promise<void>
  isJoined: boolean
}

export default function useAblyPresence(
  channelName: string,
  opts: { autoEnter?: boolean; initialData?: any } = { autoEnter: true },
): UseAblyPresenceReturn {
  const { autoEnter, initialData } = opts
  console.debug("useAblyPresence init", {
    channelName,
    autoEnter: opts.autoEnter,
  })
  const [members, setMembers] = useState<PresenceMember[]>([])
  const [isJoined, setIsJoined] = useState(false)
  const channelRef = useRef<any | null>(null)
  const joinedRef = useRef(false)

  const ensureChannel = useCallback(() => {
    if (!channelRef.current) {
      console.debug("ensureChannel: creating channel", channelName)
      channelRef.current = ablyClient.channels.get(channelName)
    }
    return channelRef.current!
  }, [channelName])

  const setMembersFromPresence = useCallback((presenceMembers: any[]) => {
    // presence.get may return a Presence[] (members) or PresenceMessage[], normalize
    const normalized: PresenceMember[] = (presenceMembers as any[]).map(
      (m) => ({
        clientId: m.clientId ?? m.clientId,
        connectionId: m.connectionId ?? m.connectionId,
        data: m.data ?? m.data,
      }),
    )
    setMembers(normalized)
  }, [])

  // Rate limit and debounce controls
  const lastGetRef = useRef<number>(0)
  const GET_COOLDOWN_MS = 1000 // don't call presence.get more than once per second per client

  const updateTimerRef = useRef<number | null>(null)
  const pendingUpdateResolversRef = useRef<Array<() => void>>([])
  const lastUpdateDataRef = useRef<any>(null)
  const UPDATE_DEBOUNCE_MS = 500 // batch updates within 500ms

  const lastEnterRef = useRef<number>(0)
  const ENTER_COOLDOWN_MS = 1000

  const fetchInitial = useCallback(() => {
    const channel = ensureChannel()
    try {
      const now = Date.now()
      if (now - lastGetRef.current < GET_COOLDOWN_MS) {
        console.debug("presence.get: skipped due to cooldown", { channelName })
        return
      }
      lastGetRef.current = now
      console.debug("presence.get: requesting presence list for", channelName)
      // callback-style API
      channel.presence.get((err: Error | null, result: any[]) => {
        if (err) {
          console.error("Ably presence.get error:", err)
          return
        }
        console.debug("presence.get: got result for", channelName, {
          count: result?.length,
        })
        setMembersFromPresence(result)
      })
    } catch (e) {
      console.warn("presence.get failed", e)
    }
  }, [ensureChannel, setMembersFromPresence])

  const handlePresenceMessage = useCallback((msg: any) => {
    try {
      console.debug("presence.message", { channelName, msg })
    } catch (e) {
      /* ignore logging errors */
    }

    setMembers((cur) => {
      const byClient = new Map(cur.map((m) => [m.clientId, m]))
      const clientId = msg.clientId
      if (msg.action === "enter" || msg.action === "update") {
        byClient.set(clientId!, {
          clientId: clientId!,
          connectionId: msg.connectionId,
          data: msg.data,
        })
      } else if (msg.action === "leave") {
        byClient.delete(clientId!)
      }
      return Array.from(byClient.values())
    })
  }, [])

  const subscribePresence = useCallback(() => {
    const channel = ensureChannel()
    console.debug("subscribePresence: subscribing to presence for", channelName)
    channel.presence.subscribe(handlePresenceMessage)
  }, [ensureChannel, handlePresenceMessage])

  const unsubscribePresence = useCallback(() => {
    try {
      const channel = channelRef.current
      if (channel) channel.presence.unsubscribe(handlePresenceMessage)
    } catch (e) {
      // ignore
    }
  }, [handlePresenceMessage])

  const enter = useCallback(
    async (data?: any) => {
      const channel = ensureChannel()
      const now = Date.now()
      if (now - lastEnterRef.current < ENTER_COOLDOWN_MS) {
        console.debug("presence.enter: skipped due to enter cooldown", {
          channelName,
        })
        return Promise.resolve()
      }
      lastEnterRef.current = now
      return new Promise<void>((resolve) => {
        console.debug("presence.enter: calling enter", { channelName, data })
        channel.presence.enter(data, (err?: Error) => {
          if (err) console.error("presence.enter error:", err)
          else {
            console.debug("presence.enter: success", { channelName })
            joinedRef.current = true
            setIsJoined(true)
          }
          resolve()
        })
      })
    },
    [ensureChannel],
  )

  const update = useCallback(
    async (data?: any) => {
      const channel = ensureChannel()
      // Debounce updates: coalesce multiple update calls within UPDATE_DEBOUNCE_MS
      lastUpdateDataRef.current = data
      return new Promise<void>((resolve) => {
        pendingUpdateResolversRef.current.push(() => resolve())
        if (updateTimerRef.current) {
          // timer already scheduled
          return
        }
        updateTimerRef.current = window.setTimeout(() => {
          try {
            const payload = lastUpdateDataRef.current
            console.debug("presence.update: sending debounced update", {
              channelName,
              payload,
            })
            channel.presence.update(payload, (err?: Error) => {
              if (err) console.error("presence.update error:", err)
              else console.debug("presence.update: success", { channelName })
              // resolve all pending promises
              pendingUpdateResolversRef.current.forEach((r) => r())
              pendingUpdateResolversRef.current = []
              lastUpdateDataRef.current = null
            })
          } finally {
            if (updateTimerRef.current) {
              window.clearTimeout(updateTimerRef.current)
            }
            updateTimerRef.current = null
          }
        }, UPDATE_DEBOUNCE_MS)
      })
    },
    [ensureChannel],
  )

  const leave = useCallback(async () => {
    const channel = ensureChannel()
    return new Promise<void>((resolve) => {
      console.debug("presence.leave: calling leave", { channelName })
      channel.presence.leave((err?: Error) => {
        if (err) console.error("presence.leave error:", err)
        else console.debug("presence.leave: success", { channelName })
        joinedRef.current = false
        setIsJoined(false)
        resolve()
      })
    })
  }, [ensureChannel])

  useEffect(() => {
    // connect Ably if needed
    try {
      console.debug(
        "useAblyPresence effect: ably connection state",
        ablyClient?.connection?.state,
      )
    } catch (e) {
      /* ignore */
    }
    if (ablyClient && ablyClient.connection.state === "initialized") {
      console.debug("useAblyPresence: calling ablyClient.connect()")
      ablyClient.connect()
    }

    // prepare channel and initial state
    const channel = ensureChannel()
    fetchInitial()
    subscribePresence()

    const onConnected = () => {
      console.debug("ably connected event for channel", channelName)
      // stagger fetch/re-enter slightly to avoid thundering herd
      const jitter = Math.floor(Math.random() * 500)
      const delay = 200 + jitter
      setTimeout(() => {
        // refresh members after reconnect
        fetchInitial()
        // re-enter if we were previously joined
        if (joinedRef.current) {
          // best-effort re-enter with prior data if available
          console.debug("re-entering presence after reconnect", { channelName })
          try {
            channel.presence.enter(initialData ?? undefined, (err?: Error) => {
              if (err) console.error("re-enter error:", err)
              else console.debug("re-enter success", { channelName })
            })
          } catch (e) {
            console.error("re-enter threw", e)
          }
        }
      }, delay)
    }

    ablyClient.connection.on("connected", onConnected)

    // also log state transitions for easier debugging
    const stateHandler = (state: string) => {
      console.debug("ably connection state change", { channelName, state })
    }
    ablyClient.connection.on("connecting", () => stateHandler("connecting"))
    ablyClient.connection.on("connected", () => stateHandler("connected"))
    ablyClient.connection.on("disconnected", () => stateHandler("disconnected"))
    ablyClient.connection.on("failed", () => stateHandler("failed"))
    ablyClient.connection.on("suspended", () => stateHandler("suspended"))

    return () => {
      // cleanup listeners
      try {
        ablyClient.connection.off("connected", onConnected)
      } catch (e) {
        /* ignore */
      }
      unsubscribePresence()
      // leave presence when component unmounts
      if (joinedRef.current) {
        try {
          channel.presence.leave()
        } catch (e) {
          /* ignore */
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelName])

  // auto-enter if requested (react to changes in autoEnter or initialData)
  useEffect(() => {
    if (autoEnter) {
      console.debug("useAblyPresence auto-enter triggered", { channelName })
      // don't await here — best-effort enter
      enter(initialData).catch((e) => console.error(e))
    }
  }, [channelName, autoEnter, initialData, enter])

  return {
    members,
    enter,
    update,
    leave,
    isJoined,
  }
}
