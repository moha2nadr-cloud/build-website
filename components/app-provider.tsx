"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { translations, type Lang, type TranslationKey } from "@/lib/i18n"

export type UserProfile = {
  name: string
  age: string
  university: string
  major: string
}

export type FavoriteKind = "post" | "site" | "tool"

type Favorites = {
  post: number[]
  site: number[]
  tool: number[]
}

type AppContextValue = {
  ready: boolean
  user: UserProfile | null
  setUser: (u: UserProfile) => void
  logout: () => void
  theme: "light" | "dark"
  setTheme: (t: "light" | "dark") => void
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
  favorites: Favorites
  toggleFavorite: (kind: FavoriteKind, id: number) => void
  isFavorite: (kind: FavoriteKind, id: number) => boolean
  likedPosts: number[]
  toggleLiked: (id: number) => boolean
}

const AppContext = createContext<AppContextValue | null>(null)

const LS = {
  user: "sanad_user",
  theme: "sanad_theme",
  lang: "sanad_lang",
  favorites: "sanad_favorites",
  liked: "sanad_liked",
}

const emptyFavorites: Favorites = { post: [], site: [], tool: [] }

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [user, setUserState] = useState<UserProfile | null>(null)
  const [theme, setThemeState] = useState<"light" | "dark">("light")
  const [lang, setLangState] = useState<Lang>("ar")
  const [favorites, setFavorites] = useState<Favorites>(emptyFavorites)
  const [likedPosts, setLikedPosts] = useState<number[]>([])

  useEffect(() => {
    try {
      const u = localStorage.getItem(LS.user)
      if (u) setUserState(JSON.parse(u))
      const th = localStorage.getItem(LS.theme)
      if (th === "dark" || th === "light") setThemeState(th)
      const l = localStorage.getItem(LS.lang)
      if (l === "ar" || l === "en") setLangState(l)
      const f = localStorage.getItem(LS.favorites)
      if (f) setFavorites({ ...emptyFavorites, ...JSON.parse(f) })
      const lk = localStorage.getItem(LS.liked)
      if (lk) setLikedPosts(JSON.parse(lk))
    } catch {
      // ignore corrupted storage
    }
    setReady(true)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === "ar" ? "rtl" : "ltr"
  }, [lang])

  const setUser = useCallback((u: UserProfile) => {
    setUserState(u)
    localStorage.setItem(LS.user, JSON.stringify(u))
  }, [])

  const logout = useCallback(() => {
    Object.values(LS).forEach((k) => localStorage.removeItem(k))
    setUserState(null)
    setFavorites(emptyFavorites)
    setLikedPosts([])
    setThemeState("light")
    setLangState("ar")
  }, [])

  const setTheme = useCallback((t: "light" | "dark") => {
    setThemeState(t)
    localStorage.setItem(LS.theme, t)
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem(LS.lang, l)
  }, [])

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key],
    [lang],
  )

  const toggleFavorite = useCallback((kind: FavoriteKind, id: number) => {
    setFavorites((prev) => {
      const list = prev[kind]
      const next = {
        ...prev,
        [kind]: list.includes(id)
          ? list.filter((x) => x !== id)
          : [...list, id],
      }
      localStorage.setItem(LS.favorites, JSON.stringify(next))
      return next
    })
  }, [])

  const isFavorite = useCallback(
    (kind: FavoriteKind, id: number) => favorites[kind].includes(id),
    [favorites],
  )

  const toggleLiked = useCallback((id: number) => {
    let wasLiked = false
    setLikedPosts((prev) => {
      wasLiked = prev.includes(id)
      const next = wasLiked ? prev.filter((x) => x !== id) : [...prev, id]
      localStorage.setItem(LS.liked, JSON.stringify(next))
      return next
    })
    return wasLiked
  }, [])

  return (
    <AppContext.Provider
      value={{
        ready,
        user,
        setUser,
        logout,
        theme,
        setTheme,
        lang,
        setLang,
        t,
        favorites,
        toggleFavorite,
        isFavorite,
        likedPosts,
        toggleLiked,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
