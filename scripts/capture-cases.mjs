/**
 * Records the case-study loops shown on the home laptop and the case pages.
 *
 *   npm run capture:cases                     # every case, desktop and phone
 *   npm run capture:cases -- vesuno           # just one
 *   npm run capture:cases -- --only=mobile    # one format (desktop | mobile)
 *
 * Frame-by-frame, not real-time: the page clock (rAF, timers, performance.now) is frozen and
 * advanced exactly 1/30 s per frame, so WebGL and JS motion come out at a perfect 30 fps however
 * slow the machine is. CSS animations run on the browser's own timeline, so their playback rate is
 * scaled to the measured cost of each frame to keep them in step.
 *
 * Output per case (seamless loops):
 *   desktop: public/cases/<slug>/scroll-720p.mp4 + scroll-poster.jpg  (laptop screen, case pages)
 *   mobile:  public/cases/<slug>/scroll-mobile.mp4 + scroll-mobile-poster.jpg  (phone screen)
 * For Solum and Alva, start the portfolio locally or set PORTFOLIO_URL to its origin.
 * Needs ffmpeg on PATH.
 */
import { chromium } from "@playwright/test"
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const FPS = 30
const FORMATS = {
  // 16:10 desktop layout, encoded at the laptop screen's size.
  desktop: { viewport: { width: 1440, height: 900 }, scale: 2, mobile: false, out: { width: 1920, height: 1200 }, crf: 24, file: "scroll-720p" },
  // 19.5:9 phone, the same shape as the phone model's screen.
  mobile: { viewport: { width: 390, height: 844 }, scale: 3, mobile: true, out: { width: 1080, height: 2338 }, crf: 26, file: "scroll-mobile" },
}
const FADE = 0.6 // seconds of crossfade back to the first frame, for a seamless loop

/** distance: px to scroll (capped at the page end). seconds: scroll time. hold: still time at each end. */
const CASES = [
  { slug: "vesuno", url: "https://vesuno.com.br", distance: { desktop: 5200, mobile: 4200 }, seconds: 11, hold: 1.2 },
  { slug: "vitor-hugo", url: "https://vitorhugomagalhaes.vercel.app/", distance: { desktop: 6000, mobile: 6000 }, seconds: 12, hold: 1.2 },
  { slug: "karyven", url: "https://karyven.com", distance: { desktop: 4400, mobile: 3800 }, seconds: 10, hold: 1.2 },
  {
    slug: "solum",
    url: new URL("/sites/solum/index.html", process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000").href,
    distance: { desktop: 9000, mobile: 8440 },
    seconds: 12,
    hold: 1.2,
  },
  {
    slug: "alva",
    url: new URL("/sites/alva/index.html", process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000").href,
    distance: { desktop: 9000, mobile: 9000 },
    seconds: 13,
    hold: 1.2,
  },
]

// Keep the capture out of the clients' analytics.
const TRACKERS = /google-analytics|googletagmanager|gtag|doubleclick|facebook\.net|clarity\.ms|hotjar|vercel-insights|_vercel\/insights|plausible|posthog/i

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

async function dismissCookies(page) {
  const button = page.getByRole("button", { name: /aceitar|accept|concordo|entendi/i }).first()
  if (await button.isVisible().catch(() => false)) await button.click().catch(() => {})
}

async function newContext(browser, format) {
  const context = await browser.newContext({
    viewport: format.viewport,
    deviceScaleFactor: format.scale,
    isMobile: format.mobile,
    hasTouch: format.mobile,
    reducedMotion: "no-preference",
  })
  await context.route(TRACKERS, (route) => route.abort())
  return context
}

/** Scroll the whole page once so lazy images and fonts land in the HTTP cache before recording. */
async function warmUp(context, url, viewport) {
  const page = await context.newPage()
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 })
  await dismissCookies(page)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += viewport.height / 2) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y)
    await page.waitForTimeout(120)
  }
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.close()
}

