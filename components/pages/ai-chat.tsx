"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Bot, Send, User, Square } from "lucide-react"
import { useApp } from "@/components/app-provider"

const IDLE_TIMEOUT = 10 * 60 * 1000 // 10 minutes

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

const initialMessages: ChatMessage[] = [
  {
    role: "assistant",
    content: "مرحباً! أنا **سند**، المساعد الذكي لهذه المنصة. كيف يمكنني مساعدتك اليوم؟",
  },
]

export function AiChat() {
  const { t } = useApp()
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const lastActivity = useRef(Date.now())

  // Reset chat after 10 min of inactivity
  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() - lastActivity.current >= IDLE_TIMEOUT) {
        setMessages(initialMessages)
      }
    }, 30_000)
    return () => clearInterval(id)
  }, [])

  const touch = () => { lastActivity.current = Date.now() }

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return
    touch()
    setInput("")
    setLoading(true)

    const newMsg: ChatMessage = { role: "user", content: text }
    const updated = [...messages, newMsg]
    setMessages(updated)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        const errMsg = data?.error || `HTTP ${res.status}`
        throw new Error(errMsg)
      }

      const reply = data.choices?.[0]?.message?.content || "عذراً، لم أتمكن من الحصول على رد."
      setMessages((prev) => [...prev, { role: "assistant", content: reply }])
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : "خطأ غير معروف"
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `❌ ${errMsg}`,
        },
      ])
    } finally {
      touch()
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  return (
    <div className="flex h-[calc(100dvh-7rem)] flex-col gap-4 px-4 pt-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center gap-3"
      >
        <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10">
          <Bot className="size-5 text-primary" />
        </span>
        <div>
          <h1 className="text-lg font-bold text-foreground">المساعد الذكي</h1>
          <p className="text-xs text-muted-foreground">اسألني عن أي شيء</p>
        </div>
      </motion.header>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pb-2 [scrollbar-width:thin]">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${
                msg.role === "user"
                  ? "bg-primary/10 text-primary"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {msg.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {msg.content}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Bot className="size-4" />
            </span>
            <div className="rounded-2xl bg-secondary px-4 py-2.5 text-sm text-secondary-foreground">
              <div className="flex gap-1">
                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:0.1s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:0.2s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-sm">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            touch()
            setInput(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              sendMessage()
            }
          }}
          placeholder="اكتب سؤالك..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          onClick={loading ? () => {} : sendMessage}
          disabled={!input.trim() && !loading}
          className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform active:scale-95 disabled:opacity-50"
        >
          {loading ? <Square className="size-4 fill-current" /> : <Send className="size-4" />}
        </button>
      </div>
    </div>
  )
}
