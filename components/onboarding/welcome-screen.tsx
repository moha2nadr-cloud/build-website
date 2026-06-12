"use client"

import { motion } from "framer-motion"
import { ArrowLeft, Sparkles, Wrench, GraduationCap } from "lucide-react"
import { useApp } from "@/components/app-provider"

export function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const { t } = useApp()

  const stats = [
    { icon: Sparkles, value: "+500", label: t("statAi") },
    { icon: Wrench, value: "+500", label: t("statTools") },
    { icon: GraduationCap, value: "+30", label: t("statMajors") },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-12"
    >
      <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.05, type: "spring", stiffness: 300 }}
          className="flex size-24 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-lg shadow-primary/25"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="سند" className="size-full object-contain p-2" />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.25 }}
          className="flex flex-col gap-3"
        >
          <h1 className="text-balance text-3xl font-bold text-foreground">
            {t("welcomeTitle")}
          </h1>
          <p className="text-pretty text-base font-medium text-primary">
            {t("welcomeSubtitle")}
          </p>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            {t("welcomeDesc")}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.18, duration: 0.25 }}
          className="grid w-full grid-cols-3 gap-3"
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card p-4"
            >
              <s.icon className="size-5 text-primary" />
              <span className="text-lg font-bold text-foreground">
                {s.value}
              </span>
              <span className="text-pretty text-xs leading-snug text-muted-foreground">
                {s.label}
              </span>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.25 }}
          className="w-full rounded-3xl border border-border bg-card p-3 shadow-sm"
        >
          <button
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform active:scale-[0.98]"
          >
            {t("letsStart")}
            <ArrowLeft className="size-5 rtl:rotate-0 ltr:rotate-180" />
          </button>
        </motion.div>
      </div>

      <motion.a
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.25 }}
        href="https://studionova-team.vercel.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 flex flex-col items-center gap-0.5 text-xs text-muted-foreground transition-colors hover:text-primary"
      >
        <span>{t("developedBy")}</span>
        <span className="font-semibold text-foreground">Nova Studio</span>
      </motion.a>
    </motion.div>
  )
}
