"use client"

import type { ReactNode, ChangeEvent } from "react"

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      {children}
    </div>
  )
}

export const inputClass =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"

export function ImagePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      alert("الحد الأقصى لحجم الصورة 1.5 ميغابايت")
      return
    }
    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        value={value.startsWith("data:") ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://..."
        dir="ltr"
        className={inputClass}
      />
      <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-border bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent">
        رفع صورة من الجهاز
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="sr-only"
        />
      </label>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value || "/placeholder.svg"}
          alt="Preview"
          className="h-24 w-full rounded-xl border border-border object-cover"
        />
      )}
    </div>
  )
}
