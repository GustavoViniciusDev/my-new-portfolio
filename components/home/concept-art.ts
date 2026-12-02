import type { ConceptStyle } from "@/lib/projects"

/**
 * Typographic posters for concept cards, drawn once to a canvas in each concept's own visual
 * language (until their real screen recordings exist). Every poster carries a "CONCEITO" tag.
 */
type Fonts = { display: string; sans: string; mono: string }

export function readFonts(): Fonts {
  const css = getComputedStyle(document.documentElement)
  const pick = (v: string, fb: string) => css.getPropertyValue(v).trim() || fb
  return {
    display: pick("--font-clash", "system-ui"),
    sans: pick("--font-inter-tight", "system-ui"),
    mono: pick("--font-jetbrains", "monospace"),
  }
}

const tag = (ctx: CanvasRenderingContext2D, f: Fonts, x: number, y: number, fg: string, line: string) => {
  ctx.font = `500 20px ${f.mono}`
  const label = "CONCEITO"
  const w = ctx.measureText(label).width + 28
  ctx.strokeStyle = line
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(x, y, w, 36, 18)
  ctx.stroke()
  ctx.fillStyle = fg
  ctx.textBaseline = "middle"
  ctx.fillText(label, x + 14, y + 19)
}

const nav = (ctx: CanvasRenderingContext2D, f: Fonts, w: number, fg: string, items: string[], brand: string) => {
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = fg
  ctx.font = `600 24px ${f.sans}`
  ctx.fillText(brand, 56, 64)
  ctx.font = `500 18px ${f.sans}`
  let x = w - 56
  for (const item of [...items].reverse()) {
    x -= ctx.measureText(item).width
    ctx.fillText(item, x, 62)
    x -= 34
  }
}

function aurum(ctx: CanvasRenderingContext2D, w: number, h: number, f: Fonts) {
  ctx.fillStyle = "#0a0907"
  ctx.fillRect(0, 0, w, h)
  const glow = ctx.createRadialGradient(w * 0.72, h * 0.35, 10, w * 0.72, h * 0.35, w * 0.55)
  glow.addColorStop(0, "rgba(201,163,92,.28)")
  glow.addColorStop(1, "rgba(201,163,92,0)")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  // Tower: stacked slabs with a gold edge.
  const bx = w * 0.62, by = h * 0.86
  for (let i = 0; i < 16; i++) {
    const sw = 210 - i * 4, y = by - i * 30
    ctx.fillStyle = i % 2 ? "#15120d" : "#1b170f"
    ctx.fillRect(bx - sw / 2, y - 26, sw, 26)
    ctx.fillStyle = "rgba(214,178,106,.7)"
    ctx.fillRect(bx - sw / 2, y - 2, sw, 2)
  }
  nav(ctx, f, w, "#d6b26a", ["Residências", "Plantas", "Contato"], "AURUM")
  ctx.fillStyle = "#e9dcc0"
  ctx.font = `600 150px ${f.display}`
  ctx.textBaseline = "alphabetic"
  ctx.fillText("AURUM", 56, h * 0.62)
  ctx.font = `400 26px ${f.sans}`
  ctx.fillStyle = "rgba(233,220,192,.7)"
  ctx.fillText("Residências de alto padrão", 60, h * 0.62 + 52)
  ctx.fillStyle = "#d6b26a"
  ctx.fillRect(60, h * 0.62 + 84, 120, 2)
  tag(ctx, f, 56, h - 76, "#d6b26a", "rgba(214,178,106,.6)")
}

function lumiere(ctx: CanvasRenderingContext2D, w: number, h: number, f: Fonts) {
  ctx.fillStyle = "#f3eee6"
  ctx.fillRect(0, 0, w, h)
  const blob = ctx.createRadialGradient(w * 0.7, h * 0.55, 20, w * 0.7, h * 0.55, 300)
  blob.addColorStop(0, "#e9c9b8")
  blob.addColorStop(0.6, "rgba(222,196,214,.7)")
  blob.addColorStop(1, "rgba(243,238,230,0)")
  ctx.fillStyle = blob
  ctx.beginPath()
  ctx.ellipse(w * 0.7, h * 0.55, 300, 250, -0.4, 0, Math.PI * 2)
  ctx.fill()
  nav(ctx, f, w, "#2b2622", ["Tratamentos", "Clínica", "Agendar"], "Lumière")
  ctx.fillStyle = "#2b2622"
  ctx.font = `300 112px ${f.display}`
  ctx.fillText("Pele que", 56, h * 0.5)
  ctx.fillText("respira.", 56, h * 0.5 + 108)
  ctx.font = `400 24px ${f.sans}`
  ctx.fillStyle = "rgba(43,38,34,.65)"
  ctx.fillText("Estética avançada, com calma.", 60, h * 0.5 + 160)
  tag(ctx, f, 56, h - 76, "#2b2622", "rgba(43,38,34,.4)")
}

