"use client"

import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { materials, type MaterialId } from "./content"
import { clamp01, rig, smooth, weights } from "./rig"
import styles from "./fresta.module.css"

/*
 * Annotations glued to the model: one plain DOM layer over the canvas. The scene projects each
 * anchor to the screen every frame and writes transform + opacity straight to its element.
 * (Replaces drei <Html>, which mounted a separate React root per label.)
 */

type Note = {
  id: string
  at: [number, number, number]
  kind: "callout" | "measure"
  n?: string
  label: string
  side?: "left" | "right"
  /** Metres the anchor rises with the exploded view. */
  rise?: number
  weight: () => number
}

const hero = () => weights().annot * (1 - weights().plan) * clamp01(rig.intro * 2 - 1)
const cut = () => weights().cutA
const explode = () => weights().explode
const material = () => weights().cutB * smooth(3.7, 4, rig.story)
const plan = () => smooth(0.6, 1, rig.outro)

export const notes: Note[] = [
  { id: "m-front", kind: "measure", at: [-1, 0.02, 6.2], label: "14,00", weight: hero },
  { id: "m-height", kind: "measure", at: [10.2, 3.27, 4.4], label: "6,55", weight: hero },
  { id: "glass", kind: "callout", at: [-0.25, 2.4, 5], n: "01", label: "Pano de vidro · 10,50 m", side: "left", weight: hero },
  { id: "brise", kind: "callout", at: [9.4, 5.6, 2], n: "02", label: "Brise em carvalho", weight: hero },
  { id: "cantilever", kind: "callout", at: [7.5, 4.2, 4], n: "03", label: "Balanço de 3,00 m", weight: () => hero() * smooth(0.4, 1, rig.story) },
  { id: "cut-a", kind: "callout", at: [-8.6, 0.4, 0.6], n: "A", label: "Corte", side: "left", weight: cut },
  { id: "living", kind: "callout", at: [1.6, 1.2, -0.4], n: "04", label: "Sala · pé-direito 3,00", weight: cut },
  { id: "kitchen", kind: "callout", at: [-3.6, 1.4, -3.4], n: "05", label: "Cozinha integrada", side: "left", weight: cut },
  { id: "suite", kind: "callout", at: [5.6, 4.4, -2.9], n: "06", label: "Suíte com vista leste", weight: cut },
  { id: "l-ground", kind: "callout", at: [-8.4, 0.6, 4], n: "01", label: "Térreo · Arquitetura", side: "left", weight: explode },
  { id: "l-upper", kind: "callout", at: [-4.3, 3.7, 3.6], n: "02", label: "Superior · Interiores", side: "left", rise: 3.8, weight: explode },
  { id: "l-roof", kind: "callout", at: [-4.3, 6.6, 3.6], n: "03", label: "Cobertura · Obra", side: "left", rise: 7.6, weight: explode },
  { id: "island", kind: "callout", at: [-3.6, 1.2, -2.9], n: "07", label: "Bancada", weight: material },
  { id: "p-living", kind: "callout", at: [1.6, 1.3, 0.4], label: "Estar", weight: plan },
  { id: "p-kitchen", kind: "callout", at: [-3.6, 1.3, -3.2], label: "Cozinha", weight: plan },
  { id: "p-pool", kind: "callout", at: [9.8, 0.3, 7.8], label: "Piscina", weight: plan },
]

const elements = new Map<string, HTMLElement>()
const v = new THREE.Vector3()

/** Runs inside the Canvas: projects every anchor and updates its element. */
export function AnnotationProjector() {
  useFrame(({ camera, size }) => {
    for (const note of notes) {
      const el = elements.get(note.id)
      if (!el) continue
      const w = note.weight()
      if (w < 0.01) {
        if (el.style.visibility !== "hidden") el.style.visibility = "hidden"
        continue
      }
      v.set(note.at[0], note.at[1] + (note.rise ?? 0) * weights().explode, note.at[2]).project(camera)
      if (v.z > 1) {
        el.style.visibility = "hidden"
        continue
      }
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      el.style.visibility = "visible"
      el.style.opacity = w.toFixed(3)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
  })
  return null
}

/** Runs in the page: the DOM side of the annotations. */
export function AnnotationLayer({ material: current }: { material: MaterialId }) {
  const finish = materials.find((m) => m.id === current)!
  return (
    <div className={styles.notes} aria-hidden="true">
      {notes.map((note) => (
        <div
          key={note.id}
          className={styles.note}
          style={{ visibility: "hidden" }}
          ref={(el) => {
            if (el) elements.set(note.id, el)
            else elements.delete(note.id)
          }}
        >
          {note.kind === "measure" ? (
            <span className={styles.measure}>{note.label}</span>
          ) : (
            <div className={styles.callout} data-side={note.side ?? "right"}>
              <span className={styles.calloutDot} />
              <span className={styles.calloutLine} />
              <span className={styles.calloutText}>
                {note.n && <b>{note.n}</b>} {note.id === "island" ? `${note.label} · ${finish.name}` : note.label}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
