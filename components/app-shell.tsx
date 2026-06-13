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
      <style>{`@keyframes pageIn{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}}`}</style>
      <main>
        <section style={{ animation: tab === "home" ? "pageIn 0.2s ease-out" : "none", display: tab === "home" ? "" : "none" }}><HomePage onOpenSettings={() => setTab("settings")} /></section>
        <section style={{ animation: tab === "sites" ? "pageIn 0.2s ease-out" : "none", display: tab === "sites" ? "" : "none" }}><CatalogPage kind="site" /></section>
        <section style={{ animation: tab === "tools" ? "pageIn 0.2s ease-out" : "none", display: tab === "tools" ? "" : "none" }}><CatalogPage kind="tool" /></section>
        <section style={{ animation: tab === "ai" ? "pageIn 0.2s ease-out" : "none", display: tab === "ai" ? "" : "none" }}><AiChat /></section>
        <section style={{ animation: tab === "favorites" ? "pageIn 0.2s ease-out" : "none", display: tab === "favorites" ? "" : "none" }}><FavoritesPage /></section>
        <section style={{ animation: tab === "settings" ? "pageIn 0.2s ease-out" : "none", display: tab === "settings" ? "" : "none" }}><SettingsPage /></section>
      </main>
      {tab !== "settings" && <BottomNav active={tab} onChange={handleChangeTab} />}
    </div>
  )
}
