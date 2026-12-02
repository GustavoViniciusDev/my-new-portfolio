import * as THREE from "three"
import type { MaterialId } from "./content"

/*
 * Materials of the model. Everything except the base is clipped by two planes (vertical section cut
 * and horizontal plan cut). Clipped solids show their inner faces: those are painted flat graphite,
 * the "poché" of an architectural section, so every cut wall reads as a solid drawn in section.
 */

export const clipPlanes = {
  /** Keeps z < constant. */
  section: new THREE.Plane(new THREE.Vector3(0, 0, -1), 40),
  /** Keeps y < constant. */
  plan: new THREE.Plane(new THREE.Vector3(0, -1, 0), 80),
}
const planes = [clipPlanes.section, clipPlanes.plan]

const POCHE = new THREE.Color("#2a2622")

function withPoche<T extends THREE.Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPoche = { value: POCHE }
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform vec3 uPoche;\nvoid main() {")
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  if (!gl_FrontFacing) gl_FragColor = vec4(uPoche, 1.0);")
  }
  material.customProgramCacheKey = () => "fresta-poche"
  return material
}

type StdParams = THREE.MeshStandardMaterialParameters

function clipped(params: StdParams) {
  return withPoche(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, clippingPlanes: planes, clipShadows: true, ...params }),
  )
}

/* ---------- procedural textures (canvas) ---------- */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat = 1) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!
  draw(ctx, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = 4
  return tex
}

// Deterministic noise so the textures are the same on every visit.
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const textures = {
  carvalho: () =>
    canvasTexture(512, (c, s) => {
      const r = seeded(7)
      c.fillStyle = "#b8916a"
      c.fillRect(0, 0, s, s)
      for (let i = 0; i < 140; i++) {
        const x = r() * s
        const w = 0.6 + r() * 2.4
        c.strokeStyle = r() > 0.5 ? `rgba(110,75,45,${0.06 + r() * 0.12})` : `rgba(225,195,155,${0.06 + r() * 0.14})`
        c.lineWidth = w
        c.beginPath()
        for (let y = 0; y <= s; y += 16) {
          const dx = Math.sin(y * 0.012 + i) * 6 + Math.sin(y * 0.05 + i * 3) * 1.5
          if (y === 0) c.moveTo(x + dx, y)
          else c.lineTo(x + dx, y)
        }
        c.stroke()
      }
    }),
  travertino: () =>
    canvasTexture(512, (c, s) => {
      const r = seeded(11)
      c.fillStyle = "#d6c6aa"
      c.fillRect(0, 0, s, s)
      // Soft horizontal bedding, then the open pores that make travertine read as stone.
      for (let i = 0; i < 26; i++) {
        const y = r() * s
        c.fillStyle = r() > 0.5 ? `rgba(170,140,100,${0.05 + r() * 0.08})` : `rgba(245,236,218,${0.1 + r() * 0.12})`
        c.fillRect(0, y, s, 4 + r() * 18)
      }
      for (let i = 0; i < 520; i++) {
        const x = r() * s
        const y = r() * s
        c.fillStyle = `rgba(125,100,70,${0.18 + r() * 0.3})`
        c.beginPath()
        c.ellipse(x, y, 1.5 + r() * 6, 0.8 + r() * 1.8, 0, 0, Math.PI * 2)
        c.fill()
      }
    }),
  concreto: () =>
    canvasTexture(512, (c, s) => {
      const r = seeded(23)
      c.fillStyle = "#a9a49b"
      c.fillRect(0, 0, s, s)
      for (let i = 0; i < 5000; i++) {
        c.fillStyle = r() > 0.5 ? `rgba(80,76,70,${r() * 0.12})` : `rgba(230,226,218,${r() * 0.12})`
        c.fillRect(r() * s, r() * s, 1.5, 1.5)
      }
      // Form-tie holes and panel joints.
      c.strokeStyle = "rgba(70,66,60,.25)"
      c.lineWidth = 1
      c.strokeRect(0.5, 0.5, s - 1, s - 1)
      c.fillStyle = "rgba(60,56,50,.45)"
      for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) {
        c.beginPath()
        c.arc(x * s, y * s, 5, 0, Math.PI * 2)
        c.fill()
      }
    }),
  linho: () =>
    canvasTexture(256, (c, s) => {
      const r = seeded(5)
      c.fillStyle = "#e4ddd0"
      c.fillRect(0, 0, s, s)
      for (let i = 0; i < s; i += 2) {
        c.fillStyle = `rgba(150,135,110,${0.05 + r() * 0.08})`
        c.fillRect(0, i, s, 1)
        c.fillStyle = `rgba(150,135,110,${0.04 + r() * 0.07})`
        c.fillRect(i, 0, 1, s)
      }
    }, 2),
} satisfies Record<MaterialId, () => THREE.CanvasTexture>

/** Built once per scene (needs document, so only on the client inside the Canvas). */
export function createMaterials() {
  const finish = Object.fromEntries(
    (Object.keys(textures) as MaterialId[]).map((id) => [
      id,
      clipped({ map: textures[id](), roughness: id === "travertino" ? 0.55 : id === "concreto" ? 0.9 : 0.75 }),
    ]),
  ) as Record<MaterialId, THREE.MeshStandardMaterial>

  return {
    finish,
    /** Model board: warm white, matte. */
    white: clipped({ color: "#f6f3ee", roughness: 0.92 }),
    soft: clipped({ color: "#e9e4dc", roughness: 0.95 }),
    oak: clipped({ map: textures.carvalho(), roughness: 0.7 }),
    fabric: clipped({ color: "#d9d1c4", roughness: 1 }),
    dark: clipped({ color: "#3a3530", roughness: 0.6 }),
    accent: clipped({ color: "#b4532a", roughness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({
      color: "#c9d3d4",
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      emissive: new THREE.Color("#ffb46b"),
      emissiveIntensity: 0,
      clippingPlanes: planes,
    }),
    water: new THREE.MeshStandardMaterial({ color: "#b9c6c4", roughness: 0.15, metalness: 0.05 }),
    tree: clipped({ color: "#efebe4", roughness: 1 }),
    base: new THREE.MeshStandardMaterial({ color: "#e4ded4", roughness: 1 }),
    baseEdge: new THREE.MeshStandardMaterial({ color: "#cfc7ba", roughness: 1 }),
  }
}

export type FrestaMaterials = ReturnType<typeof createMaterials>

let shared: FrestaMaterials | null = null
/** One set per page (client only): the scene and its frame loop read the same instances. */
export const getMaterials = () => (shared ??= createMaterials())
