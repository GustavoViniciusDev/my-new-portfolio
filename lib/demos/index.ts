import type { Demo } from "./types"
import { bravaLiving } from "./data/brava-living"
import { lumenOdontologia } from "./data/lumen-odontologia"
import { maisonIris } from "./data/maison-iris"
import { tracoNorte } from "./data/traco-norte"

/**
 * Every demo served at /p/<slug>. To add one: copy a file in lib/demos/data/, fill it with the
 * prospect's public details, import it here and push. Validation runs at build, so a broken config
 * fails the deploy instead of going live.
 */
const registry: Demo[] = [lumenOdontologia, maisonIris, tracoNorte, bravaLiving]

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

function validate(list: Demo[]): Demo[] {
  const seen = new Set<string>()
  for (const demo of list) {
    const where = `lib/demos: "${demo.slug}"`
    if (!SLUG.test(demo.slug)) throw new Error(`${where}: slug must be lowercase letters, digits and hyphens`)
    if (seen.has(demo.slug)) throw new Error(`${where}: slug used twice`)
    seen.add(demo.slug)
    if (!DATE.test(demo.createdAt)) throw new Error(`${where}: createdAt must be YYYY-MM-DD`)
    if (demo.expiresAt && !DATE.test(demo.expiresAt)) throw new Error(`${where}: expiresAt must be YYYY-MM-DD`)
    if (demo.business.whatsapp && !/^\d{12,13}$/.test(demo.business.whatsapp))
      throw new Error(`${where}: whatsapp must be digits with country code, e.g. 5541999999999`)
    if (!demo.hero.title.trim() || !demo.hero.subtitle.trim()) throw new Error(`${where}: hero needs title and subtitle`)
    if (demo.google && (demo.google.rating < 0 || demo.google.rating > 5)) throw new Error(`${where}: google.rating is 0 to 5`)
  }
  return list
}

export const demos = validate(registry)

export function getDemo(slug: string) {
  return demos.find((demo) => demo.slug === slug)
}

export function isExpired(demo: Demo, now = new Date()) {
  return demo.expiresAt ? now > new Date(`${demo.expiresAt}T23:59:59-03:00`) : false
}
