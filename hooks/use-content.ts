"use client"

import useSWR from "swr"
import { getAppContent, getAllComments, type AppContent } from "@/app/actions/content"
import type { Comment } from "@/lib/db/schema"

export function useContent() {
  const { data, error, isLoading, mutate } = useSWR<AppContent>(
    "app-content",
    () => getAppContent(),
    { revalidateOnFocus: false },
  )

  const { data: commentsData } = useSWR<Comment[]>(
    "comments",
    () => getAllComments(),
    { revalidateOnFocus: false, refreshInterval: 60_000 },
  )

  const content = data
    ? { ...data, comments: commentsData ?? ([] as Comment[]) }
    : undefined

  return { content, error, isLoading, mutate }
}
