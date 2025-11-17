import { ChatClient } from "@ably/chat"
import * as Ably from "ably"

interface GlobalWithAbly {
  ably?: Ably.Realtime
  chatClient?: ChatClient
}

const globalWithAbly = globalThis as GlobalWithAbly

let cachedAbly = globalWithAbly.ably
let cachedChatClient = globalWithAbly.chatClient

cachedAbly ||= globalWithAbly.ably = new Ably.Realtime({
  authUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/AblyToken`,
  autoConnect: false,
})

cachedChatClient ||= globalWithAbly.chatClient = new ChatClient(cachedAbly)

const ablyClient = cachedAbly
const chatClient = cachedChatClient

export { ablyClient, chatClient }
