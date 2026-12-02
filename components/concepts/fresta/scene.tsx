"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html, Line } from "@react-three/drei"
import { easing } from "maath"
import { useEffect, useRef, type ReactNode } from "react"
import * as THREE from "three"
import { materials as materialList, type MaterialId } from "./content"
import { House, parts, Site } from "./house"
import { clipPlanes, getMaterials } from "./materials"
import { clamp01, keys, planKey, rig, smooth } from "./rig"
import styles from "./fresta.module.css"

const DAY = new THREE.Color("#f2eee7")
const NIGHT = new THREE.Color("#171a21")
const SKY_DAY = new THREE.Color("#fffaf2")
const SKY_NIGHT = new THREE.Color("#3a4560")

/** Chapter weights, all derived from rig.story / rig.outro so scroll in either direction lands on the same frame. */
function weights() {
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

/**
 * Opacity of an annotation follows a weight read each frame. The frame loop lives here, in the Canvas tree:
 * drei's <Html> renders its children in a separate React root, where R3F hooks are not available.
 */
function useFade(weight: () => number) {
  const ref = useRef<HTMLDivElement>(null)
  useFrame(() => {
    const el = ref.current
    if (!el) return
    const w = weight()
    el.style.opacity = w.toFixed(3)
    el.style.visibility = w < 0.01 ? "hidden" : "visible"
  })
  return ref
}

function Callout({ at, n, label, weight, side = "right" }: { at: [number, number, number]; n: string; label: ReactNode; weight: () => number; side?: "left" | "right" }) {
  const fade = useFade(weight)
  return (
    <Html position={at} zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
      <div ref={fade} style={{ opacity: 0, visibility: "hidden" }}>
        <div className={styles.callout} data-side={side}>
          <span className={styles.calloutDot} />
          <span className={styles.calloutLine} />
          <span className={styles.calloutText}>
            {n && <b>{n}</b>} {label}
          </span>
        </div>
      </div>
    </Html>
  )
}

/** Dimension line with end ticks and a measure, drawn in 3D so it stays glued to the model. */
function Dimension({ a, b, tick, label, weight }: { a: [number, number, number]; b: [number, number, number]; tick: [number, number, number]; label: string; weight: () => number }) {
  const group = useRef<THREE.Group>(null)
  const fade = useFade(weight)
  const mid: [number, number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  const t = (p: [number, number, number], k: number): [number, number, number] => [p[0] + tick[0] * k, p[1] + tick[1] * k, p[2] + tick[2] * k]
  useFrame(() => {
    const w = weight()
    group.current?.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.Material & { opacity: number }
      if (mat && "opacity" in mat) mat.opacity = w * 0.85
    })
    if (group.current) group.current.visible = w > 0.01
  })
  return (
    <group ref={group}>
      <Line points={[a, b]} color="#1d1b18" lineWidth={1} transparent />
      <Line points={[t(a, -1), t(a, 1)]} color="#1d1b18" lineWidth={1} transparent />
      <Line points={[t(b, -1), t(b, 1)]} color="#1d1b18" lineWidth={1} transparent />
      <Html position={mid} center zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
        <div ref={fade} style={{ opacity: 0, visibility: "hidden" }}>
          <span className={styles.measure}>{label}</span>
        </div>
      </Html>
    </group>
  )
}

// Scratch vectors for the camera maths (no allocation per frame).
const desired = { pos: new THREE.Vector3(), target: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }
const cam = { pos: new THREE.Vector3(...keys[0].pos), target: new THREE.Vector3(...keys[0].target), shift: keys[0].shift, fov: keys[0].fov }
const fx = { pulse: 0 }

