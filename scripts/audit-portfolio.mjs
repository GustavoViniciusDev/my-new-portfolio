import { chromium } from "@playwright/test"

const baseURL = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000"
const shotsDir = process.env.SHOTS_DIR ?? "/tmp"
const viewports = [390, 768, 1440]
const pages = ["/", "/styleguide", "/projetos/vesuno", "/conceitos/brasa"]
const errors = []
const browser = await chromium.launch({ headless: true })

const slug = (path) => (path === "/" ? "home" : path.slice(1).replaceAll("/", "-"))

async function open(context, path, tag) {
  const page = await context.newPage()
  page.on("pageerror", (error) => errors.push(`${tag} pageerror: ${error.message}`))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${tag} console: ${message.text()}`)
  })
  await page.goto(`${baseURL}${path}`, { waitUntil: "networkidle", timeout: 20000 })
  await page.waitForTimeout(1200)
  return page
}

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
      playingVideos: [...document.querySelectorAll("video")].filter((v) => !v.paused).length,
    }
  })

async function walk(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
    await page.waitForTimeout(180)
  }
  await page.waitForTimeout(1400)
}

// ---------------------------------------------------------------------------
// Every page, every viewport
// ---------------------------------------------------------------------------
for (const path of pages) {
  for (const width of viewports) {
    const touch = width < 700
    const tag = `${width}px ${path}`
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch })
    const page = await open(context, path, tag)

    // A real wheel must move the page (catches Lenis running without its raf loop).
    const tall = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight * 2)
    if (!touch && tall) {
      await page.mouse.move(width / 2, 450)
      for (let i = 0; i < 6; i++) {
        await page.mouse.wheel(0, 400)
        await page.waitForTimeout(150)
      }
      await page.waitForTimeout(600)
      const scrolled = await page.evaluate(() => scrollY)
      if (scrolled < 300) errors.push(`${tag} mouse wheel did not scroll the page (scrollY=${scrolled})`)
    }

    await walk(page)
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
      if (!focusOk) errors.push(`${tag} no visible keyboard focus in the first 12 tab stops`)
      await page.keyboard.press("Escape")
      await page.evaluate(() => document.activeElement?.blur())
    }

    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${shotsDir}/${slug(path)}-${width}.png`, fullPage: true })
    console.log(JSON.stringify({ path, width, ...metrics }))
    await context.close()
  }
}

