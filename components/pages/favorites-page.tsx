"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Bookmark } from "lucide-react"
import { useApp } from "@/components/app-provider"
import { useContent } from "@/hooks/use-content"
import { PostCard } from "@/components/home/post-card"
import { SiteCard } from "@/components/catalog/site-card"
import { ToolCard } from "@/components/catalog/tool-card"
import type { TranslationKey } from "@/lib/i18n"

type FavTab = "post" | "site" | "tool"

const tabs: { id: FavTab; labelKey: TranslationKey }[] = [
  { id: "post", labelKey: "postsTab" },
  { id: "site", labelKey: "sitesTab" },
  { id: "tool", labelKey: "toolsTab" },
]

export function FavoritesPage() {
  const { t, favorites } = useApp()
  const { content, isLoading } = useContent()
  const [tab, setTab] = useState<FavTab>("post")

  const favPosts = (content?.posts ?? []).filter((p) =>
    favorites.post.includes(p.id),
  )
  const favSites = (content?.items ?? []).filter(
    (i) => i.kind === "site" && favorites.site.includes(i.id),
  )
  const favTools = (content?.items ?? []).filter(
    (i) => i.kind === "tool" && favorites.tool.includes(i.id),
  )

  const isEmpty =
    (tab === "post" && favPosts.length === 0) ||
    (tab === "site" && favSites.length === 0) ||
    (tab === "tool" && favTools.length === 0)

  return (
    <div className="flex flex-col gap-4 px-4 pb-24 pt-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2"
      >
        <Bookmark className="size-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">{t("favorites")}</h1>
      </motion.div>

      <div className="flex rounded-2xl border border-border bg-card p-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className="relative flex-1 rounded-xl py-2.5 text-sm font-semibold"
          >
            {tab === tb.id && (
              <motion.div
                layoutId="fav-tab"
                className="absolute inset-0 rounded-xl bg-primary"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span
              className={`relative transition-colors ${
                tab === tb.id ? "text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {t(tb.labelKey)}
            </span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-3xl bg-secondary" />
      ) : isEmpty ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl border border-dashed border-border bg-secondary py-12 text-center text-sm text-muted-foreground"
        >
          {t("noFavorites")}
        </motion.p>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4"
          >
            {tab === "post" &&
              favPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  postComments={
                    content?.comments.filter((c) => c.postId === post.id) ?? []
                  }
                />
              ))}
            {tab === "site" &&
              favSites.map((item, i) => (
                <SiteCard key={item.id} item={item} index={i} />
              ))}
            {tab === "tool" &&
              favTools.map((item, i) => (
                <ToolCard key={item.id} item={item} index={i} />
              ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}
