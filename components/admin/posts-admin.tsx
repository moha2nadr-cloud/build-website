"use client"

import { useState } from "react"
import useSWR from "swr"
import { Pencil, Pin, Plus, Trash2 } from "lucide-react"
import {
  adminCreatePost,
  adminDeletePost,
  adminUpdatePost,
} from "@/app/actions/admin"
import { getPosts } from "@/app/actions/content"
import type { Post } from "@/lib/db/schema"
import { Modal } from "@/components/modal"
import {
  AdminButton,
  AdminEmpty,
  AdminField,
  AdminInput,
  AdminSection,
  AdminTextarea,
} from "@/components/admin/ui"

export function PostsAdmin({ password }: { password: string }) {
  const { data: posts, mutate } = useSWR("admin-posts", () => getPosts())
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [busy, setBusy] = useState(false)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [publisher, setPublisher] = useState("")
  const [pinned, setPinned] = useState(false)

  function openCreate() {
    setEditing(null)
    setTitle("")
    setContent("")
    setImageUrl("")
    setPublisher("")
    setPinned(false)
    setOpen(true)
  }

  function openEdit(post: Post) {
    setEditing(post)
    setTitle(post.title)
    setContent(post.content ?? "")
    setImageUrl(post.imageUrl ?? "")
    setPublisher(post.publisherName)
    setPinned(post.pinned)
    setOpen(true)
  }

  async function handleSave() {
    if (!title.trim()) return
    setBusy(true)
    try {
      const payload = {
        postType: imageUrl.trim() ? "image" : "text",
        title: title.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim(),
        publisherName: publisher.trim() || "سَند",
        pinned,
      }
      if (editing) {
        await adminUpdatePost(password, editing.id, payload)
      } else {
        await adminCreatePost(password, payload)
      }
      await mutate()
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: number) {
    await adminDeletePost(password, id)
    await mutate()
  }

  return (
    <AdminSection
      title="المنشورات"
      action={
        <AdminButton onClick={openCreate}>
          <Plus className="size-4" />
          منشور جديد
        </AdminButton>
      }
    >
      {!posts?.length ? (
        <AdminEmpty text="لا توجد منشورات بعد" />
      ) : (
        <ul className="flex flex-col gap-3">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
            >
              {post.imageUrl ? (
                <img
                  src={post.imageUrl || "/placeholder.svg"}
                  alt=""
                  className="size-12 shrink-0 rounded-lg object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                  {post.pinned ? (
                    <Pin className="size-3.5 shrink-0 text-primary" />
                  ) : null}
                  {post.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {post.publisherName} · {post.likesCount} إعجاب
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  aria-label="تعديل المنشور"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id)}
                  className="rounded-lg p-2 text-destructive transition-colors hover:bg-destructive/10"
                  aria-label="حذف المنشور"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "تعديل المنشور" : "منشور جديد"}
      >
        <div className="flex flex-col gap-4">
          <AdminField label="العنوان">
            <AdminInput value={title} onChange={(e) => setTitle(e.target.value)} />
          </AdminField>
          <AdminField label="المحتوى">
            <AdminTextarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </AdminField>
          <AdminField label="رابط الصورة (اختياري)">
            <AdminInput
              dir="ltr"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </AdminField>
          <AdminField label="اسم الناشر">
            <AdminInput
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
            />
          </AdminField>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="size-4 accent-primary"
            />
            تثبيت المنشور في الأعلى
          </label>
          <AdminButton onClick={handleSave} disabled={busy || !title.trim()}>
            {busy ? "جارٍ الحفظ..." : "حفظ"}
          </AdminButton>
        </div>
      </Modal>
    </AdminSection>
  )
}
