"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLenis } from "lenis/react"
import { REDUCED_MOTION, useMediaQuery } from "@/components/motion/use-media-query"
import { contact, home, whatsappLink } from "@/lib/content"
import { cases, concepts, projectHref, type Project } from "@/lib/projects"
import { cn } from "@/lib/utils"
import { drawConcept, readFonts } from "./concept-art"
import type { GalleryScene, SceneItem } from "./gallery-scene"
import { LanyardBadge } from "./lanyard-badge"
import { StaticGallery } from "./static-gallery"
import { TL, clamp, mix, outCubic, smooth, span } from "./timeline"
import styles from "./home.module.css"

/** Grid order: the two real cases, then the four concepts. */
const gallery: Project[] = [...cases, ...concepts]
/** Ribbon-only extras: case stills, so the ribbon reads longer than the grid. */
const extras = cases.flatMap((c) => (c.media ? [{ kind: "image" as const, src: c.media.still }] : []))

const ENTRANCE_EASE = "cubic-bezier(.2,.8,.2,1)"
const GRID_P = 0.965

type Phase = "hero" | "dive" | "ribbon" | "grid"
const phaseOf = (p: number): Phase => (p < 0.02 ? "hero" : p < 0.18 ? "dive" : p < TL.grid ? "ribbon" : "grid")
const chapterOf = (p: number) => (p < 0.02 ? 0 : p < 0.2 ? 1 : p < 0.8 ? 2 : 3)

export function HomeExperience() {
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [webglFailed, setWebglFailed] = useState(false)
  if (reduced || webglFailed) return <StaticGallery />
  return <Stage onFail={() => setWebglFailed(true)} />
}

