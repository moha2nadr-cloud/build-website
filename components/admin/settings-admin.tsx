"use client"

import { useEffect, useState } from "react"
import { Save } from "lucide-react"
import { useContent } from "@/hooks/use-content"
import { updateSetting } from "@/app/actions/admin"
import { Field, inputClass } from "@/components/admin/ui"

const FIELDS: { key: string; label: string; dir?: "ltr" | "rtl"; textarea?: boolean }[] = [
  { key: "support_email", label: "بريد الدعم الفني", dir: "ltr" },
  { key: "support_whatsapp", label: "رقم واتساب الدعم", dir: "ltr" },
  { key: "app_version", label: "إصدار التطبيق", dir: "ltr" },
  { key: "guide_text", label: "نص دليل الاستخدام", textarea: true },
]

export function SettingsAdmin() {
  const { content, mutate } = useContent()
  const settings = content?.settings ?? {}
  const [values, setValues] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const init: Record<string, string> = {}
    for (const f of FIELDS) init[f.key] = settings[f.key] ?? ""
    setValues(init)
  }, [content]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (busy) return
    setBusy(true)
    setSaved(false)
    try {
      await Promise.all(
        FIELDS.map((f) => updateSetting(f.key, values[f.key] ?? "")),
      )
      await mutate()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {FIELDS.map((f) => (
        <Field key={f.key} label={f.label}>
          {f.textarea ? (
            <textarea
              rows={5}
              value={values[f.key] ?? ""}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.key]: e.target.value }))
              }
              className={inputClass + " resize-none"}
            />
          ) : (
            <input
              value={values[f.key] ?? ""}
              dir={f.dir}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.key]: e.target.value }))
              }
              className={inputClass}
            />
          )}
        </Field>
      ))}
      <button
        onClick={handleSave}
        disabled={busy}
        className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        <Save className="size-4" />
        {busy ? "جارٍ الحفظ..." : saved ? "تم الحفظ" : "حفظ الإعدادات"}
      </button>
    </div>
  )
}