function brasa(ctx: CanvasRenderingContext2D, w: number, h: number, f: Fonts) {
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, "#1a0b06")
  bg.addColorStop(1, "#3a1307")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  // Plate: a warm disc with ember light.
  const cx = w * 0.66, cy = h * 0.56
  const ember = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300)
  ember.addColorStop(0, "#ff8a3d")
  ember.addColorStop(0.35, "#c2410c")
  ember.addColorStop(0.75, "rgba(80,20,6,.6)")
  ember.addColorStop(1, "rgba(26,11,6,0)")
  ctx.fillStyle = ember
  ctx.beginPath()
  ctx.arc(cx, cy, 300, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = "rgba(255,226,200,.5)"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, 190, 0, Math.PI * 2)
  ctx.stroke()
  nav(ctx, f, w, "#ffe2c8", ["Menu", "A casa", "Reservas"], "BRASA")
  ctx.fillStyle = "#ffe2c8"
  ctx.font = `700 190px ${f.display}`
  ctx.fillText("BRASA", 48, h * 0.7)
  ctx.font = `500 22px ${f.mono}`
  ctx.fillText("COZINHA AUTORAL · FOGO ABERTO", 56, h * 0.7 + 48)
  tag(ctx, f, 56, h - 76, "#ffe2c8", "rgba(255,226,200,.5)")
}

function velocita(ctx: CanvasRenderingContext2D, w: number, h: number, f: Fonts) {
  ctx.fillStyle = "#050505"
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.translate(0, h * 0.58)
  ctx.rotate(-0.12)
  ctx.fillStyle = "#e11d2a"
  ctx.fillRect(-40, 0, w + 80, 46)
  ctx.restore()
  // Car silhouette: a low wedge with two wheels.
  ctx.fillStyle = "#151517"
  ctx.beginPath()
  ctx.moveTo(w * 0.42, h * 0.74)
  ctx.bezierCurveTo(w * 0.5, h * 0.6, w * 0.68, h * 0.58, w * 0.8, h * 0.66)
  ctx.lineTo(w * 0.94, h * 0.7)
  ctx.lineTo(w * 0.94, h * 0.76)
  ctx.lineTo(w * 0.42, h * 0.78)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,.35)"
  ctx.lineWidth = 2
  ctx.stroke()
  for (const x of [0.52, 0.84]) {
    ctx.fillStyle = "#0b0b0c"
    ctx.beginPath()
    ctx.arc(w * x, h * 0.78, 34, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  nav(ctx, f, w, "#f4f4f5", ["Modelos", "Test drive", "Contato"], "VELOCITÀ")
  ctx.fillStyle = "#f4f4f5"
  ctx.font = `italic 700 128px ${f.display}`
  ctx.fillText("VELOCITÀ", 48, h * 0.42)
  ctx.font = `500 22px ${f.mono}`
  ctx.fillStyle = "rgba(244,244,245,.6)"
  ctx.fillText("ESPORTIVOS · TEST DRIVE", 56, h * 0.42 + 44)
  tag(ctx, f, 56, h - 76, "#f4f4f5", "rgba(244,244,245,.45)")
}

const painters: Record<ConceptStyle, typeof aurum> = { aurum, lumiere, brasa, velocita }

export function drawConcept(style: ConceptStyle, fonts: Fonts) {
  const canvas = document.createElement("canvas")
  canvas.width = 1280
  canvas.height = 800
  const ctx = canvas.getContext("2d")
  if (ctx) painters[style](ctx, canvas.width, canvas.height, fonts)
  return canvas
}
