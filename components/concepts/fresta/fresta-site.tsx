"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { FINE_POINTER_MOTION, REDUCED_MOTION, useMediaQuery } from "@/components/motion/use-media-query"
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap"
import { cn } from "@/lib/utils"
import { chapters, materials, studio, type MaterialId } from "./content"
import { frestaMono, frestaSerif } from "./fonts"
import { rig, smooth } from "./rig"
import { AnnotationLayer } from "./annotations"
import { Outro, Process, Projects } from "./sections"
import styles from "./fresta.module.css"

const FrestaScene = dynamic(() => import("./scene"), { ssr: false })

const SIDES = ["left", "right", "left", "right", "left", "center"] as const

export function FrestaSite() {
  const root = useRef<HTMLDivElement>(null)
  const story = useRef<HTMLElement>(null)
  const sheet = useRef<HTMLSpanElement>(null)
  const readout = useRef<HTMLDivElement>(null)
  const [material, setMaterial] = useState<MaterialId>("carvalho")
  const [active, setActive] = useState(true)
  const wide = useMediaQuery("(min-width: 768px)")
  const reduced = useMediaQuery(REDUCED_MOTION)
  const fine = useMediaQuery(FINE_POINTER_MOTION)

  useEffect(() => {
    rig.material = material
  }, [material])

  useEffect(() => {
    rig.wide = wide
    rig.reduced = reduced
  }, [wide, reduced])

  // Pointer drives the sun in the hero (and the hour readout).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      rig.pointer.x = (e.clientX / innerWidth) * 2 - 1
      rig.pointer.y = 1 - (e.clientY / innerHeight) * 2
      if (readout.current && rig.story < 0.8) {
        const minutes = Math.round(((rig.pointer.x + 1) / 2) * 600 + 7 * 60)
        readout.current.dataset.hour = `${String(Math.floor(minutes / 60)).padStart(2, "0")}h${String(minutes % 60).padStart(2, "0")}`
        const hour = readout.current.querySelector("[data-hour]")
        if (hour) hour.textContent = `Sol · ${readout.current.dataset.hour}`
      }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  useGSAP(
    () => {
      const track = story.current
      if (!track || !root.current) return
      const rootEl = root.current
      const setSheet = (n: string) => {
        if (sheet.current && sheet.current.textContent !== n) sheet.current.textContent = n
      }

      // Night inks only over the 3D: off as soon as the solid sections reach the header.
      let overSolid = false
      ScrollTrigger.create({
        trigger: "#projetos",
        start: "top 80px",
        endTrigger: "#processo",
        end: "bottom 80px",
        onToggle: (self) => {
          overSolid = self.isActive
          rootEl.dataset.night = String(!overSolid && rig.outro === 0 && smooth(4.3, 5, rig.story) > 0.5)
        },
      })

      // 3D story: one number, 0..5, from the scroll position over the chapter blocks.
      const blocks = gsap.utils.toArray<HTMLElement>("[data-chapter]", track)
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        onUpdate(self) {
          const block = blocks[1]?.offsetHeight || innerHeight
          const raw = Math.min(chapters.length - 1, (self.progress * (track.offsetHeight - innerHeight)) / block)
          rig.story = rig.reduced ? Math.round(raw) : raw
          rootEl.dataset.night = String(smooth(4.3, 5, rig.story) > 0.5 && rig.outro === 0 && !overSolid)
          setSheet(chapters[Math.min(chapters.length - 1, Math.round(raw))].sheet)
          if (readout.current) readout.current.style.opacity = rig.story < 0.8 ? "1" : "0"
        },
      })

      // Sheet number for the solid sections and the closing.
      for (const [id, n] of [["projetos", "07"], ["processo", "08"], ["contato", "09"]] as const) {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setSheet(n),
          onEnterBack: () => setSheet(n),
        })
      }

      // Pause the 3D while the solid sections fully cover it.
      ScrollTrigger.create({
        trigger: "#projetos",
        endTrigger: "#processo",
        start: "top top",
        end: "bottom bottom",
        onToggle: (self) => setActive(!self.isActive),
      })

      // Closing: the house returns as a floor plan while the contact section comes up.
      ScrollTrigger.create({
        trigger: "#contato",
        start: "top bottom",
        end: "top 10%",
        onUpdate: (self) => {
          rig.outro = self.progress
          if (self.progress > 0) rootEl.dataset.night = "false"
        },
      })

      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Chapter panels: rise in, then leave.
        for (const [i, block] of blocks.entries()) {
          const panel = block.querySelector("[data-panel]")
          if (!panel) continue
          if (i > 0) gsap.fromTo(panel, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: block, start: "top 85%", end: "top 35%", scrub: true } })
          gsap.to(panel, { autoAlpha: 0, y: -40, ease: "power1.in", immediateRender: false, scrollTrigger: { trigger: block, start: "bottom 80%", end: "bottom 35%", scrub: true } })
        }
        // Manifesto (chapter 02): words fill with ink as you read.
        const manifesto = track.querySelector("[data-fill]")
        if (manifesto) {
          const split = SplitText.create(manifesto, { type: "words" })
          gsap.fromTo(split.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: manifesto, start: "top 78%", end: "bottom 42%", scrub: true } })
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div
      ref={root}
      data-site="fresta"
      data-night="false"
      data-cursor={fine ? "on" : "off"}
      className={cn(styles.root, frestaSerif.variable, frestaMono.variable)}
    >
      <FrestaScene active={active} material={material} wide={wide} />
      <div className={styles.grid} aria-hidden="true" />
      <AnnotationLayer material={material} />

      <header className={styles.header}>
        <a href="#topo" className={styles.wordmark} translate="no">
          {studio.name}
        </a>
        <nav className={cn(styles.nav, styles.mono)} aria-label="Seções">
          <a href="#projetos">Projetos</a>
          <a href="#processo">Processo</a>
          <a href="#contato">Contato</a>
        </nav>
        <div className={cn(styles.headerRight, styles.mono)}>
          <span className={styles.hideSm}>{studio.tagline}</span>
          <span>
            Folha <span ref={sheet} className={styles.sheet}>01</span> / 09
          </span>
        </div>
      </header>

      <div ref={readout} className={cn(styles.readout, styles.mono)} aria-hidden="true">
        <span data-hour="">Sol · 14h20</span>
        <span>{studio.coords}</span>
        <span>Escala 1:200</span>
      </div>

      {!reduced && <Intro />}
      {fine && <Crosshair />}

      <main id="topo">
        <section ref={story} aria-label="A casa, capítulo a capítulo">
          {chapters.map((ch, i) => (
            <div key={ch.id} data-chapter={i} className={styles.chapter}>
              <div data-panel="" data-side={SIDES[i]} className={styles.panel}>
                <p className={cn(styles.kicker, styles.mono)}>{ch.kicker}</p>
                {i === 0 ? (
                  <h1 className={styles.title}>
                    {ch.title[0]}
                    <br />
                    {ch.title[1]} <em>{ch.title[2]}</em>
                  </h1>
                ) : (
                  <h2 className={styles.title}>
                    {ch.title.map((line, j) => (
                      <span key={j} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                )}
                {ch.text && (
                  <p className={styles.lead} data-fill={ch.id === "olhar" ? "" : undefined}>
                    {ch.text}
                  </p>
                )}

                {i === 0 && (
                  <>
                    <div className="mt-10 flex flex-wrap items-center gap-6">
                      <a href="#contato" className={styles.cta}>
                        Agendar uma conversa
                      </a>
                      <a href="#projetos" className={cn(styles.ghost, styles.mono)}>
                        Ver projetos ↓
                      </a>
                    </div>
                    {"hint" in ch && <p className={cn(styles.hint, styles.mono)}>{ch.hint}</p>}
                  </>
                )}

                {"services" in ch && (
                  <ul className={styles.services}>
                    {ch.services.map((s) => (
                      <li key={s.n}>
                        <span className={cn(styles.mono, "pt-2 text-[var(--accent)]")}>{s.n}</span>
                        <b>{s.name}</b>
                        <span>{s.text}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {ch.id === "materia" && (
                  <div className={styles.swatches} role="group" aria-label="Acabamento da bancada e da parede">
                    {materials.map((mt) => (
                      <button key={mt.id} type="button" className={styles.swatch} aria-pressed={material === mt.id} onClick={() => setMaterial(mt.id)}>
                        <span className={styles.chip} style={{ background: mt.swatch }} />
                        <span>
                          <span className={cn(styles.swatchName, "block")}>{mt.name}</span>
                          <span className={cn(styles.swatchSpec, "block")}>{mt.spec}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>

        <Projects />
        <Process />
        <Outro />
      </main>
    </div>
  )
}

/** Opening: the ground-floor plan draws itself in ink, then the walls rise in 3D (rig.intro). Once per session. */
function Intro() {
  const ref = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      if (sessionStorage.getItem("fresta-intro")) {
        rig.intro = 1
        setDone(true)
        return
      }
      rig.intro = 0
      const paths = el.querySelectorAll<SVGPathElement>("path, line, rect")
      paths.forEach((p) => {
        const len = p.getTotalLength()
        p.style.strokeDasharray = `${len}`
        p.style.strokeDashoffset = `${len}`
      })
      gsap
        .timeline({
          onComplete: () => {
            sessionStorage.setItem("fresta-intro", "1")
            setDone(true)
          },
        })
        .to(paths, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut", stagger: 0.04 })
        .from("[data-intro-meta]", { autoAlpha: 0, y: 10, duration: 0.6 }, 0.3)
        .to(el, { autoAlpha: 0, duration: 0.7, ease: "power2.out" }, "+=0.15")
        .to(rig, { intro: 1, duration: 1.6, ease: "expo.out" }, "<")
      return () => {
        rig.intro = 1
      }
    },
    { scope: ref },
  )

  if (done) return null

  return (
    <div ref={ref} className={styles.intro} aria-hidden="true">
      {/* Ground floor of the model, from above (x -8..6, z -6..5), 30 px per metre. */}
      <svg viewBox="-260 -200 460 360">
        <rect className={styles.introPath} x={-240} y={-180} width={420} height={330} />
        <path className={styles.introPath} d="M-240 150 H-165 M135 150 H180 V60 M180 -60 V-180" />
        <path className={styles.introPath} d="M-60 -180 V-60 M-213 99 V-30 M-213 99 H-180" />
        <path className={styles.introPath} d="M-150 -165 H0 M-160 -117 H-62 M-20 -165 H140" />
        <rect className={styles.introPath} x={-160} y={-117} width={99} height={33} />
        <rect className={styles.introPath} x={-30} y={15} width={102} height={30} />
        <rect className={styles.introPath} x={-150} y={27} width={72} height={30} />
        <line className={styles.introPath} x1={-240} y1={185} x2={180} y2={185} />
      </svg>
      <div className={cn(styles.introMeta, styles.mono)} data-intro-meta="">
        <span>Fresta</span>
        <span>Planta · Térreo</span>
        <span>1:200</span>
      </div>
    </div>
  )
}

/** Technical crosshair with live coordinates. Turns terracotta over anything clickable. */
function Crosshair() {
  const ref = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const x = gsap.quickTo(el, "x", { duration: 0.18, ease: "power3.out" })
    const y = gsap.quickTo(el, "y", { duration: 0.18, ease: "power3.out" })
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      el.dataset.visible = "true"
      x(e.clientX)
      y(e.clientY)
      if (label.current) label.current.textContent = `X ${String(Math.round(e.clientX)).padStart(4, "0")} · Y ${String(Math.round(e.clientY)).padStart(4, "0")}`
    }
    const onOver = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null
      el.dataset.hover = String(!!t?.closest("a, button"))
    }
    const onLeave = () => (el.dataset.visible = "false")
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerover", onOver, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerover", onOver)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div ref={ref} className={styles.cross} data-visible="false" aria-hidden="true">
      <span ref={label} className={styles.crossLabel} />
    </div>
  )
}
