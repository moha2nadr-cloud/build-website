"use server"

import { unstable_cache, revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import {
  slides,
  appSettings,
  posts,
  comments,
  categories,
  items,
} from "@/lib/db/schema"
import { asc, desc, eq, sql } from "drizzle-orm"

const CONTENT_CACHE_TAG = "app-content"
const COMMENTS_CACHE_TAG = "comments"

async function fetchAllContent() {
  const [slidesData, settingsData, postsData, categoriesData, itemsData] =
    await Promise.all([
      db.select().from(slides).orderBy(asc(slides.sortOrder), asc(slides.id)),
      db.select().from(appSettings),
      db
        .select()
        .from(posts)
        .orderBy(desc(posts.pinned), desc(posts.createdAt)),
      db
        .select()
        .from(categories)
        .orderBy(asc(categories.sortOrder), asc(categories.id)),
      db.select().from(items).orderBy(asc(items.cardNumber), asc(items.id)),
    ])

  const settings: Record<string, string> = {}
  for (const s of settingsData) settings[s.key] = s.value

  return {
    slides: slidesData,
    settings,
    posts: postsData,
    categories: categoriesData,
    items: itemsData,
  }
}

export const getAppContent = unstable_cache(
  fetchAllContent,
  [CONTENT_CACHE_TAG],
  { tags: [CONTENT_CACHE_TAG], revalidate: 600 },
)

export const getAllComments = unstable_cache(
  async () => {
    return db.select().from(comments).orderBy(asc(comments.createdAt))
  },
  [COMMENTS_CACHE_TAG],
  { tags: [COMMENTS_CACHE_TAG], revalidate: 60 },
)

export type AppContent = Awaited<ReturnType<typeof fetchAllContent>>

export async function likePost(postId: number, unlike: boolean) {
  await db
    .update(posts)
    .set({
      likesCount: unlike
        ? sql`CASE WHEN ${posts.likesCount} - 1 < 0 THEN 0 ELSE ${posts.likesCount} - 1 END`
        : sql`${posts.likesCount} + 1`,
    })
    .where(eq(posts.id, postId))
}

export async function addComment(
  postId: number,
  authorName: string,
  content: string,
) {
  const trimmed = content.trim()
  const author = authorName.trim()
  if (!trimmed || !author) throw new Error("Invalid comment")
  const [created] = await db
    .insert(comments)
    .values({ postId, authorName: author.slice(0, 100), content: trimmed.slice(0, 1000) })
    .returning()
  revalidateTag(COMMENTS_CACHE_TAG)
  return created
}
