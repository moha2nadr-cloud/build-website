"use server"

import { revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import {
  slides,
  appSettings,
  posts,
  comments,
  categories,
  items,
} from "@/lib/db/schema"
import { eq } from "drizzle-orm"

const CONTENT_CACHE_TAG = "app-content"
import { cookies } from "next/headers"

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!
const ADMIN_COOKIE = "sanad_admin"
const ADMIN_TOKEN = "sanad-admin-session-v1"

export async function adminLogin(password: string) {
  if (password !== ADMIN_PASSWORD) {
    return { success: false }
  }
  const cookieStore = await cookies()
  cookieStore.set(ADMIN_COOKIE, ADMIN_TOKEN, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  })
  return { success: true }
}

export async function adminLogout() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE)
}

export async function isAdmin() {
  const cookieStore = await cookies()
  return cookieStore.get(ADMIN_COOKIE)?.value === ADMIN_TOKEN
}

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized")
}

// ---------- Slides ----------

export async function createSlide(data: {
  imageUrl: string
  title?: string
  sortOrder?: number
}) {
  await requireAdmin()
  await db.insert(slides).values({
    imageUrl: data.imageUrl,
    title: data.title || null,
    sortOrder: data.sortOrder ?? 0,
  })
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function updateSlide(
  id: number,
  data: { imageUrl: string; title?: string; sortOrder?: number },
) {
  await requireAdmin()
  await db
    .update(slides)
    .set({
      imageUrl: data.imageUrl,
      title: data.title || null,
      sortOrder: data.sortOrder ?? 0,
    })
    .where(eq(slides.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function deleteSlide(id: number) {
  await requireAdmin()
  await db.delete(slides).where(eq(slides.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

// ---------- Settings ----------

export async function updateSetting(key: string, value: string) {
  await requireAdmin()
  await db
    .insert(appSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value, updatedAt: new Date() },
    })
  revalidateTag(CONTENT_CACHE_TAG)
}

// ---------- Posts ----------

export async function createPost(data: {
  postType: string
  title: string
  content?: string
  imageUrl?: string
  publisherName: string
  pinned: boolean
}) {
  await requireAdmin()
  await db.insert(posts).values({
    postType: data.postType,
    title: data.title,
    content: data.content || null,
    imageUrl: data.imageUrl || null,
    publisherName: data.publisherName,
    pinned: data.pinned,
  })
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function updatePost(
  id: number,
  data: {
    postType: string
    title: string
    content?: string
    imageUrl?: string
    publisherName: string
    pinned: boolean
  },
) {
  await requireAdmin()
  await db
    .update(posts)
    .set({
      postType: data.postType,
      title: data.title,
      content: data.content || null,
      imageUrl: data.imageUrl || null,
      publisherName: data.publisherName,
      pinned: data.pinned,
    })
    .where(eq(posts.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function deletePost(id: number) {
  await requireAdmin()
  await db.delete(comments).where(eq(comments.postId, id))
  await db.delete(posts).where(eq(posts.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

// ---------- Categories ----------

export async function createCategory(data: {
  kind: string
  name: string
  nameEn?: string
  sortOrder?: number
}) {
  await requireAdmin()
  await db.insert(categories).values({
    kind: data.kind,
    name: data.name,
    nameEn: data.nameEn || null,
    sortOrder: data.sortOrder ?? 0,
  })
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function updateCategory(
  id: number,
  data: { name: string; nameEn?: string; sortOrder?: number },
) {
  await requireAdmin()
  await db
    .update(categories)
    .set({
      name: data.name,
      nameEn: data.nameEn || null,
      sortOrder: data.sortOrder ?? 0,
    })
    .where(eq(categories.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function deleteCategory(id: number) {
  await requireAdmin()
  await db.delete(categories).where(eq(categories.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

// ---------- Items (sites & tools) ----------

export async function createItem(data: {
  kind: string
  cardNumber: number
  name: string
  description: string
  iconUrl: string
  url: string
  pricing?: string
  categoryId?: number | null
}) {
  await requireAdmin()
  await db.insert(items).values({
    kind: data.kind,
    cardNumber: data.cardNumber,
    name: data.name,
    description: data.description,
    iconUrl: data.iconUrl,
    url: data.url,
    pricing: data.pricing || null,
    categoryId: data.categoryId ?? null,
  })
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function updateItem(
  id: number,
  data: {
    cardNumber: number
    name: string
    description: string
    iconUrl: string
    url: string
    pricing?: string
    categoryId?: number | null
  },
) {
  await requireAdmin()
  await db
    .update(items)
    .set({
      cardNumber: data.cardNumber,
      name: data.name,
      description: data.description,
      iconUrl: data.iconUrl,
      url: data.url,
      pricing: data.pricing || null,
      categoryId: data.categoryId ?? null,
    })
    .where(eq(items.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function deleteItem(id: number) {
  await requireAdmin()
  await db.delete(items).where(eq(items.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}

export async function deleteComment(id: number) {
  await requireAdmin()
  await db.delete(comments).where(eq(comments.id, id))
  revalidateTag(CONTENT_CACHE_TAG)
}
