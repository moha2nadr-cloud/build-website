"use client"

import useSWR from "swr"
import { getAppContent, type AppContent } from "@/app/actions/content"

export function useContent() {
  const { data, error, isLoading, mutate } = useSWR<AppContent>(
    "app-content",
    () => getAppContent(),
    { revalidateOnFocus: false },
  )
  return { content: data, error, isLoading, mutate }
}
