"use client"

import { useCallback, useRef, useState } from "react"
import { BottomNav, type Tab } from "@/components/bottom-nav"
import { HomePage } from "@/components/pages/home-page"
import { CatalogPage } from "@/components/pages/catalog-page"
import { FavoritesPage } from "@/components/pages/favorites-page"
import { SettingsPage } from "@/components/pages/settings-page"
import { AiChat } from "@/components/pages/ai-chat"

const defaultScroll: Record<Tab, number> = { home: 0, sites: 0, tools: 0, ai: 0, favorites: 0, settings: 0 }

export function AppShell() {
  const [tab, setTab] = useState<Tab>("home")
  const scrollPos = useRef<Record<Tab, number>>({ ...defaultScroll })

  const handleChangeTab = useCallback((newTab: Tab) => {
    scrollPos.current[tab] = window.scrollY
    setTab(newTab)
  }, [tab])

  // Restore scroll when tab changes
  const prevTab = useRef(tab)
  if (prevTab.current !== tab) {
    prevTab.current = tab
    requestAnimationFrame(() => {
      window.scrollTo(0, scrollPos.current[tab])
    })
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-background">
      <main>
        {tab === "home" && <HomePage onOpenSettings={() => setTab("settings")} />}
        {tab === "sites" && <CatalogPage kind="site" />}
        {tab === "tools" && <CatalogPage kind="tool" />}
        {tab === "ai" && <AiChat />}
        {tab === "favorites" && <FavoritesPage />}
        {tab === "settings" && <SettingsPage />}
      </main>
      <BottomNav active={tab} onChange={handleChangeTab} />
    </div>
  )
}
