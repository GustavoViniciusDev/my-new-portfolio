"use client"

import { useSyncExternalStore } from "react"

const BUILD_YEAR = new Date().getFullYear()
const noop = () => () => {}

/** Footer year from the visitor's clock, so a static build never shows a stale year. */
export function CurrentYear() {
  return <>{useSyncExternalStore(noop, () => new Date().getFullYear(), () => BUILD_YEAR)}</>
}
