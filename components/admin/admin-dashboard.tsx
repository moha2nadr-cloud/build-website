"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Images,
  Newspaper,
  Globe,
  Wrench,
  Settings as SettingsIcon,
  LogOut,
  ArrowRight,
} from "lucide-react"
import { adminLogout } from "@/app/actions/admin"
import { SlidesAdmin } from "@/components/admin/slides-admin"
import { PostsAdmin } from "@/components/admin/posts-admin"
import { ItemsAdmin } from "@/components/admin/items-admin"
import { SettingsAdmin } from "@/components/admin/settings-admin"

type Tab = "slides" | "posts" | "sites" | "tools" | "settings"

const TABS: { id: Tab; label: string; icon: typeof Images }[] = [
  { id: "slides", label: "السلايدر", icon: Images },
  { id: "posts", label: "المنشورات", icon: Newspaper },
  { id: "sites", label: "المواقع", icon: Globe },
  { id: "tools", label: "الأدوات", icon: Wrench },
  { id: "settings", label: "الإعدادات", icon: SettingsIcon },
]

export function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>("slides")

  const handleLogout = async () => {
    await adminLogout()
    router.refresh()
  }

  return (
    <main dir="rtl" className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3.5">
          <button
            onClick={() => router.push("/")}
            aria-label="العودة للتطبيق"
            className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
          >
            <ArrowRight className="size-4" />
          </button>
          <h1 className="flex-1 text-base font-bold text-card-foreground">
            لوحة التحكم
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
          >
            <LogOut className="size-3.5" />
            خروج
          </button>
        </div>

        <div className="mx-auto max-w-2xl overflow-x-auto px-4 pb-3">
          <div className="flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                <t.icon className="size-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-6">
        {tab === "slides" && <SlidesAdmin />}
        {tab === "posts" && <PostsAdmin />}
        {tab === "sites" && <ItemsAdmin kind="site" />}
        {tab === "tools" && <ItemsAdmin kind="tool" />}
        {tab === "settings" && <SettingsAdmin />}
      </div>
    </main>
  )
}
