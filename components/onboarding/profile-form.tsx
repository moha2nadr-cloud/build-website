"use client"

import { useState, type FormEvent } from "react"
import { motion } from "framer-motion"
import { User, Calendar, Building2, BookOpen, ArrowLeft } from "lucide-react"
import { useApp, type UserProfile } from "@/components/app-provider"
import type { TranslationKey } from "@/lib/i18n"

const fields: {
  key: keyof UserProfile
  labelKey: TranslationKey
  placeholderKey: TranslationKey
  icon: typeof User
  type: string
}[] = [
  { key: "name", labelKey: "name", placeholderKey: "namePlaceholder", icon: User, type: "text" },
  { key: "age", labelKey: "age", placeholderKey: "agePlaceholder", icon: Calendar, type: "number" },
  { key: "university", labelKey: "university", placeholderKey: "universityPlaceholder", icon: Building2, type: "text" },
  { key: "major", labelKey: "major", placeholderKey: "majorPlaceholder", icon: BookOpen, type: "text" },
]

export function ProfileForm({ onDone }: { onDone: () => void }) {
  const { t, setUser } = useApp()
  const [form, setForm] = useState<UserProfile>({
    name: "",
    age: "",
    university: "",
    major: "",
  })
  const [error, setError] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (
      !form.name.trim() ||
      !form.age.trim() ||
      !form.university.trim() ||
      !form.major.trim()
    ) {
      setError(true)
      return
    }
    setUser({
      name: form.name.trim(),
      age: form.age.trim(),
      university: form.university.trim(),
      major: form.major.trim(),
    })
    onDone()
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-12"
    >
      <div className="w-full max-w-md">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05, duration: 0.25 }}
          className="mb-8 flex flex-col items-center gap-2 text-center"
        >
          <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
            <User className="size-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {t("tellUsAboutYou")}
          </h1>
        </motion.div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm"
        >
          {fields.map((f, i) => (
            <motion.div
              key={f.key}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.08 + i * 0.04, duration: 0.25 }}
              className="flex flex-col gap-1.5"
            >
              <label
                htmlFor={f.key}
                className="text-sm font-semibold text-foreground"
              >
                {t(f.labelKey)}
              </label>
              <div className="relative">
                <f.icon className="pointer-events-none absolute top-1/2 -translate-y-1/2 size-4 text-muted-foreground rtl:right-3.5 ltr:left-3.5" />
                <input
                  id={f.key}
                  type={f.type}
                  inputMode={f.type === "number" ? "numeric" : undefined}
                  value={form[f.key]}
                  onChange={(e) => {
                    setError(false)
                    setForm((prev) => ({ ...prev, [f.key]: e.target.value }))
                  }}
                  placeholder={t(f.placeholderKey)}
                  className="w-full rounded-xl border border-input bg-background py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4"
                />
              </div>
            </motion.div>
          ))}

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium text-destructive"
            >
              {t("fillAllFields")}
            </motion.p>
          )}

          <motion.button
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.25 }}
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform active:scale-[0.98]"
          >
            {t("enterApp")}
            <ArrowLeft className="size-5 ltr:rotate-180" />
          </motion.button>
        </form>
      </div>
    </motion.div>
  )
}
