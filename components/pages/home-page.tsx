"use client"

import { motion } from "framer-motion"
import { Mail, Phone, Globe, Newspaper } from "lucide-react"
import { useApp } from "@/components/app-provider"
import { useContent } from "@/hooks/use-content"
import { HeroSlider } from "@/components/home/hero-slider"
import { PostCard } from "@/components/home/post-card"

export function HomePage() {
  const { t, user } = useApp()
  const { content, isLoading } = useContent()

  const settings = content?.settings ?? {}
  const intervalSeconds = Number(settings.slider_interval || "5")

  return (
    <div className="flex flex-col gap-6 px-4 pb-32 pt-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">{t("hello")}</span>
          <h1 className="text-xl font-bold text-foreground">
            {user?.name ?? ""}
          </h1>
        </div>
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
          {user?.name?.charAt(0) ?? ""}
        </div>
      </motion.header>

      {isLoading ? (
        <div className="h-44 animate-pulse rounded-3xl bg-secondary" />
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
          <div className="flex flex-col gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-3xl bg-secondary" />
            ))}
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

      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="rounded-3xl border border-border bg-card p-6"
      >
        <h2 className="mb-4 text-lg font-bold text-card-foreground">
          Nova Studio
        </h2>
        <div className="flex flex-col gap-3">
          {settings.footer_email && (
            <a
              href={`mailto:${settings.footer_email}`}
              className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
                <Mail className="size-4 text-primary" />
              </span>
              <span dir="ltr">{settings.footer_email}</span>
            </a>
          )}
          {settings.footer_whatsapp && (
            <a
              href={`https://wa.me/${settings.footer_whatsapp.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
                <Phone className="size-4 text-primary" />
              </span>
              <span dir="ltr">{settings.footer_whatsapp}</span>
            </a>
          )}
          {settings.footer_website && (
            <a
              href={settings.footer_website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
                <Globe className="size-4 text-primary" />
              </span>
              <span dir="ltr" className="truncate">
                {settings.footer_website}
              </span>
            </a>
          )}
        </div>
      </motion.footer>
    </div>
  )
}
