"use client"

import { motion } from "framer-motion"
import { Home, Globe, Wrench, Bookmark, Settings } from "lucide-react"
import { useApp } from "@/components/app-provider"
import type { TranslationKey } from "@/lib/i18n"

export type Tab = "home" | "sites" | "tools" | "favorites" | "settings"

const tabs: { id: Tab; labelKey: TranslationKey; icon: typeof Home }[] = [
  { id: "home", labelKey: "home", icon: Home },
  { id: "sites", labelKey: "sites", icon: Globe },
  { id: "tools", labelKey: "tools", icon: Wrench },
  { id: "favorites", labelKey: "favorites", icon: Bookmark },
  { id: "settings", labelKey: "settings", icon: Settings },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: Tab
  onChange: (tab: Tab) => void
}) {
  const { t } = useApp()

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
    >
      <div className="flex items-center justify-between rounded-3xl border border-border bg-card/95 px-2 py-2 shadow-lg shadow-foreground/5 backdrop-blur-md">
        {tabs.map((tab) => {
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="relative flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-2xl bg-primary/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <tab.icon
                className={`relative size-5 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`relative text-[10px] font-semibold transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {t(tab.labelKey)}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
