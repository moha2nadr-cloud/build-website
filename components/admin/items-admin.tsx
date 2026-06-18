"use client"

import { useState, useMemo } from "react"
import { Plus, Pencil, Trash2, FolderPlus, Tag, Search } from "lucide-react"
import { useContent } from "@/hooks/use-content"
import {
  createItem,
  updateItem,
  deleteItem,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/app/actions/admin"
import { Field, inputClass, ImagePicker } from "@/components/admin/ui"
import { Modal } from "@/components/modal"
import type { Item, Category } from "@/lib/db/schema"

const PRICING = [
  { value: "free", label: "مجاني" },
  { value: "freemium", label: "مجاني جزئياً" },
  { value: "paid", label: "مدفوع" },
]

export function ItemsAdmin({ kind }: { kind: "site" | "tool" }) {
  const { content, mutate } = useContent()
  const [itemOpen, setItemOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)
  const [editingCat, setEditingCat] = useState<Category | null>(null)
  const [busy, setBusy] = useState(false)

  // item fields
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [url, setUrl] = useState("")
  const [cardNumber, setCardNumber] = useState("1")
  const [pricing, setPricing] = useState("free")
  const [categoryId, setCategoryId] = useState<string>("")

  // category fields
  const [catName, setCatName] = useState("")
  const [catNameEn, setCatNameEn] = useState("")
  const [catSort, setCatSort] = useState("0")

  const items = (content?.items ?? []).filter((i) => i.kind === kind)
  const categories = (content?.categories ?? []).filter((c) => c.kind === kind)

  const [itemQuery, setItemQuery] = useState("")
  const filteredItems = useMemo(() => {
    const q = itemQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter((i) => i.name.toLowerCase().startsWith(q))
  }, [items, itemQuery])

  const openCreate = () => {
    setEditing(null)
    setName("")
    setDescription("")
    setIconUrl("")
    setUrl("")
    setCardNumber("1")
    setPricing("free")
    setCategoryId(categories[0] ? String(categories[0].id) : "")
    setItemOpen(true)
  }

  const openEdit = (i: Item) => {
    setEditing(i)
    setName(i.name)
    setDescription(i.description)
    setIconUrl(i.iconUrl)
    setUrl(i.url)
    setCardNumber(String(i.cardNumber))
    setPricing(i.pricing ?? "free")
    setCategoryId(i.categoryId ? String(i.categoryId) : "")
    setItemOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim() || busy) return
    setBusy(true)
    try {
      const base = {
        cardNumber: Number(cardNumber) || 1,
        name: name.trim(),
        description: description.trim(),
        iconUrl: iconUrl.trim(),
        url: url.trim(),
        pricing: kind === "site" ? pricing : undefined,
        categoryId: categoryId ? Number(categoryId) : null,
      }
      if (editing) await updateItem(editing.id, base)
      else await createItem({ ...base, kind })
      await mutate()
      setItemOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذا العنصر؟")) return
    await deleteItem(id)
    await mutate()
  }

  // categories
  const openCreateCat = () => {
    setEditingCat(null)
    setCatName("")
    setCatNameEn("")
    setCatSort(String(categories.length + 1))
    setCatOpen(true)
  }

  const openEditCat = (c: Category) => {
    setEditingCat(c)
    setCatName(c.name)
    setCatNameEn(c.nameEn ?? "")
    setCatSort(String(c.sortOrder))
    setCatOpen(true)
  }

  const handleSaveCat = async () => {
    if (!catName.trim() || busy) return
    setBusy(true)
    try {
      const data = {
        name: catName.trim(),
        nameEn: catNameEn.trim() || undefined,
        sortOrder: Number(catSort) || 0,
      }
      if (editingCat) await updateCategory(editingCat.id, data)
      else await createCategory({ ...data, kind })
      await mutate()
      setCatOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteCat = async (id: number) => {
    if (!confirm("حذف هذا التصنيف؟ لن تُحذف العناصر بل ستصبح بدون تصنيف.")) return
    await deleteCategory(id)
    await mutate()
  }

  const catName_ = (id: number | null) =>
    categories.find((c) => c.id === id)?.name ?? "بدون تصنيف"

  return (
    <div className="flex flex-col gap-6">
      {/* Categories */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Tag className="size-4 text-primary" />
            التصنيفات
          </h3>
          <button
            onClick={openCreateCat}
            className="flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
          >
            <FolderPlus className="size-3.5" />
            تصنيف جديد
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-1.5 rounded-full border border-border bg-card py-1.5 pe-2 ps-3 text-xs font-semibold text-card-foreground"
            >
              {c.name}
              <button onClick={() => openEditCat(c)} aria-label="تعديل التصنيف">
                <Pencil className="size-3 text-muted-foreground" />
              </button>
              <button onClick={() => handleDeleteCat(c.id)} aria-label="حذف التصنيف">
                <Trash2 className="size-3 text-destructive" />
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="text-xs text-muted-foreground">لا توجد تصنيفات بعد</p>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 size-4 text-muted-foreground rtl:right-3.5 ltr:left-3.5" />
        <input
          value={itemQuery}
          onChange={(e) => setItemQuery(e.target.value)}
          placeholder={kind === "site" ? "ابحث عن موقع..." : "ابحث عن أداة..."}
          className="w-full rounded-2xl border border-input bg-card py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4"
        />
      </div>
      <button
        onClick={openCreate}
        className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-primary bg-primary/5 py-3.5 text-sm font-semibold text-primary"
      >
        <Plus className="size-4" />
        {kind === "site" ? "إضافة موقع" : "إضافة أداة"}
      </button>

      <div className="flex flex-col gap-3">
        {filteredItems.map((i) => (
          <div
            key={i.id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={i.iconUrl || "/placeholder.svg?height=48&width=48&query=app icon"}
              alt=""
              className="size-12 shrink-0 rounded-xl border border-border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-card-foreground">{i.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {catName_(i.categoryId)} · بطاقة {i.cardNumber}
              </p>
            </div>
            <button
              onClick={() => openEdit(i)}
              aria-label="تعديل"
              className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
            >
              <Pencil className="size-4" />
            </button>
            <button
              onClick={() => handleDelete(i.id)}
              aria-label="حذف"
              className="flex size-9 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border bg-secondary py-8 text-center text-sm text-muted-foreground">
            {itemQuery ? "لا توجد نتائج" : "لا توجد عناصر"}
          </p>
        )}
      </div>

      {/* Item editor */}
      <Modal
        open={itemOpen}
        onClose={() => setItemOpen(false)}
        title={
          editing
            ? "تعديل"
            : kind === "site"
              ? "إضافة موقع"
              : "إضافة أداة"
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="الاسم">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="الوصف">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass + " resize-none"}
            />
          </Field>
          <Field label="الأيقونة">
            <ImagePicker value={iconUrl} onChange={setIconUrl} />
          </Field>
          <Field label="الرابط">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              dir="ltr"
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="رقم البطاقة">
              <input
                type="number"
                min={1}
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="التصنيف">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                <option value="">بدون تصنيف</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {kind === "site" && (
            <Field label="التسعير">
              <select
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                className={inputClass}
              >
                {PRICING.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={busy || !name.trim()}
              className="flex-1 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              حفظ
            </button>
            <button
              onClick={() => setItemOpen(false)}
              className="flex-1 rounded-2xl bg-secondary py-3 text-sm font-semibold text-secondary-foreground"
            >
              إلغاء
            </button>
          </div>
        </div>
      </Modal>

      {/* Category editor */}
      <Modal
        open={catOpen}
        onClose={() => setCatOpen(false)}
        title={editingCat ? "تعديل تصنيف" : "تصنيف جديد"}
      >
        <div className="flex flex-col gap-4">
          <Field label="اسم التصنيف">
            <input
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="الاسم بالإنجليزية (اختياري)">
            <input
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              dir="ltr"
              className={inputClass}
            />
          </Field>
          <Field label="الترتيب">
            <input
              type="number"
              value={catSort}
              onChange={(e) => setCatSort(e.target.value)}
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button
              onClick={handleSaveCat}
              disabled={busy || !catName.trim()}
              className="flex-1 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              حفظ
            </button>
            <button
              onClick={() => setCatOpen(false)}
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
