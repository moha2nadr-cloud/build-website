"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Search, SlidersHorizontal, Check } from "lucide-react"
import { useApp } from "@/components/app-provider"
import { useContent } from "@/hooks/use-content"
import { SiteCard } from "@/components/catalog/site-card"
import { ToolCard } from "@/components/catalog/tool-card"
import { Modal } from "@/components/modal"
import type { TranslationKey } from "@/lib/i18n"

type SortOption = "default" | "alpha" | "alphaDesc" | "newest" | "oldest"

const sortOptions: { id: SortOption; labelKey: TranslationKey }[] = [
  { id: "default", labelKey: "sortDefault" },
  { id: "alpha", labelKey: "sortAlpha" },
  { id: "alphaDesc", labelKey: "sortAlphaDesc" },
  { id: "newest", labelKey: "sortNewest" },
  { id: "oldest", labelKey: "sortOldest" },
]

export function CatalogPage({ kind }: { kind: "site" | "tool" }) {
  const { t, lang } = useApp()
  const { content, isLoading } = useContent()
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortOption>("default")
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)

  const kindCategories = useMemo(
    () => (content?.categories ?? []).filter((c) => c.kind === kind),
    [content?.categories, kind],
  )

  const filtered = useMemo(() => {
    let list = (content?.items ?? []).filter((i) => i.kind === kind)
    if (categoryId !== null) {
      list = list.filter((i) => i.categoryId === categoryId)
    }
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q),
      )
    }
    switch (sort) {
      case "alpha":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name))
        break
      case "alphaDesc":
        list = [...list].sort((a, b) => b.name.localeCompare(a.name))
        break
      case "newest":
        list = [...list].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        break
      case "oldest":
        list = [...list].sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        )
        break
      default:
        list = [...list].sort((a, b) => a.cardNumber - b.cardNumber)
    }
    return list
  }, [content?.items, kind, categoryId, query, sort])

  return (
    <div className="flex flex-col gap-4 px-4 pb-32 pt-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 size-4 text-muted-foreground rtl:right-3.5 ltr:left-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            className="w-full rounded-2xl border border-input bg-card py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4"
          />
        </div>
        <button
          onClick={() => setFilterOpen(true)}
          aria-label={t("filter")}
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
            sort !== "default"
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground"
          }`}
        >
          <SlidersHorizontal className="size-4" />
        </button>
      </motion.div>

      {kindCategories.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
        >
          <button
            onClick={() => setCategoryId(null)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              categoryId === null
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {t("all")}
          </button>
          {kindCategories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                categoryId === c.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground"
              }`}
            >
              {lang === "en" && c.nameEn ? c.nameEn : c.name}
            </button>
          ))}
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border bg-secondary py-12 text-center text-sm text-muted-foreground">
          {kind === "site" ? t("noSites") : t("noTools")}
        </p>
      ) : (
        <AnimatePresence mode="popLayout">
          <div
            className={
              kind === "site"
                ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
                : "flex flex-col gap-4"
            }
          >
            {filtered.map((item, i) =>
              kind === "site" ? (
                <SiteCard key={item.id} item={item} index={i} />
              ) : (
                <ToolCard key={item.id} item={item} index={i} />
              ),
            )}
          </div>
        </AnimatePresence>
      )}

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title={t("filter")}
      >
        <div className="flex flex-col gap-2">
          {sortOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setSort(opt.id)
                setFilterOpen(false)
              }}
              className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-semibold transition-colors ${
                sort === opt.id
                  ? "bg-primary/10 text-primary"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {t(opt.labelKey)}
              {sort === opt.id && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
