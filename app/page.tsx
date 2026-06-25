"use client"

import { useState } from "react"
import { LandingPage } from "@/components/landing-page"
import { AppDemo } from "@/components/app-demo"

export default function Home() {
  const [showDemo, setShowDemo] = useState(false)

  if (showDemo) {
    return <AppDemo onBack={() => setShowDemo(false)} />
  }

  return <LandingPage onStartDemo={() => setShowDemo(true)} />
}
