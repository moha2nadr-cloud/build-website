"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Save } from "lucide-react"
import { useContent } from "@/hooks/use-content"
import {
  createSlide,
  updateSlide,
  deleteSlide,
  updateSetting,
} from "@/app/actions/admin"
import { Field, inputClass, ImagePicker } from "@/components/admin/ui"
import { Modal } from "@/components/modal"
import type { Slide } from "@/lib/db/schema"

export function SlidesAdmin() {
  const { content, mutate } = useContent()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Slide | null>(null)
  const [imageUrl, setImageUrl] = useState("")
  const [title, setTitle] = useState("")
  const [sortOrder, setSortOrder] = useState("0")
  const [interval, setIntervalValue] = useState("")
  const [busy, setBusy] = useState(false)

  const slides = content?.slides ?? []
  const currentInterval = content?.settings.slider_interval ?? "5"

  const openCreate = () => {
    setEditing(null)
    setImageUrl("")
    setTitle("")
    setSortOrder(String(slides.length + 1))
    setEditorOpen(true)
  }

  const openEdit = (s: Slide) => {
    setEditing(s)
    setImageUrl(s.imageUrl)
    setTitle(s.title ?? "")
    setSortOrder(String(s.sortOrder))
    setEditorOpen(true)
  }

  const handleSave = async () => {
    if (!imageUrl.trim() || busy) return
    setBusy(true)
    try {
      const data = {
        imageUrl: imageUrl.trim(),
        title: title.trim() || undefined,
        sortOrder: Number(sortOrder) || 0,
      }
      if (editing) await updateSlide(editing.id, data)
      else await createSlide(data)
      await mutate()
      setEditorOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذا السلايد؟")) return
    await deleteSlide(id)
    await mutate()
  }

  const handleSaveInterval = async () => {
    const v = interval.trim() || currentInterval
    await updateSetting("slider_interval", v)
    await mutate()
    setIntervalValue("")
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-4">
        <Field label={`مدة التبديل بين السلايدات (ثواني) — الحالي: ${currentInterval}`}>
          <input
            type="number"
            min={2}
            value={interval}
            onChange={(e) => setIntervalValue(e.target.value)}
            placeholder={currentInterval}
            className={inputClass}
          />
        </Field>
        <button
          onClick={handleSaveInterval}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <Save className="size-4" />
          حفظ الوقت
        </button>
      </div>

      <button
        onClick={openCreate}
        className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-primary bg-primary/5 py-3.5 text-sm font-semibold text-primary"
      >
        <Plus className="size-4" />
        إضافة سلايد
      </button>

      <div className="flex flex-col gap-3">
        {slides.map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.imageUrl || "/placeholder.svg"}
              alt={s.title ?? ""}
              className="h-14 w-20 shrink-0 rounded-xl border border-border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-card-foreground">
                {s.title || "بدون عنوان"}
              </p>
              <p className="text-xs text-muted-foreground">ترتيب: {s.sortOrder}</p>
            </div>
            <button
              onClick={() => openEdit(s)}
              aria-label="تعديل"
              className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
            >
              <Pencil className="size-4" />
            </button>
            <button
              onClick={() => handleDelete(s.id)}
              aria-label="حذف"
              className="flex size-9 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {slides.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border bg-secondary py-8 text-center text-sm text-muted-foreground">
            لا توجد سلايدات
          </p>
        )}
      </div>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? "تعديل سلايد" : "إضافة سلايد"}
      >
        <div className="flex flex-col gap-4">
          <Field label="رابط الصورة أو رفع صورة">
            <ImagePicker value={imageUrl} onChange={setImageUrl} />
          </Field>
          <Field label="العنوان (اختياري)">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="الترتيب">
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={busy || !imageUrl.trim()}
              className="flex-1 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              حفظ
            </button>
            <button
              onClick={() => setEditorOpen(false)}
              className="flex-1 rounded-2xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground"
            >
              إلغاء
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
