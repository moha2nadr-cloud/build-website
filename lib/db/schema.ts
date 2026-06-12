import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core"

export const slides = pgTable("slides", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  title: text("title"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  postType: text("post_type").notNull().default("text"),
  title: text("title").notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  publisherName: text("publisher_name").notNull().default(""),
  pinned: boolean("pinned").notNull().default(false),
  likesCount: integer("likes_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  authorName: text("author_name").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // 'site' | 'tool'
  name: text("name").notNull(),
  nameEn: text("name_en"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // 'site' | 'tool'
  cardNumber: integer("card_number").notNull().default(1),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  iconUrl: text("icon_url").notNull().default(""),
  url: text("url").notNull().default(""),
  pricing: text("pricing"), // 'free' | 'freemium' | 'paid' (sites only)
  categoryId: integer("category_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Slide = typeof slides.$inferSelect
export type Post = typeof posts.$inferSelect
export type Comment = typeof comments.$inferSelect
export type Category = typeof categories.$inferSelect
export type Item = typeof items.$inferSelect
