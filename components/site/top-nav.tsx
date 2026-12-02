"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { contact, home, whatsappLink } from "@/lib/content"
import { cn } from "@/lib/utils"
import styles from "./top-nav.module.css"

const links = [
  { id: "inicio", href: "#inicio", label: home.tags.top },
  { id: "projetos", href: "#projetos", label: home.tags.work },
  { id: "planos", href: "#planos", label: home.tags.plans },
  { id: "contato", href: "#contato", label: home.tags.contact },
] as const

type Id = (typeof links)[number]["id"]

/**
 * One floating bar for the whole page: monogram, the four sections as a segmented control, and the CTA.
 * A paper pill slides under the current section (or the hovered one). Solid fill, no backdrop blur:
 * blur over the moving WebGL stage would be recomputed every frame.
 */
export function TopNav() {
  const [active, setActive] = useState<Id>("inicio")
  const [hover, setHover] = useState<Id | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const pillRef = useRef<HTMLLIElement>(null)

  /* Current section: the home stage reports its phase; the sections after it are observed. */
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>("[data-phase]")
    const visible = new Map<string, boolean>()
    const pick = () => {
      if (visible.get("contato")) return setActive("contato")
      if (visible.get("planos")) return setActive("planos")
      const phase = stage?.dataset.phase
      if (visible.get("inicio") || phase) setActive(phase === "grid" ? "projetos" : "inicio")
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting)
        pick()
      },
      // A section counts once it reaches the middle band of the screen.
      { rootMargin: "-45% 0px -45% 0px" },
    )
    for (const id of ["inicio", "planos", "contato"]) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    const mo = stage ? new MutationObserver(pick) : null
    mo?.observe(stage!, { attributes: true, attributeFilter: ["data-phase"] })
    return () => {
      io.disconnect()
      mo?.disconnect()
    }
  }, [])

  /* Slide the pill: transform + width only, measured once per change. */
  const shown = hover ?? active
  useEffect(() => {
    const list = listRef.current
    const pill = pillRef.current
    if (!list || !pill) return
    const place = () => {
      const a = list.querySelector<HTMLElement>(`[data-id="${shown}"]`)
      if (!a) return
      pill.style.width = `${a.offsetWidth}px`
      pill.style.transform = `translate3d(${a.offsetLeft}px,0,0)`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(list)
    return () => ro.disconnect()
  }, [shown])

  return (
    <header className={styles.bar}>
      <nav aria-label="Principal" className={styles.inner}>
        <a href="#inicio" className={styles.mark} aria-label="Gustavo Vinicius, voltar ao início" translate="no">
          GV<i aria-hidden="true" />
        </a>

        <ul ref={listRef} className={styles.links} onPointerLeave={() => setHover(null)}>
          <li ref={pillRef} className={styles.pill} aria-hidden="true" />
          {links.map((l) => (
            <li key={l.id} className={l.id === "inicio" ? styles.hideSm : undefined}>
              <a
                href={l.href}
                data-id={l.id}
                aria-current={active === l.id ? "true" : undefined}
                className={cn(styles.link, shown === l.id && styles.on)}
                onPointerEnter={() => setHover(l.id)}
                onFocus={() => setHover(l.id)}
                onBlur={() => setHover(null)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href={whatsappLink(contact.whatsappMessage)}
          target="_blank"
          rel="noreferrer"
          data-spot=""
          className={cn("spot", styles.cta)}
          aria-label={home.tags.talk}
        >
          <span className={styles.ctaText}>{home.tags.talk}</span>
          <span className={styles.ctaIcon} aria-hidden="true">
            <ArrowUpRight />
          </span>
        </a>
      </nav>
    </header>
  )
}
