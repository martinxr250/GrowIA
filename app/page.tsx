"use client"

import { useEffect, useState } from "react"
import { LandingPage } from "@/components/landing-page"
import { AppDemo } from "@/components/app-demo"
import { bootstrapMonitoring } from "@/lib/plant-storage"

export default function Home() {
  const [showDemo, setShowDemo] = useState(false)

  // Start the sensor-monitoring logger the moment the user enters the site, not
  // only when they open the demo. On the first visit this seeds the demo data;
  // on later visits it backfills the readings captured while the app was closed.
  useEffect(() => {
    bootstrapMonitoring()
  }, [])

  if (showDemo) {
    return <AppDemo onBack={() => setShowDemo(false)} />
  }

  return <LandingPage onStartDemo={() => setShowDemo(true)} />
}
