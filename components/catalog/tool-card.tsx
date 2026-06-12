"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ExternalLink, Copy, Check, Bookmark } from "lucide-react"
import { useApp } from "@/components/app-provider"
import type { Item } from "@/lib/db/schema"

export function ToolCard({ item, index }: { item: Item; index: number }) {
  const { t, isFavorite, toggleFavorite } = useApp()
  const [copied, setCopied] = useState(false)
  const saved = isFavorite("tool", item.id)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className="flex flex-col rounded-3xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center gap-2">
          <span className="text-4xl font-bold leading-none text-primary/30">
            {item.cardNumber}
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.iconUrl || "/placeholder.svg?height=56&width=56"}
            alt=""
            className="size-14 rounded-2xl border border-border bg-secondary object-contain p-1.5"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-balance text-xl font-bold leading-tight text-card-foreground">
            {item.name}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-stretch gap-2">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-transform active:scale-[0.97]"
        >
          <ExternalLink className="size-4" />
          {t("open")}
        </a>
        <button
          onClick={handleCopy}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground transition-transform active:scale-[0.97]"
        >
          {copied ? (
            <Check className="size-4 text-[#788C5D]" />
          ) : (
            <Copy className="size-4" />
          )}
          {copied ? t("copied") : t("copy")}
        </button>
        <button
          onClick={() => toggleFavorite("tool", item.id)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-semibold transition-all active:scale-[0.97] ${
            saved
              ? "bg-primary/15 text-primary"
              : "bg-secondary text-muted-foreground"
          }`}
        >
          <Bookmark className={`size-4 ${saved ? "fill-primary" : ""}`} />
          {saved ? t("saved") : t("save")}
        </button>
      </div>
    </motion.article>
  )
}
