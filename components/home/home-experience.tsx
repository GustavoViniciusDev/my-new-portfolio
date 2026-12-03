"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useLenis } from "lenis/react"
import { REDUCED_MOTION, useMediaQuery } from "@/components/motion/use-media-query"
import { home } from "@/lib/content"
import { cases, concepts, projectHref, type Project } from "@/lib/projects"
import { cn } from "@/lib/utils"
import { drawConcept, readFonts } from "./concept-art"
import type { GalleryScene, SceneItem } from "./gallery-scene"
import { StaticGallery } from "./static-gallery"
import { TL, clamp, inOutCubic, mix, outCubic, smooth, span } from "./timeline"
import styles from "./home.module.css"

/** Projects precede the extra stills on the ribbon. */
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
      l1: q("l1"),
      l2: q("l2"),
      cap: q("cap"),
      rule: q("rule"),
      progress: q("progress"),
      bottom: q("bottom"),
      veil: q("veil"),
      ring: q("ring"),
      solid: q("solid"),
      glow: q("glow"),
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
    let gx = 9
    let gy = 9
    const t0 = performance.now()

    /* ---------- drag physics for the devices: springs toward the drag target, back to rest on release ---------- */
    // Each axis is a damped spring; the phone is lighter and bouncier than the laptop, so they move apart.
    const springs = {
      ly: { x: 0, v: 0, k: 38, c: 7 },
      lx: { x: 0, v: 0, k: 38, c: 7 },
      py: { x: 0, v: 0, k: 70, c: 6.5 },
      px: { x: 0, v: 0, k: 70, c: 6.5 },
    }
    const aim = { yaw: 0, pitch: 0 }
    let drag: { id: number; x: number; y: number; touch: boolean } | null = null
    let lastT = t0
    const stepSprings = (dt: number) => {
      const goals: Record<keyof typeof springs, number> = { ly: aim.yaw, lx: aim.pitch, py: aim.yaw * 1.25, px: aim.pitch * 1.25 }
      for (const key of Object.keys(springs) as (keyof typeof springs)[]) {
        const sp = springs[key]
        // Semi-implicit Euler, sub-stepped so a slow frame can't blow the spring up.
        for (let i = 0, n = Math.ceil(dt / 0.008), h = dt / n; i < n; i++) {
          sp.v += (-sp.k * (sp.x - goals[key]) - sp.c * sp.v) * h
          sp.x += sp.v * h
        }
      }
      scene?.setSpin(springs.ly.x, springs.lx.x, springs.py.x, springs.px.x)
    }
    const interactive = (t: EventTarget | null) => !!(t as Element | null)?.closest?.("a,button")
    const onDown = (e: PointerEvent) => {
      if (phase !== "hero" || interactive(e.target) || e.button > 0) return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse" }
      stage.dataset.dragging = ""
    }
    const onDragMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = (e.clientX - drag.x) / window.innerWidth
      const dy = (e.clientY - drag.y) / window.innerHeight
      aim.yaw = clamp(dx * 2.6, -1.1, 1.1)
      // On touch, vertical movement belongs to page scrolling.
      aim.pitch = drag.touch ? 0 : clamp(dy * 1.2, -0.45, 0.45)
    }
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      drag = null
      aim.yaw = aim.pitch = 0
      delete stage.dataset.dragging
    }
    stage.addEventListener("pointerdown", onDown)
    window.addEventListener("pointermove", onDragMove, { passive: true })
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)

    // Track geometry is cached on resize, so the per-frame read is scrollY only (no forced layout).
    // Mobile toolbars grow and shrink the viewport during the first swipe. Treat those as noise: the
    // scroll math keeps the tallest height seen at this width, so p never jumps under the finger.
    let trackTop = 0
    let trackRun = 1
    let viewW = 0
    let viewH = 0
    const measure = () => {
      if (window.innerWidth !== viewW) {
        viewW = window.innerWidth
        viewH = window.innerHeight
      } else viewH = Math.max(viewH, window.innerHeight)
      let y = 0
      for (let n: HTMLElement | null = track; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop
      trackTop = y
      trackRun = Math.max(1, track.offsetHeight - viewH)
    }
    const readScroll = () => {
      target = clamp((window.scrollY - trackTop) / trackRun)
    }

    const applyDom = (pp: number) => {
      const k = outCubic(span(pp, TL.heroOut))
      el.wordmark.style.transform = `translate3d(0,${-k * 70}px,0)`
      el.wordmark.style.opacity = String(1 - k)
      el.script.style.opacity = String(clamp(1 - k * 1.6))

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

      // One continuous move: the camera pushes into the screen, the iris closes before the video is
      // blown up past its resolution, and opens again on the headline. No cut, no zoomed pixels.
      // Composited only (transform + opacity): a soft vignette tightens around the screen, goes black for
      // a beat, then rushes outward past the edges while the view settles from a slight zoom.
      const close = inOutCubic(span(pp, TL.irisClose))
      const open = smooth(span(pp, TL.irisOpen))
      const opening = open > 0
      const ring = opening ? mix(0.55, 3.4, outCubic(open)) : mix(2.8, 0.55, close)
      const dark = opening ? 1 - smooth(clamp(open / 0.4)) : smooth(clamp((close - 0.5) / 0.5))
      el.ring.style.transform = `translate(-50%,-50%) scale(${ring})`
      el.solid.style.opacity = String(dark)
      el.veil.style.visibility = open >= 1 || (!opening && close <= 0) ? "hidden" : "visible"
      canvas.style.transform = opening ? `scale(${mix(1.12, 1, outCubic(open))})` : `scale(${1 + close * 0.12})`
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

    // The canvas is sized to the large viewport (100lvh), so a toolbar sliding away changes nothing
    // here; only a real resize reallocates the WebGL buffers.
    let sceneW = 0
    let sceneH = 0
    const resize = () => {
      measure()
      if (!scene) return
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === sceneW && h === sceneH) return
      sceneW = w
      sceneH = h
      scene.resize(w, h)
      placeLinks()
      lastP = -1
    }

    const frame = () => {
      raf = requestAnimationFrame(frame)
      readScroll()
      p += (target - p) * 0.24
      if (Math.abs(target - p) < 0.00005) p = target
      px += (tpx - px) * 0.06
      py += (tpy - py) * 0.06
      const moved = p !== lastP
      if (moved) {
        applyDom(p)
        lastP = p
      }
      // Cursor light: a composited transform on one small layer, never a repaint of the stage.
      if ((phase === "hero" || phase === "dive") && (Math.abs(px - gx) > 0.0005 || Math.abs(py - gy) > 0.0005)) {
        gx = px
        gy = py
        el.glow.style.transform = `translate3d(${px * 50}vw,${py * 50}svh,0)`
      }
      const now = performance.now()
      stepSprings(Math.min(0.05, (now - lastT) / 1000))
      lastT = now
      // Busy = something the user drives is still moving; otherwise the scene may drop to 30 fps.
      const springing = Object.values(springs).some((sp) => Math.abs(sp.x) + Math.abs(sp.v) > 1e-4)
      const pointing = Math.abs(tpx - px) + Math.abs(tpy - py) > 0.002
      scene?.render(p, (now - t0) / 1000, px, py, moved || !!drag || springing || pointing)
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

    measure()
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
            : pr.image
              ? { kind: "image", src: pr.image.desktop }
              : { kind: "canvas", canvas: drawConcept(pr.concept!.style, fonts) },
        ),
        ...extras,
      ]
      try {
        // Each visit, the laptop and the phone beside it play a random project (the same one, in its
        // desktop and mobile layouts).
        const withMedia = gallery.flatMap((pr, i) => (pr.media ? [i] : []))
        const lead = withMedia[Math.floor(Math.random() * withMedia.length)] ?? 0
        const media = gallery[lead].media
        const phone = media ? { src: media.mobileVideo, poster: media.mobilePoster } : undefined
        scene = createGalleryScene(canvas, items, { reduced: false, phone, lead, projectCount: gallery.length })
      } catch {
        failRef.current()
        return
      }
      resize()
      ro.observe(canvas)
      io.observe(track)
      document.addEventListener("visibilitychange", onVisibility)
      setRunning(true)
    })()

    window.addEventListener("pointermove", onPointer, { passive: true })
    window.addEventListener("resize", measure, { passive: true })

    return () => {
      window.removeEventListener("resize", measure)
      disposed = true
      setRunning(false)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pointermove", onPointer)
      stage.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointermove", onDragMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      scene?.dispose()
    }
  }, [])

  /* ---------- entrance (once): wordmark rises, script writes on ---------- */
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
    }

    // Start when fonts are in, capped at 2.5 s; a 4 s failsafe guarantees nothing stays hidden.
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(run))
    const failsafe = setTimeout(run, 4000)

    return () => {
      clearTimeout(failsafe)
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
      <span id="projetos" aria-hidden="true" className="absolute left-0" style={{ top: `calc(${GRID_P} * (var(--track-h) - 100svh))` }} />
      {/* Tells the backdrop when the opaque stage stops covering the screen. */}
      <span data-cover-end aria-hidden="true" className="absolute bottom-0 left-0 h-px w-px" />
      <div ref={stageRef} data-phase="hero" className={styles.stage}>
        <div className={styles.studio} aria-hidden="true" />
        <div data-el="glow" className={styles.glow} aria-hidden="true" />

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
        {/* Iris for the one-shot move into the screen (plano-sequência): closes on the device, opens on the headline. */}
        <div data-el="veil" className={styles.veil} aria-hidden="true">
          <div data-el="ring" className={styles.veilRing} />
          <div data-el="solid" className={styles.veilSolid} />
        </div>

        <div data-el="script" className={styles.script} aria-hidden="true">
          <p data-in="script" className={styles.pre}>
            {home.script}
          </p>
        </div>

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
