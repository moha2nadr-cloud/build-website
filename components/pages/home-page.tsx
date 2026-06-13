"use client"

import { motion } from "framer-motion"
import { Loader2, Newspaper, Settings } from "lucide-react"
import { useApp } from "@/components/app-provider"
import { useContent } from "@/hooks/use-content"
import { HeroSlider } from "@/components/home/hero-slider"
import { PostCard } from "@/components/home/post-card"

export function HomePage({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const { t, user } = useApp()
  const { content, isLoading } = useContent()

  const settings = content?.settings ?? {}
  const intervalSeconds = Number(settings.slider_interval || "5")

  return (
    <div className="flex flex-col gap-6 px-4 pb-32 pt-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center justify-between"
      >
        <h1 className="flex items-baseline gap-2 text-xl font-bold text-foreground">
          <span className="text-muted-foreground">{t("hello")}</span>
          <span>{user?.name ?? ""}</span>
        </h1>
        <button
          onClick={onOpenSettings}
          aria-label={t("settings")}
          className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground transition-colors hover:bg-accent"
        >
          <Settings className="size-5" />
        </button>
      </motion.header>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <HeroSlider
          slides={content?.slides ?? []}
          intervalSeconds={intervalSeconds}
        />
      )}

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Newspaper className="size-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">{t("updates")}</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : (content?.posts.length ?? 0) === 0 ? (
          <p className="rounded-3xl border border-dashed border-border bg-secondary py-10 text-center text-sm text-muted-foreground">
            {t("noPosts")}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {content?.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                postComments={
                  content.comments.filter((c) => c.postId === post.id) ?? []
                }
              />
            ))}
          </div>
        )}
      </section>

    </div>
  )
}
