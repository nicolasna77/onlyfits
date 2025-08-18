"use client"
import { usePresence, usePresenceListener } from "@ably/chat/react"
import type { FunctionComponent } from "react"

type PresenceStatusProps = { userId: string }

const PresenceStatus: FunctionComponent<PresenceStatusProps> = ({ userId }) => {
  usePresence()
  const { presenceData } = usePresenceListener()
  console.log(userId)
  const isOnline = presenceData?.some(
    (presence) => presence.clientId === userId.toString(),
  )

  return (
    <span
      title={isOnline ? "Online" : "Offline"}
      style={{
        display: "inline-block",
        width: 12,
        height: 12,
        borderRadius: "50%",
        backgroundColor: isOnline ? "#22c55e" : "#a3a3a3", // green or gray
        marginRight: 6,
        verticalAlign: "middle",
      }}
    />
  )
}

export default PresenceStatus