// ---------------------------------------------------------------------------
// Home content and behaviour
// ---------------------------------------------------------------------------
for (const width of viewports) {
  const touch = width < 700
  const tag = `${width}px / content`
  const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch })
  const page = await open(context, "/", tag)

  const home = await page.evaluate(() => {
    const rect = (el) => el?.getBoundingClientRect()
    const overlaps = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    const h1 = document.querySelector("h1")
    const ctaRow = document.querySelector("#inicio a[href='#contato']")
    const concepts = [...document.querySelectorAll("[data-project='concept']")]
    return {
      title: h1?.textContent?.replace(/\s+/g, " ").trim(),
      sections: ["projetos", "conceitos", "servicos", "pacotes", "processo", "contato"].filter((id) => !document.getElementById(id)),
      featured: document.querySelectorAll("[data-project]").length,
      conceptsWithoutBadge: concepts.filter((li) => !li.textContent.includes("Conceito")).length,
      services: document.querySelectorAll("[data-service]").length,
      packages: document.querySelectorAll("[data-package]").length,
      steps: document.querySelectorAll("[data-step]").length,
      testimonials: !!document.getElementById("depoimentos"),
      whatsappLinks: [...document.querySelectorAll("a[href*='wa.me']")].filter((a) => !a.href.startsWith("https://wa.me/5541997959684")).length,
      footerYear: document.querySelector("footer")?.textContent?.includes(String(new Date().getFullYear())),
      ctaOverlapsTitle: overlaps(rect(h1), rect(ctaRow)),
      heroFitsViewport: rect(ctaRow) ? rect(ctaRow).bottom <= innerHeight + 1 : false,
    }
  })
  if (!home.title?.toLowerCase().includes("sites que")) errors.push(`${tag} unexpected h1: ${home.title}`)
  if (home.sections.length) errors.push(`${tag} missing sections: ${home.sections.join(", ")}`)
  if (home.featured !== 5) errors.push(`${tag} expected 5 featured projects, found ${home.featured}`)
  if (home.conceptsWithoutBadge) errors.push(`${tag} ${home.conceptsWithoutBadge} concepts without a visible "Conceito" label`)
  if (home.services !== 4 || home.packages !== 3 || home.steps !== 5) errors.push(`${tag} services/packages/steps = ${home.services}/${home.packages}/${home.steps}`)
  if (home.testimonials) errors.push(`${tag} testimonials rendered while SHOW_TESTIMONIALS is off`)
  if (home.whatsappLinks) errors.push(`${tag} ${home.whatsappLinks} WhatsApp links with the wrong number`)
  if (!home.footerYear) errors.push(`${tag} footer does not show the current year`)
  if (home.ctaOverlapsTitle) errors.push(`${tag} hero CTA overlaps the title`)
  if (width >= 768 && !home.heroFitsViewport) errors.push(`${tag} hero CTA falls below the first viewport`)

  if (touch) {
    const toggle = page.getByRole("button", { name: "Menu" })
    await toggle.focus()
    await page.keyboard.press("Enter")
    await page.waitForTimeout(200)
    const opened = await page.evaluate(() => ({
      expanded: document.querySelector("[aria-controls='menu-mobile']")?.getAttribute("aria-expanded"),
      visible: !document.getElementById("menu-mobile")?.hidden,
      focusInMenu: !!document.activeElement?.closest("#menu-mobile"),
    }))
    if (opened.expanded !== "true" || !opened.visible || !opened.focusInMenu) errors.push(`${tag} mobile menu did not open via keyboard: ${JSON.stringify(opened)}`)
    await page.keyboard.press("Escape")
    await page.waitForTimeout(200)
    const closed = await page.evaluate(() => ({
      expanded: document.querySelector("[aria-controls='menu-mobile']")?.getAttribute("aria-expanded"),
      focusOnToggle: document.activeElement?.getAttribute("aria-controls") === "menu-mobile",
    }))
    if (closed.expanded !== "false" || !closed.focusOnToggle) errors.push(`${tag} Escape did not close the menu and restore focus: ${JSON.stringify(closed)}`)
  } else {
    await page.locator("nav[aria-label='Principal'] a[href='#processo']").click()
    await page.waitForTimeout(1800)
    const top = await page.evaluate(() => Math.round(document.getElementById("processo").getBoundingClientRect().top))
    if (top < -10 || top > 200) errors.push(`${tag} nav link did not land on #processo (top=${top})`)
  }

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${shotsDir}/home-hero-${width}.png` })
  console.log(JSON.stringify({ check: "home", width, ...home }))
  await context.close()
}

// ---------------------------------------------------------------------------
// Reduced motion
// ---------------------------------------------------------------------------
const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })
for (const path of ["/", "/styleguide"]) {
  const tag = `reduced-motion ${path}`
  const page = await open(reducedContext, path, tag)
  await walk(page)
  const metrics = await pageMetrics(page)
  if (metrics.cursor) errors.push(`${tag}: custom cursor should be off`)
  if (metrics.lenis) errors.push(`${tag}: smooth scroll should be off`)
  if (metrics.playingVideos) errors.push(`${tag}: ${metrics.playingVideos} videos playing`)
  if (metrics.stuckLines || metrics.unrevealed) errors.push(`${tag}: hidden text ${JSON.stringify(metrics)}`)
  console.log(JSON.stringify({ path, reducedMotion: metrics }))
  await page.close()
}
await reducedContext.close()

console.log(JSON.stringify({ errors }))
await browser.close()
if (errors.length) process.exitCode = 1
