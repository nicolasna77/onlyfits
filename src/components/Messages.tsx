"use client"
import { authClient } from "@/lib/auth-client"
import { updateChatRoom } from "@/services/ChatRoom"
import type { ChatMessageEvent, Message } from "@ably/chat"
import { OrderBy } from "@ably/chat"
import { useMessages } from "@ably/chat/react"
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FunctionComponent,
} from "react"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { useTranslations, useFormatter } from "next-intl"

type MessagesProps = {
  chatId: string
}

const Messages: FunctionComponent<MessagesProps> = ({ chatId }) => {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [isPending, startTransition] = useTransition()
  const { data: session } = authClient.useSession()
  const t = useTranslations("chat")
  const format = useFormatter()

  const { sendMessage: sendMessageAbly, history } = useMessages({
    listener: (event: ChatMessageEvent) => {
      console.log("received message", event.message)
      setMessages((prev) => [...prev, event.message])
    },
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    history({ limit: 50, orderBy: OrderBy.OldestFirst }).then((result) => {
      setMessages(result.items)
      // Scroll vers le bas après le chargement des messages
      setTimeout(scrollToBottom, 100)
    })
  }, [history])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  console.log(messages)

  // Fonction pour formater la date
  const formatDate = (date: Date) => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return t("today")
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t("yesterday")
    } else {
      return format.dateTime(date, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    }
  }

  // Fonction pour grouper les messages par date
  const groupMessagesByDate = (messages: Message[]) => {
    const grouped: { date: string; messages: Message[] }[] = []

    messages.forEach((message) => {
      const messageDate = new Date(message.timestamp).toDateString()
      const existingGroup = grouped.find(
        (group) =>
          new Date(group.messages[0].timestamp).toDateString() === messageDate,
      )

      if (existingGroup) {
        existingGroup.messages.push(message)
      } else {
        grouped.push({
          date: formatDate(new Date(message.timestamp)),
          messages: [message],
        })
      }
    })

    return grouped
  }

  const handleSend = async () => {
    if (!message.trim()) return

    try {
      await sendMessageAbly({ text: message })

      startTransition(async () => {
        const result = await updateChatRoom(chatId)

        if (
          typeof result === "object" &&
          result !== null &&
          "error" in result
        ) {
          console.error("❌ Error in server action:", result.error)
        } else {
          console.log("✅ Server action completed successfully:", result)
        }
      })
      setMessage("")
    } catch (error) {
      console.error("error sending message", error)
    }
  }

  return (
    <div className="flex flex-col h-full w-full mx-auto font-sans">
      {/* Messages container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/50 rounded-t-lg border-x border-t border-border">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            {t("noMessages")}
          </div>
        ) : (
          groupMessagesByDate(messages).map((group, groupIndex) => (
            <div key={groupIndex}>
              {/* Séparateur de date */}
              <div className="flex items-center justify-center my-4">
                <div className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-full border">
                  {group.date}
                </div>
              </div>

              {/* Messages du groupe */}
              {group.messages.map((msg, index) => {
                const isMine = msg.clientId === session?.user?.id
                console.log("msg", msg.clientId)
                console.log("session", session?.user?.id)
                return (
                  <div
                    key={index}
                    className={`flex gap-2 mb-3 ${isMine ? "justify-end" : "justify-start"}`}
                  >
                    {!isMine && (
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                          ?
                        </AvatarFallback>
                        <AvatarImage></AvatarImage>
                      </Avatar>
                    )}
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow-sm ${
                        isMine
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      <div className="break-words">{msg.text}</div>
                      <div className="text-xs opacity-75 text-right mb-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input container */}
      <div className="flex items-center gap-3 p-4 bg-card border border-border rounded-b-lg">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("messagePlaceholder")}
          className="flex-1 px-4 py-3 text-sm bg-input border-0 rounded-lg focus:ring-2 focus:ring-ring transition-colors placeholder:text-muted-foreground"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
        />
        <button
          onClick={handleSend}
          disabled={!message.trim() || isPending}
          className="px-6 py-3 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-primary-foreground rounded-lg font-medium text-sm transition-colors disabled:cursor-not-allowed"
        >
          {isPending ? "..." : t("send")}
        </button>
      </div>
    </div>
  )
}

export default Messages
