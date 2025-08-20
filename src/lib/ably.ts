import { ChatClient } from "@ably/chat"
import * as Ably from "ably"

declare global {
  // eslint-disable-next-line no-var
  var ably: Ably.Realtime | null
  // eslint-disable-next-line no-var
  var chatClient: ChatClient | null
}

let cachedAbly = global.ably
let cachedChatClient = global.chatClient

cachedAbly ||= global.ably = new Ably.Realtime({
  authUrl: `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/AblyToken`,
})

cachedChatClient ||= global.chatClient = new ChatClient(cachedAbly)

const ablyClient = cachedAbly
const chatClient = cachedChatClient

export { ablyClient, chatClient }
