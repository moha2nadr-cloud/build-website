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

  const handleChangeTab = useCallback((newTab: Tab) => {
    setTab(newTab)
  }, [])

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
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-background">
      <main>
        <section className={tab === "home" ? "" : "hidden"}><HomePage onOpenSettings={() => setTab("settings")} /></section>
        <section className={tab === "sites" ? "" : "hidden"}><CatalogPage kind="site" /></section>
        <section className={tab === "tools" ? "" : "hidden"}><CatalogPage kind="tool" /></section>
        <section className={tab === "ai" ? "" : "hidden"}><AiChat /></section>
        <section className={tab === "favorites" ? "" : "hidden"}><FavoritesPage /></section>
        <section className={tab === "settings" ? "" : "hidden"}><SettingsPage /></section>
      </main>
      <BottomNav active={tab} onChange={handleChangeTab} />
    </div>
  )
}
