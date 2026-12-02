import { chromium } from "@playwright/test"

const baseURL = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000"
const viewports = [390, 768, 1440]
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext()
const errors = []
const shotsDir = process.env.SHOTS_DIR ?? "/tmp"

for (const width of viewports) {
  const page = await context.newPage()
  await page.setViewportSize({ width, height: 900 })
  page.on("pageerror", (error) => errors.push(`${width}px pageerror: ${error.message}`))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${width}px console: ${message.text()}`)
  })

  await page.goto(baseURL, { waitUntil: "domcontentloaded", timeout: 15000 })
  await page.locator(".hero h1").waitFor({ state: "visible" })
  await page.waitForTimeout(1600)
  for (let y = 0; y < await page.locator("body").evaluate((el) => el.scrollHeight); y += 650) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
    await page.waitForTimeout(170)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(250)

  const metrics = await page.evaluate(() => {
    const rect = (selector) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const { x, y, width, height } = el.getBoundingClientRect()
      return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }
    }
    const hiddenReveals = [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity === "0").length
    return {
      viewport: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      hiddenReveals,
      hero: rect(".hero"),
      title: rect(".hero h1"),
      firstName: rect(".name-gustavo > span"),
      lastName: rect(".name-vinicius > em"),
      flow: rect(".hero-flow"),
      projectCount: document.querySelectorAll(".project").length,
      appImages: document.querySelectorAll(".phone img").length,
    }
  })

  if (metrics.horizontalOverflow) errors.push(`${width}px horizontal overflow: ${metrics.documentWidth}px`)
  for (const [label, textRect] of [["first name", metrics.firstName], ["last name", metrics.lastName]]) {
    if (textRect && metrics.flow && textRect.x < metrics.flow.x + metrics.flow.width && textRect.x + textRect.width > metrics.flow.x && textRect.y < metrics.flow.y + metrics.flow.height && textRect.y + textRect.height > metrics.flow.y) {
      errors.push(`${width}px hero flow overlaps ${label}`)
    }
  }
  if (metrics.hiddenReveals) errors.push(`${width}px hidden reveal elements: ${metrics.hiddenReveals}`)
  if (metrics.projectCount !== 5) errors.push(`${width}px expected 5 project entries, found ${metrics.projectCount}`)

  if (width < 700) {
    const menuButton = page.locator(".menu-button")
    await menuButton.focus()
    await page.keyboard.press("Enter")
    if (await menuButton.getAttribute("aria-expanded") !== "true") errors.push(`${width}px mobile menu did not open via keyboard`)
    await page.keyboard.press("Escape")
    if (await menuButton.getAttribute("aria-expanded") !== "false") errors.push(`${width}px Escape did not close mobile menu`)
  }

  await page.screenshot({ path: `${shotsDir}/portfolio-${width}.png`, fullPage: true, animations: "disabled" })
  console.log(JSON.stringify(metrics))
  await page.close()
}

const reducedPage = await context.newPage()
await reducedPage.setViewportSize({ width: 390, height: 844 })
await reducedPage.emulateMedia({ reducedMotion: "reduce" })
await reducedPage.goto(baseURL, { waitUntil: "domcontentloaded", timeout: 15000 })
await reducedPage.locator(".hero h1").waitFor({ state: "visible" })
await reducedPage.waitForTimeout(100)
const reduced = await reducedPage.evaluate(() => ({
  revealsVisible: [...document.querySelectorAll("[data-reveal]")].every((el) => getComputedStyle(el).opacity !== "0"),
  titleVisible: getComputedStyle(document.querySelector(".name-gustavo span")).transform === "none",
}))
if (!reduced.revealsVisible || !reduced.titleVisible) errors.push(`reduced-motion content issue: ${JSON.stringify(reduced)}`)
console.log(JSON.stringify({ reducedMotion: reduced }))

// ---------------------------------------------------------------------------
// New design system: /styleguide (Phase 1+)
// ---------------------------------------------------------------------------
const styleguideURL = `${baseURL}/styleguide`

const pageMetrics = (page) =>
  page.evaluate(() => {
    const stuckLines = [...document.querySelectorAll(".reveal-line")].filter((line) => {
      const t = getComputedStyle(line).transform
      return t !== "none" && Math.abs(new DOMMatrix(t).m42) > 1
    }).length
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      unrevealed: document.querySelectorAll("[data-text-reveal]:not([data-revealed])").length,
      stuckLines,
      cursor: !!document.querySelector(".cursor-ring"),
      lenis: document.documentElement.classList.contains("lenis"),
      brokenImages: [...document.images].filter((img) => img.complete && img.naturalWidth === 0).length,
    }
  })

for (const width of viewports) {
  const touch = width < 700
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch })
  const page = await ctx.newPage()
  const tag = `${width}px /styleguide`
  page.on("pageerror", (error) => errors.push(`${tag} pageerror: ${error.message}`))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${tag} console: ${message.text()}`)
  })
  await page.goto(styleguideURL, { waitUntil: "networkidle", timeout: 20000 })
  await page.waitForTimeout(1200)

  // A real wheel must move the page (catches Lenis running without its raf loop).
  if (!touch) {
    await page.mouse.move(width / 2, 450)
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, 400)
      await page.waitForTimeout(150)
    }
    await page.waitForTimeout(600)
    const scrolled = await page.evaluate(() => scrollY)
    if (scrolled < 300) errors.push(`${tag} mouse wheel did not scroll the page (scrollY=${scrolled})`)
  }

  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
    await page.waitForTimeout(200)
  }
  await page.waitForTimeout(1400)
  const metrics = await pageMetrics(page)
  if (metrics.overflow) errors.push(`${tag} horizontal overflow`)
  if (metrics.unrevealed) errors.push(`${tag} ${metrics.unrevealed} text reveals never ran`)
  if (metrics.stuckLines) errors.push(`${tag} ${metrics.stuckLines} reveal lines still offset after scrolling past`)
  if (metrics.brokenImages) errors.push(`${tag} ${metrics.brokenImages} broken images`)
  if (touch && metrics.cursor) errors.push(`${tag} custom cursor rendered on a touch device`)
  if (!touch && !metrics.cursor) errors.push(`${tag} custom cursor missing on desktop`)

  // Keyboard focus stays visible with the custom cursor active.
  if (!touch) {
    await page.evaluate(() => window.scrollTo(0, 0))
    let focusOk = false
    for (let i = 0; i < 12 && !focusOk; i++) {
      await page.keyboard.press("Tab")
      focusOk = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body || !el.matches(":focus-visible")) return false
        const style = getComputedStyle(el)
        return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 1
      })
    }
    if (!focusOk) errors.push(`${tag} no visible keyboard focus found in the first 12 tab stops`)
  }

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${shotsDir}/styleguide-${width}.png`, fullPage: true })
  console.log(JSON.stringify({ page: "/styleguide", width, ...metrics }))
  await ctx.close()
}

const reducedCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
const reducedStyleguide = await reducedCtx.newPage()
await reducedStyleguide.goto(styleguideURL, { waitUntil: "networkidle", timeout: 20000 })
await reducedStyleguide.waitForTimeout(900)
const reducedSg = await pageMetrics(reducedStyleguide)
if (reducedSg.cursor) errors.push("reduced-motion /styleguide: custom cursor should be off")
if (reducedSg.lenis) errors.push("reduced-motion /styleguide: smooth scroll should be off")
if (reducedSg.stuckLines || reducedSg.unrevealed) errors.push(`reduced-motion /styleguide: hidden text ${JSON.stringify(reducedSg)}`)
console.log(JSON.stringify({ page: "/styleguide", reducedMotion: reducedSg }))
await reducedCtx.close()

console.log(JSON.stringify({ errors }))
await browser.close()
if (errors.length) process.exitCode = 1
