"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { useLenis } from "lenis/react"
import { ScrambleText } from "@/components/motion/scramble-text"
import { LocalClock } from "./local-clock"
import { nav } from "@/lib/content"
import { site } from "@/lib/site"

/** Fixed header. `base` is "/" on inner pages so section links point back to the home. */
export function SiteHeader({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false)
  const lenis = useLenis()
  const toggle = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    lenis?.stop()
    root.style.overflow = "hidden"
    firstLink.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      lenis?.start()
      root.style.overflow = ""
      window.removeEventListener("keydown", onKey)
    }
  }, [open, lenis])

  // In-page links from the mobile menu: close first, then scroll once scrolling is unlocked.
  const onMenuLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false)
    if (base || !href.startsWith("#")) return
    e.preventDefault()
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(href)
      if (!target) return
      if (lenis) lenis.scrollTo(target)
      else target.scrollIntoView()
      history.replaceState(null, "", href)
    })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#conteudo"
        className="label sr-only rounded-full bg-accent px-4 py-3 text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        Pular para o conteúdo
      </a>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-base via-base/70 to-transparent" />

      <div className="relative flex h-16 items-center justify-between gap-6 px-gutter">
        <Link href="/" translate="no" className="text-[1.0625rem] font-semibold tracking-[-0.03em]">
          gustavo vinicius
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={`${base}${item.href}`} className="label block rounded-full px-3 py-2 text-fg-muted transition-colors duration-200 hover:text-fg">
                  <ScrambleText text={item.label} onView={false} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <LocalClock className="label hidden text-fg-muted sm:inline" />
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
            className="label -mr-3 rounded-full px-3 py-2 md:hidden"
          >
            {open ? "Fechar" : "Menu"}
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        hidden={!open}
        className="fixed inset-0 -z-10 flex flex-col justify-between overflow-y-auto overscroll-contain bg-base px-gutter pt-28 pb-10 md:hidden"
      >
        <nav aria-label="Menu">
          <ul className="grid gap-3">
            {nav.map((item, index) => (
              <li key={item.href}>
                <a
                  ref={index === 0 ? firstLink : undefined}
                  href={`${base}${item.href}`}
                  onClick={(e) => onMenuLink(e, item.href)}
                  className="flex items-start gap-3 font-display text-[clamp(2.75rem,13vw,4.5rem)] leading-[0.95] font-semibold uppercase"
                >
                  <span className="label mt-2 text-accent">{String(index + 1).padStart(2, "0")}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-2 text-fg-muted">
          <a href={`mailto:${site.email}`} className="text-fg">
            {site.email}
          </a>
          <a href={site.whatsapp.url} target="_blank" rel="noreferrer">
            WhatsApp {site.whatsapp.display}
          </a>
          <LocalClock className="label mt-4" />
        </div>
      </div>
    </header>
  )
}
