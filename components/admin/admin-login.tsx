"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Lock, ShieldCheck } from "lucide-react"
import { adminLogin } from "@/app/actions/admin"

export function AdminLogin() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(false)
    const res = await adminLogin(password)
    if (res.success) {
      router.refresh()
    } else {
      setError(true)
      setBusy(false)
    }
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-dvh items-center justify-center bg-background px-5"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-7 shadow-sm"
      >
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10">
          <ShieldCheck className="size-7 text-primary" />
        </div>
        <h1 className="text-center text-xl font-bold text-card-foreground">
          لوحة تحكم سَند
        </h1>
        <p className="mb-6 mt-1 text-center text-sm text-muted-foreground">
          أدخل كلمة المرور للمتابعة
        </p>

        <div className="relative">
          <Lock className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            autoFocus
            className="w-full rounded-2xl border border-input bg-background px-4 py-3 pe-11 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {error && (
          <p className="mt-2 text-center text-xs font-semibold text-destructive">
            كلمة المرور غير صحيحة
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !password}
          className="mt-5 w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          {busy ? "جارٍ التحقق..." : "دخول"}
        </button>
      </form>
    </main>
  )
}
