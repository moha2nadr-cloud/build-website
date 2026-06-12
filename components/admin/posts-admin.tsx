"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Pin, MessageCircle } from "lucide-react"
import { useContent } from "@/hooks/use-content"
import {
  createPost,
  updatePost,
  deletePost,
  deleteComment,
} from "@/app/actions/admin"
import { Field, inputClass, ImagePicker } from "@/components/admin/ui"
import { Modal } from "@/components/modal"
import type { Post } from "@/lib/db/schema"

export function PostsAdmin() {
  const { content, mutate } = useContent()
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [busy, setBusy] = useState(false)

  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [publisher, setPublisher] = useState("")
  const [pinned, setPinned] = useState(false)

  const posts = content?.posts ?? []
  const comments = content?.comments ?? []

  const openCreate = () => {
    setEditing(null)
    setTitle("")
    setBody("")
    setImageUrl("")
    setPublisher("سَند")
    setPinned(false)
    setEditorOpen(true)
  }

  const openEdit = (p: Post) => {
    setEditing(p)
    setTitle(p.title)
    setBody(p.content ?? "")
    setImageUrl(p.imageUrl ?? "")
    setPublisher(p.publisherName)
    setPinned(p.pinned)
    setEditorOpen(true)
  }

  const handleSave = async () => {
    if (!title.trim() || busy) return
    setBusy(true)
    try {
      const data = {
        postType: imageUrl.trim() ? "image" : "text",
        title: title.trim(),
        content: body.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        publisherName: publisher.trim() || "سَند",
        pinned,
      }
      if (editing) await updatePost(editing.id, data)
      else await createPost(data)
      await mutate()
      setEditorOpen(false)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("حذف هذا المنشور وكل تعليقاته؟")) return
    await deletePost(id)
    await mutate()
  }

  const handleDeleteComment = async (id: number) => {
    await deleteComment(id)
    await mutate()
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={openCreate}
        className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-primary bg-primary/5 py-3.5 text-sm font-semibold text-primary"
      >
        <Plus className="size-4" />
        إضافة منشور
      </button>

      <div className="flex flex-col gap-3">
        {posts.map((p) => {
          const postComments = comments.filter((c) => c.postId === p.id)
          return (
            <div
              key={p.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <div className="flex items-start gap-3">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.imageUrl || "/placeholder.svg"}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-card-foreground">
                    {p.pinned ? <Pin className="size-3.5 shrink-0 text-primary" /> : null}
                    <span className="truncate">{p.title}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.publisherName} · {p.likesCount} إعجاب · {postComments.length} تعليق
                  </p>
                </div>
                <button
                  onClick={() => openEdit(p)}
                  aria-label="تعديل"
                  className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  aria-label="حذف"
                  className="flex size-9 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              {postComments.length > 0 && (
                <div className="flex flex-col gap-2 rounded-xl bg-secondary/60 p-2.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <MessageCircle className="size-3.5" />
                    التعليقات
                  </p>
                  {postComments.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-start gap-2 rounded-lg bg-card p-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-card-foreground">
                          {c.authorName}:{" "}
                        </span>
                        <span className="text-muted-foreground">{c.content}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        aria-label="حذف التعليق"
                        className="shrink-0 text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {posts.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border bg-secondary py-8 text-center text-sm text-muted-foreground">
            لا توجد منشورات
          </p>
        )}
      </div>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? "تعديل منشور" : "إضافة منشور"}
      >
        <div className="flex flex-col gap-4">
          <Field label="العنوان">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="المحتوى">
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={inputClass + " resize-none"}
            />
          </Field>
          <Field label="صورة المنشور (اختياري)">
            <ImagePicker value={imageUrl} onChange={setImageUrl} />
          </Field>
          <Field label="اسم الناشر">
            <input
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              className={inputClass}
            />
          </Field>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            تثبيت المنشور في الأعلى
          </label>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={busy || !title.trim()}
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
