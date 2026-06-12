"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { BottomNav, type Tab } from "@/components/bottom-nav"
import { HomePage } from "@/components/pages/home-page"
import { CatalogPage } from "@/components/pages/catalog-page"
import { FavoritesPage } from "@/components/pages/favorites-page"
import { SettingsPage } from "@/components/pages/settings-page"

export function AppShell() {
  const [tab, setTab] = useState<Tab>("home")

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-background">
      <AnimatePresence mode="wait">
        <motion.main
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          {tab === "home" && <HomePage />}
          {tab === "sites" && <CatalogPage kind="site" />}
          {tab === "tools" && <CatalogPage kind="tool" />}
          {tab === "favorites" && <FavoritesPage />}
          {tab === "settings" && <SettingsPage />}
        </motion.main>
      </AnimatePresence>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
