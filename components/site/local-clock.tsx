"use client"

import { useSyncExternalStore } from "react"
import { site } from "@/lib/site"

const format = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: site.timeZone })

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 10_000)
  return () => window.clearInterval(id)
}

/** "São Paulo 23:41" — local studio time. Renders --:-- on the server to avoid a hydration mismatch. */
export function LocalClock({ className }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, () => format.format(new Date()), () => null)

  return (
    <span className={className}>
      {site.city} <time>{time ?? "--:--"}</time>
    </span>
  )
}
