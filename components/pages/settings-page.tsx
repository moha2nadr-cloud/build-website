"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Palette,
  Languages,
  LifeBuoy,
  BookOpen,
  Tag,
  LogOut,
  ChevronLeft,
  Sun,
  Moon,
  Check,
  Mail,
  Phone,
  MessageSquarePlus,
} from "lucide-react"
import { useApp } from "@/components/app-provider"
import { useContent } from "@/hooks/use-content"
import { Modal } from "@/components/modal"

export function SettingsPage() {
  const { t, theme, setTheme, lang, setLang, logout } = useApp()
  const { content } = useContent()
  const settings = content?.settings ?? {}

  const [themeOpen, setThemeOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [supportOpen, setSupportOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const rows = [
    {
      icon: Palette,
      label: t("theme"),
      value: theme === "dark" ? t("themeDark") : t("themeLight"),
      onClick: () => setThemeOpen(true),
    },
    {
      icon: Languages,
      label: t("language"),
      value: lang === "ar" ? t("arabic") : t("english"),
      onClick: () => setLangOpen(true),
    },
    {
      icon: LifeBuoy,
      label: t("support"),
      value: "",
      onClick: () => setSupportOpen(true),
    },
    {
      icon: BookOpen,
      label: t("guide"),
      value: "",
      onClick: () => setGuideOpen(true),
    },
    {
      icon: MessageSquarePlus,
      label: t("suggestions"),
      value: "",
      onClick: () => window.open("mailto:support.nova.sy@gmail.com"),
    },
    {
      icon: Tag,
      label: t("version"),
      value: settings.app_version || "1.0.0",
      onClick: undefined,
    },
  ]

  return (
    <div className="flex flex-col gap-4 px-4 pb-16 pt-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl font-bold text-foreground"
      >
        {t("settings")}
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl border border-border bg-card"
      >
        {rows.map((row, i) => (
          <button
            key={row.label}
            onClick={row.onClick}
            disabled={!row.onClick}
            className={`flex w-full items-center gap-3 px-5 py-4 text-start transition-colors ${
              row.onClick ? "hover:bg-secondary" : "cursor-default"
            } ${i > 0 ? "border-t border-border" : ""}`}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
              <row.icon className="size-4 text-primary" />
            </span>
            <span className="flex-1 text-sm font-semibold text-card-foreground">
              {row.label}
            </span>
            {row.value && (
              <span className="max-w-32 truncate text-xs text-muted-foreground" dir="auto">
                {row.value}
              </span>
            )}
            {row.onClick && (
              <ChevronLeft className="size-4 text-muted-foreground ltr:rotate-180" />
            )}
          </button>
        ))}
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.25 }}
        onClick={() => setLogoutOpen(true)}
        className="flex items-center gap-3 rounded-3xl border border-destructive/30 bg-card px-5 py-4 transition-colors hover:bg-destructive/5"
      >
        <span className="flex size-9 items-center justify-center rounded-xl bg-destructive/10">
          <LogOut className="size-4 text-destructive" />
        </span>
        <span className="text-sm font-semibold text-destructive">
          {t("logout")}
        </span>
      </motion.button>

      <motion.a
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.25 }}
        href="https://studionova-team.vercel.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex flex-col items-center gap-0.5 text-base text-muted-foreground transition-colors hover:text-primary"
      >
        <span>{t("developedBy")}</span>
        <span className="font-semibold text-primary">Nova Studio</span>
      </motion.a>

      {/* Theme modal */}
      <Modal
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        title={t("chooseTheme")}
      >
        <div className="flex flex-col gap-2">
          {(
            [
              { id: "light", icon: Sun, label: t("themeLight") },
              { id: "dark", icon: Moon, label: t("themeDark") },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setTheme(opt.id)
                setThemeOpen(false)
              }}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-colors ${
                theme === opt.id
                  ? "bg-primary/10 text-primary"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              <opt.icon className="size-4" />
              <span className="flex-1 text-start">{opt.label}</span>
              {theme === opt.id && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </Modal>

      {/* Language modal */}
      <Modal
        open={langOpen}
        onClose={() => setLangOpen(false)}
        title={t("chooseLanguage")}
      >
        <div className="flex flex-col gap-2">
          {(
            [
              { id: "ar", label: "العربية" },
              { id: "en", label: "English" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setLang(opt.id)
                setLangOpen(false)
              }}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-colors ${
                lang === opt.id
                  ? "bg-primary/10 text-primary"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              <span className="flex-1 text-start">{opt.label}</span>
              {lang === opt.id && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </Modal>

      {/* Guide modal */}
      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title={t("guide")}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {settings.guide_text || "—"}
        </p>
      </Modal>

      {/* Support modal */}
      <Modal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title={t("support")}
      >
        <div className="flex flex-col gap-3">
          {settings.support_email && (
            <a
              href={`mailto:${settings.support_email}`}
              className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Mail className="size-4 text-primary" />
              </span>
              <span dir="ltr">{settings.support_email}</span>
            </a>
          )}
          {settings.support_whatsapp && (
            <a
              href={`https://wa.me/${settings.support_whatsapp.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Phone className="size-4 text-primary" />
              </span>
              <span dir="ltr">{settings.support_whatsapp}</span>
            </a>
          )}
          {!settings.support_email && !settings.support_whatsapp && (
            <p className="text-sm text-muted-foreground">—</p>
          )}
        </div>
      </Modal>

      {/* Logout modal */}
      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t("logout")}
      >
        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
          {t("logoutWarning")}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setLogoutOpen(false)
              logout()
            }}
            className="flex-1 rounded-2xl bg-destructive py-3 text-sm font-semibold text-white transition-transform active:scale-[0.97]"
          >
            {t("confirm")}
          </button>
          <button
            onClick={() => setLogoutOpen(false)}
            className="flex-1 rounded-2xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground transition-transform active:scale-[0.97]"
          >
            {t("cancel")}
          </button>
        </div>
      </Modal>
    </div>
  )
}
