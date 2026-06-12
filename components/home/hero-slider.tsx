"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ImageOff } from "lucide-react"
import { useApp } from "@/components/app-provider"
import type { Slide } from "@/lib/db/schema"

function parseBBCode(text: string): string {
  return text
    .replace(/\[img\](.*?)\[\/img\]/gi, '<img src="$1" alt="" referrerPolicy="no-referrer" class="max-h-96 w-full rounded-xl object-cover my-1" />')
    .replace(/\[url=(.*?)\](.*?)\[\/url\]/gi, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary underline">$2</a>')
    .replace(/\n/g, "<br />")
}

export function HeroSlider({
  slides,
  intervalSeconds,
}: {
  slides: Slide[]
  intervalSeconds: number
}) {
  const { t } = useApp()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length <= 1) return
    const ms = Math.max(2, intervalSeconds) * 1000
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, ms)
    return () => clearInterval(timer)
  }, [slides.length, intervalSeconds])

  if (slides.length === 0) {
    return (
      <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border bg-secondary text-muted-foreground">
        <ImageOff className="size-6" />
        <p className="text-sm font-medium">{t("noSlider")}</p>
      </div>
    )
  }

  const current = slides[Math.min(index, slides.length - 1)]

  return (
    <div className="relative h-44 overflow-hidden rounded-3xl border border-border bg-secondary">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.imageUrl || "/placeholder.svg"}
            alt={current.title || "Slide"}
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
          {current.title && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
              <p className="text-sm font-bold text-white" dangerouslySetInnerHTML={{ __html: parseBBCode(current.title) }} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
