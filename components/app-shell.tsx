"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { BottomNav, type Tab } from "@/components/bottom-nav"
import { HomePage } from "@/components/pages/home-page"
import { CatalogPage } from "@/components/pages/catalog-page"
import { FavoritesPage } from "@/components/pages/favorites-page"
import { SettingsPage } from "@/components/pages/settings-page"
import { AiChat } from "@/components/pages/ai-chat"

export function AppShell() {
  const [tab, setTab] = useState<Tab>("home")
  const scrollPos = useRef<Record<Tab, number>>({ home: 0, sites: 0, tools: 0, ai: 0, favorites: 0, settings: 0 })

  const handleChangeTab = useCallback((newTab: Tab) => {
    scrollPos.current[tab] = window.scrollY
    setTab(newTab)
  }, [tab])

  // Restore scroll when tab changes
  useEffect(() => {
    window.scrollTo(0, scrollPos.current[tab])
  }, [tab])

  // Back button: stay in SPA, go to home
  useEffect(() => {
    const onPop = () => {
      setTab("home")
      window.history.pushState(null, "")
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  // Push extra history entry when entering settings (so back can pop it)
  const prevTabRef = useRef(tab)
  useEffect(() => {
    if (prevTabRef.current !== "settings" && tab === "settings") {
      window.history.pushState(null, "")
    }
    prevTabRef.current = tab
  }, [tab])

  return (
    <div className="mx-auto w-full max-w-lg bg-background">
      <main>
        <section style={{ display: tab === "home" ? "" : "none" }}><HomePage onOpenSettings={() => setTab("settings")} /></section>
        <section style={{ display: tab === "sites" ? "" : "none" }}><CatalogPage kind="site" /></section>
        <section style={{ display: tab === "tools" ? "" : "none" }}><CatalogPage kind="tool" /></section>
        <section style={{ display: tab === "ai" ? "" : "none" }}><AiChat /></section>
        <section style={{ display: tab === "favorites" ? "" : "none" }}><FavoritesPage /></section>
        <section style={{ display: tab === "settings" ? "" : "none" }}><SettingsPage /></section>
      </main>
      <BottomNav active={tab} onChange={handleChangeTab} />
    </div>
  )
}
