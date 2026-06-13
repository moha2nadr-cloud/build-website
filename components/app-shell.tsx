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
    window.scrollTo(0, 0)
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
      <main className="relative">
        <section className={`transition-all duration-200 ease-out ${tab === "home" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><HomePage onOpenSettings={() => setTab("settings")} /></section>
        <section className={`transition-all duration-200 ease-out ${tab === "sites" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><CatalogPage kind="site" /></section>
        <section className={`transition-all duration-200 ease-out ${tab === "tools" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><CatalogPage kind="tool" /></section>
        <section className={`transition-all duration-200 ease-out ${tab === "ai" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><AiChat /></section>
        <section className={`transition-all duration-200 ease-out ${tab === "favorites" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><FavoritesPage /></section>
        <section className={`transition-all duration-200 ease-out ${tab === "settings" ? "relative opacity-100 translate-y-0" : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"}`}><SettingsPage /></section>
      </main>
      <BottomNav active={tab} onChange={handleChangeTab} />
    </div>
  )
}