async function capture(browser, site, formatName) {
  const format = FORMATS[formatName]
  const tag = `${site.slug}/${formatName}`
  const dir = mkdtempSync(join(tmpdir(), `capture-${site.slug}-${formatName}-`))
  const context = await newContext(browser, format)
  try {
    console.log(`• ${tag}: warming cache`)
    await warmUp(context, site.url, format.viewport)

    const page = await context.newPage()
    // install() alone keeps the fake clock running in wall time; pause it so only runFor() moves the
    // page, or slow screenshots leak into JS motion as jerks (the Vitor Hugo tooth spun in jumps).
    await page.clock.install()
    await page.clock.pauseAt(Date.now() + 1000)
    const response = await page.goto(site.url, { waitUntil: "networkidle", timeout: 60000 })
    if (!response?.ok()) throw new Error(`${tag}: page returned ${response?.status()}`)
    await page.clock.runFor(1500)
    await dismissCookies(page)
    // Let intro animations settle (JS ones via the clock, CSS ones in real time).
    await page.clock.runFor(3000)
    await page.waitForTimeout(1500)
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto"
      window.scrollTo({ top: 0, behavior: "instant" })
    })

    const cdp = await context.newCDPSession(page)
    await cdp.send("Animation.enable")

    const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    if (maxScroll <= 0) throw new Error(`${tag}: no scrollable content at ${site.url}`)
    const distance = Math.min(site.distance[formatName], maxScroll)
    const holdFrames = Math.round(site.hold * FPS)
    const scrollFrames = Math.round(site.seconds * FPS)
    const total = holdFrames + scrollFrames + holdFrames
    const frameMs = 1000 / FPS
    let rate = 1

    console.log(`• ${tag}: ${total} frames, ${distance}px of ${maxScroll}px`)
    for (let f = 0; f < total; f++) {
      const t = Math.min(Math.max((f - holdFrames) / scrollFrames, 0), 1)
      const started = performance.now()
      // Sites on Lenis must be scrolled through it, or its smoothing drags scrollY back and forth.
      await page.evaluate((top) => {
        if (window.__lenis?.scrollTo) window.__lenis.scrollTo(top, { immediate: true, force: true })
        else window.scrollTo({ top, behavior: "instant" })
      }, Math.round(easeInOut(t) * distance))
      await page.clock.runFor(frameMs)
      await page.screenshot({ path: join(dir, `${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 95 })
      // CSS animations advance in wall time: slow them by how much longer than 1/30 s this frame took.
      const next = Math.min(1, frameMs / (performance.now() - started))
      rate = rate * 0.7 + next * 0.3
      await cdp.send("Animation.setPlaybackRate", { playbackRate: rate })
      if (f % 60 === 0) process.stdout.write(`  ${f}/${total}\r`)
    }

    const target = join("public", "cases", site.slug)
    mkdirSync(target, { recursive: true })
    const seconds = total / FPS
    const scale = `scale=${format.out.width}:${format.out.height}:flags=lanczos`
    console.log(`• ${tag}: encoding`)
    execFileSync("ffmpeg", [
      "-y", "-loglevel", "error",
      "-framerate", String(FPS), "-i", join(dir, "%05d.jpg"),
      "-loop", "1", "-framerate", String(FPS), "-t", String(FADE), "-i", join(dir, "00000.jpg"),
      "-filter_complex",
      `[0]settb=AVTB[a];[1]settb=AVTB[b];[a][b]xfade=transition=fade:duration=${FADE}:offset=${(seconds - FADE).toFixed(3)},${scale},format=yuv420p`,
      "-an", "-c:v", "libx264", "-preset", "slow", "-crf", String(format.crf), "-profile:v", "high",
      "-movflags", "+faststart",
      join(target, `${format.file}.mp4`),
    ])
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(dir, "00000.jpg"), "-vf", scale, "-q:v", "3", join(target, format.mobile ? "scroll-mobile-poster.jpg" : "scroll-poster.jpg")])
    console.log(`✓ ${tag}: ${target}/${format.file}.mp4 (${seconds.toFixed(1)}s)`)
  } finally {
    await context.close()
    rmSync(dir, { recursive: true, force: true })
  }
}

const args = process.argv.slice(2)
const formatArg = args.find((a) => a.startsWith("--only="))?.slice(7)
const formats = formatArg ? [formatArg] : Object.keys(FORMATS)
const only = args.filter((a) => !a.startsWith("--"))
const selected = only.length ? CASES.filter((c) => only.includes(c.slug)) : CASES
if (formats.some((f) => !FORMATS[f])) {
  console.error(`Unknown format ${formatArg}. Known: ${Object.keys(FORMATS).join(", ")}`)
  process.exit(1)
}
if (!selected.length) {
  console.error(`No case matches ${only.join(", ")}. Known: ${CASES.map((c) => c.slug).join(", ")}`)
  process.exit(1)
}

const browser = await chromium.launch({ headless: true })
try {
  for (const site of selected) for (const f of formats) await capture(browser, site, f)
} finally {
  await browser.close()
}
