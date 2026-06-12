"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ExternalLink, Copy, Check, Bookmark } from "lucide-react"
import { useApp } from "@/components/app-provider"
import type { Item } from "@/lib/db/schema"
import type { TranslationKey } from "@/lib/i18n"

const pricingStyles: Record<string, string> = {
  free: "bg-[#788C5D]/15 text-[#788C5D]",
  freemium: "bg-[#6A9BCC]/15 text-[#6A9BCC]",
  paid: "bg-primary/15 text-primary",
}

export function SiteCard({ item, index }: { item: Item; index: number }) {
  const { t, isFavorite, toggleFavorite } = useApp()
  const [copied, setCopied] = useState(false)
  const saved = isFavorite("site", item.id)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard unavailable
    }
  }

  const pricingKey = (item.pricing || "free") as TranslationKey

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className="flex flex-col rounded-3xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-balance text-xl font-bold leading-tight text-card-foreground">
          {item.name}
        </h3>
        <span className="shrink-0 text-4xl font-bold leading-none text-primary/30">
          {item.cardNumber}
        </span>
      </div>

      <div className="mt-4 flex justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.iconUrl || "/placeholder.svg?height=64&width=64"}
          alt=""
          className="size-16 rounded-2xl border border-border bg-secondary object-contain p-1.5"
        />
      </div>

      <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
        {item.description}
      </p>

      <div className="mt-3 flex justify-center">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${pricingStyles[item.pricing || "free"]}`}
        >
          {t(pricingKey)}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-transform active:scale-[0.97]"
        >
          <ExternalLink className="size-4" />
          {t("open")}
        </a>
        <button
          onClick={handleCopy}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-secondary py-2.5 text-sm font-semibold text-secondary-foreground transition-transform active:scale-[0.97]"
        >
          {copied ? (
            <Check className="size-4 text-[#788C5D]" />
          ) : (
            <Copy className="size-4" />
          )}
          {copied ? t("copied") : t("copy")}
        </button>
        <button
          onClick={() => toggleFavorite("site", item.id)}
          aria-label={t("save")}
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-all active:scale-95 ${
            saved
              ? "bg-primary/15 text-primary"
              : "bg-secondary text-muted-foreground"
          }`}
        >
          <Bookmark className={`size-4 ${saved ? "fill-primary" : ""}`} />
        </button>
      </div>
    </motion.article>
  )
}
