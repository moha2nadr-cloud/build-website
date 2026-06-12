"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { AppProvider, useApp } from "@/components/app-provider"
import { WelcomeScreen } from "@/components/onboarding/welcome-screen"
import { ProfileForm } from "@/components/onboarding/profile-form"
import { AppShell } from "@/components/app-shell"

function Flow() {
  const { ready, user } = useApp()
  const [step, setStep] = useState<"welcome" | "form">("welcome")

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="size-10 animate-spin rounded-full border-4 border-secondary border-t-primary" />
      </div>
    )
  }

  if (user) return <AppShell />

  return (
    <AnimatePresence mode="wait">
      {step === "welcome" ? (
        <WelcomeScreen key="welcome" onStart={() => setStep("form")} />
      ) : (
        <ProfileForm key="form" onDone={() => {}} />
      )}
    </AnimatePresence>
  )
}

export default function Page() {
  return (
    <AppProvider>
      <Flow />
    </AppProvider>
  )
}
