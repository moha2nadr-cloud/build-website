"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Heart, MessageCircle, Bookmark, Pin, Send } from "lucide-react"
import { useApp } from "@/components/app-provider"
import { likePost, addComment } from "@/app/actions/content"
import { useContent } from "@/hooks/use-content"
import type { Post, Comment } from "@/lib/db/schema"

function parseBBCode(text: string): string {
  return text
    .replace(/\[img\](.*?)\[\/img\]/gi, '<img src="$1" alt="" referrerPolicy="no-referrer" class="max-h-96 w-full rounded-xl object-cover my-1" />')
    .replace(/\[url=(.*?)\](.*?)\[\/url\]/gi, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary underline">$2</a>')
    .replace(/\n/g, "<br />")
}

export function PostCard({
  post,
  postComments,
}: {
  post: Post
  postComments: Comment[]
}) {
  const { t, user, likedPosts, toggleLiked, isFavorite, toggleFavorite } =
    useApp()
  const { mutate } = useContent()
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [sending, setSending] = useState(false)

  const liked = likedPosts.includes(post.id)
  const saved = isFavorite("post", post.id)

  const handleLike = async () => {
    const wasLiked = toggleLiked(post.id)
    try {
      await likePost(post.id, wasLiked)
      mutate()
    } catch {
      // revert on failure
      toggleLiked(post.id)
    }
  }

  const handleComment = async () => {
    const text = commentText.trim()
    if (!text || !user || sending) return
    setSending(true)
    try {
      await addComment(post.id, user.name, text)
      setCommentText("")
      await mutate()
    } finally {
      setSending(false)
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
    >
      <div className="flex items-center gap-3 p-4 pb-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
          {post.publisherName.trim().charAt(0) || "؟"}
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-bold text-card-foreground">
            {post.publisherName}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
        </div>
        {post.pinned && (
          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary rtl:mr-auto ltr:ml-auto">
            <Pin className="size-3" />
            {t("pinned")}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 px-4 pb-3">
        <h3 className="text-balance text-base font-bold text-card-foreground">
          {post.title}
        </h3>
        {post.content && (
          <div
            className="text-sm leading-relaxed text-muted-foreground [&>br]:content-['']"
            dangerouslySetInnerHTML={{ __html: parseBBCode(post.content) }}
          />
        )}
      </div>

      {post.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.imageUrl || "/placeholder.svg"}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="max-h-96 w-full object-cover"
        />
      )}

      <div className="flex items-center gap-1 border-t border-border px-2 py-1.5">
        <button
          onClick={handleLike}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
            liked
              ? "text-primary"
              : "text-muted-foreground hover:bg-secondary"
          }`}
        >
          <motion.span
            key={liked ? "liked" : "unliked"}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
          >
            <Heart className={`size-4 ${liked ? "fill-primary" : ""}`} />
          </motion.span>
          {t("like")}
          {post.likesCount > 0 && (
            <span className="text-xs">({post.likesCount})</span>
          )}
        </button>
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary"
        >
          <MessageCircle className="size-4" />
          {t("comment")}
          {postComments.length > 0 && (
            <span className="text-xs">({postComments.length})</span>
          )}
        </button>
        <button
          onClick={() => toggleFavorite("post", post.id)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
            saved ? "text-primary" : "text-muted-foreground hover:bg-secondary"
          }`}
        >
          <Bookmark className={`size-4 ${saved ? "fill-primary" : ""}`} />
          {saved ? t("saved") : t("save")}
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="flex flex-col gap-3 p-4">
              {postComments.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground">
                  {t("noComments")}
                </p>
              ) : (
                postComments.map((c) => (
                  <div key={c.id} className="flex gap-2.5">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                      {c.authorName.charAt(0)}
                    </div>
                    <div className="flex-1 rounded-2xl bg-secondary px-3 py-2">
                      <p className="text-xs font-bold text-secondary-foreground">
                        {c.authorName}
                      </p>
                      <p className="text-sm leading-relaxed text-secondary-foreground">
                        {c.content}
                      </p>
                    </div>
                  </div>
                ))
              )}

              <div className="flex items-center gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleComment()}
                  placeholder={t("writeComment")}
                  className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <button
                  onClick={handleComment}
                  disabled={sending || !commentText.trim()}
                  aria-label={t("send")}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all disabled:opacity-40 active:scale-95"
                >
                  <Send className="size-4 ltr:rotate-0 rtl:-scale-x-100" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}