function Stage({ onFail }: { onFail: () => void }) {
  const failRef = useRef(onFail)
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ticketRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const [hovered, setHovered] = useState<number | null>(null)

  const scrollToProgress = useCallback(
    (pp: number, duration = 2.4) => {
      const track = trackRef.current
      if (!track) return
      const y = track.offsetTop + pp * (track.offsetHeight - window.innerHeight)
      if (lenis) lenis.scrollTo(y, { duration, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2) })
      else window.scrollTo({ top: y, behavior: "smooth" })
    },
    [lenis],
  )

  /* ---------- scene + scroll loop ---------- */
  useEffect(() => {
    const stage = stageRef.current
    const track = trackRef.current
    const canvas = canvasRef.current
    if (!stage || !track || !canvas) return
    const q = (k: string) => stage.querySelector<HTMLElement>(`[data-el="${k}"]`)!
    const el = {
      wordmark: q("wordmark"),
      script: q("script"),
      badge: q("badge"),
      l1: q("l1"),
      l2: q("l2"),
      cap: q("cap"),
      rule: q("rule"),
      progress: q("progress"),
      bottom: q("bottom"),
    }
    const chapters = [...stage.querySelectorAll<HTMLElement>("[data-chapter]")]
    const links = [...stage.querySelectorAll<HTMLElement>("[data-link]")]

    let scene: GalleryScene | null = null
    let disposed = false
    let raf = 0
    let running = false
    let p = 0
    let target = 0
    let lastP = -1
    let phase: Phase | "" = ""
    let chapter = -1
    let tpx = 0
    let tpy = 0
    let px = 0
    let py = 0
    const t0 = performance.now()

    const readScroll = () => {
      const r = track.getBoundingClientRect()
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
    }

    const applyDom = (pp: number) => {
      const k = outCubic(span(pp, TL.heroOut))
      el.wordmark.style.transform = `translate3d(0,${-k * 70}px,0)`
      el.wordmark.style.opacity = String(1 - k)
      el.script.style.opacity = String(clamp(1 - k * 1.6))
      el.badge.style.transform = `translate3d(0,${-115 * k}%,0) rotate(${-6 * k}deg)`
      el.badge.style.opacity = String(1 - k)

      // The two headline lines run past each other like trains.
      const rise = 1 - outCubic(span(pp, TL.rise))
      const run = mix(-50, 76, span(pp, TL.run))
      const lineA = String(Math.min(span(pp, [0.15, 0.21]), 1 - span(pp, [0.64, 0.72])))
      el.l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`
      el.l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`
      el.l1.style.opacity = el.l2.style.opacity = lineA
      el.cap.style.opacity = String(Math.min(span(pp, [0.18, 0.24]), 1 - span(pp, TL.caption)))
      el.cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`
      el.rule.style.transform = `scaleX(${smooth(span(pp, TL.rule))})`
      el.progress.style.transform = `scaleX(${pp})`
      el.bottom.style.opacity = String(Math.min(span(pp, [0.2, 0.26]), 1 - span(pp, [0.78, 0.84])))

      const ph = phaseOf(pp)
      if (ph !== phase) {
        phase = ph
        stage.dataset.phase = ph
      }
      const ch = chapterOf(pp)
      if (ch !== chapter) {
        chapter = ch
        chapters.forEach((c, i) => c.toggleAttribute("data-on", i === ch))
      }
    }

    const placeLinks = () => {
      if (!scene) return
      const n = scene.gridCount()
      links.forEach((a, i) => {
        if (i >= n) return
        const r = scene!.gridRect(i)
        a.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`
      })
    }

    const resize = () => {
      if (!scene) return
      scene.resize(stage.clientWidth, stage.clientHeight)
      placeLinks()
      lastP = -1
    }

    const frame = () => {
      raf = requestAnimationFrame(frame)
      readScroll()
      p += (target - p) * 0.14
      if (Math.abs(target - p) < 0.00005) p = target
      px += (tpx - px) * 0.06
      py += (tpy - py) * 0.06
      if (p !== lastP) {
        applyDom(p)
        lastP = p
      }
      if (phase === "hero" || phase === "dive") {
        stage.style.setProperty("--mx", `${(px * 0.5 + 0.5) * 100}%`)
        stage.style.setProperty("--my", `${(py * 0.5 + 0.5) * 100}%`)
      }
      scene?.render(p, (performance.now() - t0) / 1000, px, py)
    }

    const setRunning = (on: boolean) => {
      if (on === running) return
      running = on
      scene?.setActive(on)
      if (on) raf = requestAnimationFrame(frame)
      else cancelAnimationFrame(raf)
    }

    const onPointer = (e: PointerEvent) => {
      tpx = (e.clientX / window.innerWidth) * 2 - 1
      tpy = (e.clientY / window.innerHeight) * 2 - 1
    }

    // Render only while the stage is on screen and the tab is visible.
    let onScreen = true
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      setRunning(onScreen && !document.hidden)
    })
    const onVisibility = () => setRunning(onScreen && !document.hidden)
    const ro = new ResizeObserver(resize)

    readScroll()
    p = target
    applyDom(p)

    // three.js loads after first paint; the hero chrome is already HTML.
    ;(async () => {
      const [{ createGalleryScene }] = await Promise.all([import("./gallery-scene"), document.fonts.ready])
      if (disposed) return
      const fonts = readFonts()
      const items: SceneItem[] = [
        ...gallery.map<SceneItem>((pr) =>
          pr.media
            ? { kind: "video", src: pr.media.video, poster: pr.media.poster }
            : { kind: "canvas", canvas: drawConcept(pr.concept!.style, fonts) },
        ),
        ...extras,
      ]
      try {
        // The phone beside the laptop shows the same case as the laptop screen, in its mobile layout.
        const lead = gallery[0].media
        const phone = lead ? { src: lead.mobileVideo, poster: lead.mobilePoster } : undefined
        scene = createGalleryScene(canvas, items, { reduced: false, phone })
      } catch {
        failRef.current()
        return
      }
      resize()
      ro.observe(stage)
      io.observe(track)
      document.addEventListener("visibilitychange", onVisibility)
      setRunning(true)
    })()

    window.addEventListener("pointermove", onPointer, { passive: true })

    return () => {
      disposed = true
      setRunning(false)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pointermove", onPointer)
      scene?.dispose()
    }
  }, [])

  /* ---------- entrance (once): tags drop, wordmark rises, script writes on, badge drops in ---------- */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const anims: Animation[] = []
    let started = false
    const run = () => {
      if (started) return
      started = true
      const get = (k: string) => [...stage.querySelectorAll<HTMLElement>(`[data-in="${k}"]`)]
      // Once an entrance ends, hand the element back to CSS (so hover transforms work again).
      const go = (node: HTMLElement, frames: Keyframe[], o: KeyframeAnimationOptions) => {
        const a = node.animate(frames, { fill: "both", easing: ENTRANCE_EASE, ...o })
        anims.push(a)
        a.finished
          .then(() => {
            node.classList.remove(styles.pre)
            a.cancel()
          })
          .catch(() => {})
        return a
      }
      get("tag").forEach((t, i) =>
        go(t, [{ opacity: 0, transform: "translateY(-40px) rotate(-4deg)" }, { opacity: 1, transform: "none" }], {
          duration: 700,
          delay: 120 + i * 80,
          easing: "cubic-bezier(.3,1.5,.5,1)",
        }),
      )
      get("wordmark").forEach((w) =>
        go(
          w,
          [
            { opacity: 0, transform: "translateY(60px)", clipPath: "inset(100% 0 0 0)" },
            { opacity: 1, transform: "none", clipPath: "inset(0 0 -20% 0)" },
          ],
          { duration: 1100, delay: 260 },
        ),
      )
      get("script").forEach((s) =>
        go(s, [{ opacity: 0, clipPath: "inset(-30% 100% -30% 0)" }, { opacity: 1, clipPath: "inset(-30% -5% -30% 0)" }], {
          duration: 900,
          delay: 1250,
          easing: "cubic-bezier(.5,0,.3,1)",
        }),
      )
      get("hint").forEach((h) => go(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1800 }))
      get("badge").forEach((b) => {
        const drop = go(
          b,
          [
            { opacity: 0, transform: "translateY(-120%) rotate(8deg)" },
            { opacity: 1, transform: "translateY(0) rotate(-3deg)", offset: 0.6 },
            { transform: "rotate(1.6deg)", offset: 0.8 },
            { opacity: 1, transform: "rotate(0)" },
          ],
          { duration: 1500, delay: 700 },
        )
        // Idle sway once it has settled on its strap.
        drop.finished
          .then(() => {
            if (!started) return
            anims.push(
              b.animate([{ transform: "rotate(-1.1deg)" }, { transform: "rotate(1.1deg)" }], {
                duration: 3200,
                iterations: Infinity,
                direction: "alternate",
                easing: "ease-in-out",
              }),
            )
          })
          .catch(() => {})
      })
    }

    // Start when fonts are in, capped at 2.5 s; a 4 s failsafe guarantees nothing stays hidden.
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(run))
    const failsafe = setTimeout(run, 4000)

    // Hover swing layers on top of the sway.
    const hit = stage.querySelector<HTMLElement>('[data-el="badge-hit"]')
    const badge = stage.querySelector<HTMLElement>('[data-in="badge"]')
    const swing = () => {
      if (stage.dataset.phase !== "hero" || !badge) return
      badge.animate(
        [{ transform: "rotate(0)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(4deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(0)" }],
        { duration: 1400, easing: "ease-out", composite: "add" },
      )
    }
    hit?.addEventListener("pointerenter", swing)

    return () => {
      clearTimeout(failsafe)
      hit?.removeEventListener("pointerenter", swing)
      anims.forEach((a) => a.cancel())
    }
  }, [])

  /* ---------- ticket drops in like a hung tag whenever its project changes ---------- */
  useEffect(() => {
    const t = ticketRef.current
    if (!t || stageRef.current?.dataset.phase !== "grid") return
    const a = t.animate(
      [
        { opacity: 0, transform: "translateY(-40px) rotate(-5deg)" },
        { opacity: 1, transform: "translateY(5px) rotate(1deg)", offset: 0.7 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700, easing: ENTRANCE_EASE },
    )
    return () => a.cancel()
  }, [hovered])

  const shown = hovered === null ? null : gallery[hovered]

  return (
    <section ref={trackRef} id="inicio" aria-labelledby="home-title" className={styles.track}>
      {/* Anchor target for #projetos: the scroll position where the grid has landed. */}
      <span id="projetos" aria-hidden="true" className="absolute left-0" style={{ top: `calc(${GRID_P} * 800svh)` }} />
      <div ref={stageRef} data-phase="hero" className={styles.stage}>
        <div className={styles.studio} aria-hidden="true" />

        <h1 id="home-title" className="sr-only">
          Gustavo Vinicius — {home.headline.join(" ").toLowerCase()}. {home.caption}
        </h1>

        <div data-el="wordmark" className={styles.wordmark} aria-hidden="true">
          <Wordmark />
        </div>

        <div data-el="l1" className={cn(styles.line, styles.l1)} aria-hidden="true">
          <span>{home.headline[0]}</span>
        </div>
        <div data-el="l2" className={cn(styles.line, styles.l2)} aria-hidden="true">
          <span>{home.headline[1]}</span>
        </div>
        <p data-el="cap" className={styles.caption} aria-hidden="true">
          {home.caption}
        </p>
        <div data-el="rule" className={styles.rule} aria-hidden="true" />

        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

        <div data-el="script" className={styles.script} aria-hidden="true">
          <p data-in="script" className={styles.pre}>
            {home.script}
          </p>
        </div>

        <LanyardBadge />

        <nav aria-label="Principal" className={styles.ui}>
          <button type="button" data-in="tag" data-spot="" className={cn("spot", styles.tag, styles.t1, styles.pre)} onClick={() => scrollToProgress(0)}>
            {home.tags.top}
          </button>
          <button type="button" data-in="tag" data-spot="" className={cn("spot", styles.tag, styles.t2, styles.pre)} onClick={() => scrollToProgress(GRID_P)}>
            {home.tags.work}
          </button>
          <a href="#planos" data-in="tag" data-spot="" className={cn("spot", styles.tag, styles.t5, styles.pre)}>
            {home.tags.plans}
          </a>
          <a href="#contato" data-in="tag" data-spot="" className={cn("spot", styles.tag, styles.t3, styles.pre)}>
            {home.tags.contact}
          </a>
          <a
            href={whatsappLink(contact.whatsappMessage)}
            target="_blank"
            rel="noreferrer"
            data-in="tag" data-spot=""
            className={cn("spot", styles.tag, styles.t4, styles.pre)}
          >
            {home.tags.talk}
          </a>
          <button type="button" className={styles.logo} onClick={() => scrollToProgress(0)} translate="no" tabIndex={-1}>
            {home.logo}
          </button>
        </nav>

        <div data-in="hint" className={cn(styles.hint, styles.pre)} aria-hidden="true">
          <span>{home.hint}</span>
          <i />
        </div>

        <div className={styles.chapters} aria-hidden="true">
          <ol>
            {home.chapters.map((c, i) => (
              <li key={c} data-chapter={i}>
                <span>0{i + 1}</span>
                {c}
              </li>
            ))}
          </ol>
          <div className={styles.progress}>
            <i data-el="progress" />
          </div>
        </div>

        <p data-el="bottom" className={styles.bottomText}>
          {home.bottomText}
        </p>

        <div ref={ticketRef} className={styles.ticket} aria-hidden="true">
          <span className={styles.hole} />
          <span className={styles.hole} />
          <span className={styles.hole} />
          <span className={styles.hole} />
          <h3 translate="no">{shown ? shown.name : home.galleryLabel}</h3>
          <ul>
            {shown ? (
              <>
                <li>
                  <span>Tipo</span>
                  {shown.kind === "case" ? "Case real" : "Conceito"}
                </li>
                <li>
                  <span>Nicho</span>
                  {shown.niche.label}
                </li>
                <li>
                  <span>Nº</span>
                  {String((hovered ?? 0) + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}
                </li>
              </>
            ) : (
              <>
                <li>
                  <span>Cases</span>
                  {String(cases.length).padStart(2, "0")}
                </li>
                <li>
                  <span>Conceitos</span>
                  {String(concepts.length).padStart(2, "0")}
                </li>
                <li>
                  <span>Dica</span>
                  Passe o mouse num site
                </li>
              </>
            )}
          </ul>
        </div>

        <ul className={styles.links} aria-label="Projetos">
          {gallery.map((pr, i) => (
            <li key={pr.slug}>
              <a
                data-link={i}
                href={projectHref(pr)}
                className={styles.link}
                data-cursor={pr.kind === "case" ? home.caseCta : home.conceptCta}
                aria-label={`${pr.name}: ${pr.kind === "case" ? "case" : "conceito"} de ${pr.niche.label.toLowerCase()}`}
                onPointerEnter={() => setHovered(i)}
                onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                onFocus={() => {
                  setHovered(i)
                  if (stageRef.current?.dataset.phase !== "grid") scrollToProgress(GRID_P, 1.6)
                }}
                onBlur={() => setHovered((h) => (h === i ? null : h))}
              >
                <span className={styles.linkCaption} aria-hidden="true">
                  <b translate="no">{pr.name}</b>
                  <span>{pr.kind === "case" ? "Case" : "Conceito"}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Giant name, stretched to the width; it melts into the dark at its feet. */
export function Wordmark({ pre = true }: { pre?: boolean }) {
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="none" data-in="wordmark" className={pre ? styles.pre : undefined}>
      <defs>
        <linearGradient id="wm-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#ededef" stopOpacity=".9" />
          <stop offset="1" stopColor="#8a8a93" stopOpacity=".12" />
        </linearGradient>
      </defs>
      <text x="14" y="222" textLength="1412" lengthAdjust="spacingAndGlyphs" fill="url(#wm-fill)">
        {home.wordmark}
      </text>
    </svg>
  )
}