function Rig({ material }: { material: MaterialId }) {
  const wide = useThree((st) => st.size.width >= 768)
  const m = getMaterials()
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const lamps = useRef<THREE.Group>(null)
  const fill = useRef<THREE.DirectionalLight>(null)

  // Material swap: both swappable surfaces take the chosen finish, with a short light pulse.
  useEffect(() => {
    const mat = getMaterials().finish[material]
    if (parts.island) parts.island.material = mat
    if (parts.feature) parts.feature.material = mat
    fx.pulse = 1
  }, [material])

  useFrame((state, dt) => {
    const { camera, scene, size } = state
    const mats = getMaterials()
    const w = weights()
    const isWide = size.width >= 768
    const snap = rig.reduced

    /* ---- camera: interpolate chapter keys, then blend to the plan view ---- */
    const s = Math.min(rig.story, keys.length - 1)
    const k = Math.min(Math.floor(s), keys.length - 2)
    const f = smooth(0, 1, s - k)
    const A = keys[k]
    const B = keys[k + 1]
    desired.pos.fromArray(A.pos).lerp(desired.a.fromArray(B.pos), f)
    desired.target.fromArray(A.target).lerp(desired.b.fromArray(B.target), f)
    let shift = THREE.MathUtils.lerp(A.shift, B.shift, f)
    let fov = THREE.MathUtils.lerp(A.fov, B.fov, f)

    if (rig.outro > 0) {
      const p = smooth(0, 0.85, rig.outro)
      desired.pos.lerp(desired.a.fromArray(planKey.pos), p)
      desired.target.lerp(desired.b.fromArray(planKey.target), p)
      shift = THREE.MathUtils.lerp(shift, isWide ? planKey.shift : 0, p)
      fov = THREE.MathUtils.lerp(fov, planKey.fov, p)
    }

    // Hero: a little parallax with the pointer.
    desired.pos.x += rig.pointer.x * 1.6 * w.hero
    desired.pos.y += rig.pointer.y * 0.8 * w.hero

    // Phones: pull back and put the model in the upper half (text sits below).
    if (!isWide) {
      desired.a.copy(desired.pos).sub(desired.target).multiplyScalar(1.55)
      desired.pos.copy(desired.target).add(desired.a)
      shift = 0
    }

    if (snap) {
      cam.pos.copy(desired.pos)
      cam.target.copy(desired.target)
      cam.shift = shift
      cam.fov = fov
    } else {
      easing.damp3(cam.pos, desired.pos, 0.35, dt)
      easing.damp3(cam.target, desired.target, 0.35, dt)
      cam.shift = THREE.MathUtils.damp(cam.shift, shift, 6, dt)
      cam.fov = THREE.MathUtils.damp(cam.fov, fov, 6, dt)
    }
    const pc = camera as THREE.PerspectiveCamera
    pc.position.copy(cam.pos)
    pc.lookAt(cam.target)
    pc.fov = cam.fov
    pc.setViewOffset(size.width, size.height, cam.shift * size.width, (isWide ? 0 : THREE.MathUtils.lerp(0.13, 0.25, smooth(0, 0.85, rig.outro))) * size.height, size.width, size.height)
    pc.updateProjectionMatrix()

    /* ---- model: rise, explode, cuts ---- */
    if (parts.root) parts.root.scale.y = Math.max(0.001, rig.intro)
    if (parts.upper) parts.upper.position.y = 3.8 * w.explode
    if (parts.roof) parts.roof.position.y = 7.6 * w.explode
    clipPlanes.section.constant = THREE.MathUtils.lerp(40, 0.6, w.cutA)
    // Chapter 05 lifts the ceiling off (doll's-house view); the closing cuts at sill height (floor plan).
    // The plane enters just above the roof and descends, so the layers peel off one by one.
    const descend = (wt: number, to: number) => (wt < 0.001 ? 80 : THREE.MathUtils.lerp(6.8, to, smooth(0, 0.7, wt)))
    clipPlanes.plan.constant = Math.min(descend(w.cutB, 3.05), descend(w.plan, 1.3))

    /* ---- light: sun follows the pointer in the hero, then day to night ---- */
    const az = THREE.MathUtils.lerp(0.55, rig.pointer.x * 1.1, w.hero)
    const el = THREE.MathUtils.lerp(0.85, 0.45 + (rig.pointer.y + 1) * 0.32, w.hero)
    const sunLight = sun.current
    if (sunLight) {
      sunLight.position.set(Math.sin(az) * Math.cos(el) * 34, Math.sin(el) * 34, Math.cos(az) * Math.cos(el) * 34)
      sunLight.intensity = THREE.MathUtils.lerp(2.6, 0.08, w.night)
      sunLight.color.setRGB(1, THREE.MathUtils.lerp(0.96, 0.85, w.night), THREE.MathUtils.lerp(0.9, 1, w.night))
    }
    const open = Math.max(w.cutA, w.cutB)
    if (fill.current) fill.current.intensity = open * 1.6
    const sky = hemi.current
    if (sky) {
      sky.intensity = THREE.MathUtils.lerp(1.15, 0.22, w.night) + open * 0.5
      sky.color.copy(SKY_DAY).lerp(SKY_NIGHT, w.night)
    }
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(DAY).lerp(NIGHT, w.night)
      scene.fog?.color.copy(scene.background)
    }
    mats.glass.emissiveIntensity = w.night * 1.4
    mats.glass.opacity = THREE.MathUtils.lerp(0.32, 0.75, w.night)
    lamps.current?.children.forEach((l) => ((l as THREE.PointLight).intensity = w.night * 14))
    fx.pulse = Math.max(0, fx.pulse - dt * 2.5)
    for (const mat of Object.values(mats.finish)) mat.emissiveIntensity = 0
    const fm = mats.finish[rig.material]
    fm.emissive.set("#ffffff")
    fm.emissiveIntensity = fx.pulse * 0.25
  })

  const atHero = () => weights().annot * (1 - weights().plan) * clamp01(rig.intro * 2 - 1)
  const atCut = () => weights().cutA
  const atExplode = () => weights().explode
  const atMaterial = () => weights().cutB * smooth(3.7, 4, rig.story)
  const atPlan = () => smooth(0.6, 1, rig.outro)
  const finish = materialList.find((x) => x.id === material)!

  return (
    <>
      <hemisphereLight ref={hemi} args={["#fffaf2", "#d8cfc2", 1.15]} />
      <directionalLight
        ref={sun}
        castShadow={wide}
        intensity={2.6}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />
      <directionalLight ref={fill} position={[4, 12, 20]} intensity={0} color="#fff6ea" />
      <group ref={lamps}>
        <pointLight position={[1.6, 2.7, 0]} color="#ffb070" intensity={0} distance={11} decay={1.6} />
        <pointLight position={[-3.8, 2.7, -1.5]} color="#ffb070" intensity={0} distance={10} decay={1.6} />
        <pointLight position={[5.5, 5.8, -1.5]} color="#ffb070" intensity={0} distance={10} decay={1.6} />
        <pointLight position={[0.5, 5.8, 1.5]} color="#ffb070" intensity={0} distance={9} decay={1.6} />
      </group>

      <Site m={m} />
      <House m={m} />

      {/* 01 · facade annotations and dimensions */}
      <Dimension a={[-8, 0.02, 6.2]} b={[6, 0.02, 6.2]} tick={[0, 0, 0.3]} label="14,00" weight={atHero} />
      <Dimension a={[10.2, 0, 4.4]} b={[10.2, 6.55, 4.4]} tick={[0.3, 0, 0]} label="6,55" weight={atHero} />
      <Callout at={[-0.25, 2.4, 5]} n="01" label="Pano de vidro · 10,50 m" weight={atHero} side="left" />
      <Callout at={[9.4, 5.6, 2]} n="02" label="Brise em carvalho" weight={atHero} />
      <Callout at={[7.5, 4.2, 4]} n="03" label="Balanço de 3,00 m" weight={() => atHero() * smooth(0.4, 1, rig.story)} />

      {/* 03 · section marks */}
      <Callout at={[-8.6, 0.4, 0.6]} n="A" label="Corte" weight={atCut} side="left" />
      <Callout at={[1.6, 1.2, -0.4]} n="04" label="Sala · pé-direito 3,00" weight={atCut} />
      <Callout at={[-3.6, 1.4, -3.4]} n="05" label="Cozinha integrada" weight={atCut} side="left" />
      <Callout at={[5.6, 4.4, -2.9]} n="06" label="Suíte com vista leste" weight={atCut} />

      {/* 04 · exploded layers */}
      <group>
        <ExplodeLabel at={[-8.4, 0.6, 4]} n="01" label="Térreo · Arquitetura" weight={atExplode} />
        <ExplodeLabel at={[-4.3, 3.7, 3.6]} n="02" label="Superior · Interiores" weight={atExplode} rise={3.8} />
        <ExplodeLabel at={[-4.3, 6.6, 3.6]} n="03" label="Cobertura · Obra" weight={atExplode} rise={7.6} />
      </group>

      {/* 05 · material */}
      <Callout at={[-3.6, 1.2, -2.9]} n="07" label={<>Bancada · {finish.name}</>} weight={atMaterial} />

      {/* 09 · plan */}
      <Callout at={[1.6, 1.3, 0.4]} n="" label="Estar" weight={atPlan} />
      <Callout at={[-3.6, 1.3, -3.2]} n="" label="Cozinha" weight={atPlan} />
      <Callout at={[9.8, 0.3, 7.8]} n="" label="Piscina" weight={atPlan} />
    </>
  )
}

function ExplodeLabel({ at, n, label, weight, rise = 0 }: { at: [number, number, number]; n: string; label: string; weight: () => number; rise?: number }) {
  const group = useRef<THREE.Group>(null)
  useFrame(() => {
    if (group.current) group.current.position.y = rise * weights().explode
  })
  return (
    <group ref={group}>
      <Callout at={at} n={n} label={label} weight={weight} side="left" />
    </group>
  )
}

export default function FrestaScene({ active, material, wide }: { active: boolean; material: MaterialId; wide: boolean }) {
  return (
    <Canvas
      className={styles.canvas}
      frameloop={active ? "always" : "never"}
      shadows={wide ? "percentage" : false}
      dpr={wide ? [1, 1.75] : [1, 1.5]}
      camera={{ position: keys[0].pos, fov: keys[0].fov, near: 0.5, far: 200 }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
      aria-hidden="true"
      onCreated={({ gl, scene }) => {
        gl.localClippingEnabled = true
        scene.background = DAY.clone()
        scene.fog = new THREE.Fog(DAY.clone(), 70, 140)
      }}
    >
      <Rig material={material} />
    </Canvas>
  )
}
