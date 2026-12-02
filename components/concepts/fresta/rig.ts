import type { MaterialId } from "./content"

/**
 * Shared, mutable state between the DOM (scroll, pointer, UI) and the 3D scene.
 * Written by ScrollTrigger and listeners, read every frame in useFrame: no React re-render per scroll tick.
 */
export const rig = {
  /** 0..5: chapter of the 3D story (integer = chapter fully on screen). */
  story: 0,
  /** 0..1: closing chapter, the house becomes a floor plan again. */
  outro: 0,
  /** 0..1: opening, the walls rise out of the plan. */
  intro: 1,
  /** Pointer in -1..1 (x right, y up). */
  pointer: { x: 0.35, y: 0.3 },
  material: "carvalho" as MaterialId,
  /** Desktop layout (text beside the model) vs. mobile (text under it). */
  wide: true,
  reduced: false,
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Chapter weights, all derived from rig.story / rig.outro so scroll in either direction lands on the same frame. */
export function weights() {
  const s = rig.story
  const o = rig.outro
  const bump = (k: number, inA = 0.8, outA = 0.35, outB = 0.95) => smooth(k - inA, k, s) * (1 - smooth(k + outA, k + outB, s))
  return {
    hero: 1 - smooth(0, 0.8, s),
    cutA: bump(2),
    cutB: bump(4, 0.6, 0.4, 1),
    explode: smooth(2.3, 3, s) * (1 - smooth(3.35, 3.95, s)),
    night: smooth(4.3, 5, s) * (1 - smooth(0, 0.6, o)),
    plan: smooth(0.2, 0.8, o),
    annot: 1 - smooth(1.2, 1.7, s),
  }
}

type Key = {
  pos: [number, number, number]
  target: [number, number, number]
  /** Horizontal frame shift, fraction of the viewport (negative = model to the right). */
  shift: number
  fov: number
}

/** Camera per chapter (desktop). The house stands on y = 0, front facade towards +z. */
export const keys: Key[] = [
  { pos: [33, 23, 37], target: [1, 1.2, 1.5], shift: -0.2, fov: 30 }, // 01 estudo solar
  { pos: [-5, 4, 19.5], target: [1, 2.8, 2], shift: 0.19, fov: 36 }, // 02 fachada
  { pos: [0.5, 3.8, 38], target: [0.5, 3.1, 0], shift: -0.15, fov: 26 }, // 03 corte
  { pos: [-30, 25, 33], target: [0.5, 5.2, 0], shift: 0.19, fov: 30 }, // 04 vista explodida
  { pos: [3.5, 10.5, 7.5], target: [-3, 0.8, -3], shift: -0.21, fov: 34 }, // 05 materiais
  { pos: [31, 10, 35], target: [1, 2.4, 0.5], shift: 0, fov: 30 }, // 06 noite
]

/** Closing chapter: straight down over the floor plan. */
export const planKey: Key = { pos: [0.5, 64, 1.4], target: [0.5, 0, 0.6], shift: -0.22, fov: 30 }
