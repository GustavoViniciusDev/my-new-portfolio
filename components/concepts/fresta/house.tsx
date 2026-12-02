"use client"

import type * as THREE from "three"
import type { FrestaMaterials } from "./materials"

/*
 * The house, built from boxes in metres. Ground floor x -8..6, z -6..5; upper floor x -4..9, z -5..4
 * (3 m cantilever to the east, with an oak brise); roof slab on top. Front facade faces +z.
 * Each floor is its own group so the scene can explode them, and the section/plan cuts reveal the rooms.
 */

type V3 = [number, number, number]

function Box({ p, s, m, shadow = true }: { p: V3; s: V3; m: THREE.Material; shadow?: boolean }) {
  return (
    <mesh position={p} material={m} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  )
}

/** Live handles to the moving parts, filled by callback refs and read by the scene every frame. */
export const parts = {
  root: null as THREE.Group | null,
  upper: null as THREE.Group | null,
  roof: null as THREE.Group | null,
  island: null as THREE.Mesh | null,
  feature: null as THREE.Mesh | null,
}

const FLOOR = 0.2 // top of the ground slab
const UP = 3.45 // top of the upper slab

export function House({ m }: { m: FrestaMaterials }) {
  return (
    <group ref={(o) => void (parts.root = o)}>
      <group>
        {/* slab and walls */}
        <Box p={[-1, 0.1, -0.5]} s={[14, 0.2, 11]} m={m.soft} />
        <Box p={[-1, 1.6, -5.875]} s={[14, 3.2, 0.25]} m={m.white} />
        <Box p={[-7.875, 1.6, -0.5]} s={[0.25, 3.2, 11]} m={m.white} />
        <Box p={[5.875, 1.6, -4]} s={[0.25, 3.2, 4]} m={m.white} />
        <Box p={[5.875, 1.6, 3.5]} s={[0.25, 3.2, 3]} m={m.white} />
        <Box p={[5.9, 1.7, 0]} s={[0.05, 3, 4]} m={m.glass} shadow={false} />
        <Box p={[-6.75, 1.6, 4.875]} s={[2.5, 3.2, 0.25]} m={m.white} />
        <Box p={[5.5, 1.6, 4.875]} s={[1, 3.2, 0.25]} m={m.white} />
        {/* the long glass front, 10 m, with slim mullions */}
        <Box p={[-0.25, 1.7, 4.92]} s={[10.5, 3, 0.05]} m={m.glass} shadow={false} />
        {[-5, -2.5, 0, 2.5, 5].map((x) => (
          <Box key={x} p={[x, 1.7, 4.92]} s={[0.06, 3, 0.1]} m={m.dark} />
        ))}
        {/* terrace roof over the part the upper floor does not cover */}
        <Box p={[-6, 3.325, -0.5]} s={[4, 0.25, 11]} m={m.white} />
        <Box p={[-6, 3.6, 4.9]} s={[4, 0.3, 0.12]} m={m.white} />

        {/* kitchen: counter along the back, island with a swappable top */}
        <Box p={[-4.9, FLOOR + 0.45, -5.4]} s={[5, 0.9, 0.65]} m={m.white} />
        <Box p={[-4.9, FLOOR + 0.92, -5.4]} s={[5.1, 0.05, 0.7]} m={m.dark} />
        <Box p={[-4.9, 2.35, -5.55]} s={[5, 0.8, 0.4]} m={m.oak} />
        <Box p={[-3.6, FLOOR + 0.44, -3.4]} s={[3.1, 0.88, 0.95]} m={m.white} />
        <mesh ref={(o) => void (parts.island = o)} position={[-3.6, FLOOR + 0.92, -3.4]} material={m.finish.carvalho} castShadow receiveShadow>
          <boxGeometry args={[3.3, 0.08, 1.1]} />
        </mesh>
        {[-4.6, -3.6, -2.6].map((x) => (
          <group key={x} position={[x, FLOOR, -2.6]}>
            <Box p={[0, 0.65, 0]} s={[0.4, 0.06, 0.4]} m={m.oak} />
            <Box p={[0, 0.32, 0]} s={[0.05, 0.64, 0.05]} m={m.dark} />
          </group>
        ))}

        {/* dining */}
        <Box p={[-3.8, FLOOR + 0.74, 1.4]} s={[2.4, 0.06, 1]} m={m.oak} />
        <Box p={[-4.8, FLOOR + 0.36, 1.4]} s={[0.1, 0.72, 0.8]} m={m.oak} />
        <Box p={[-2.8, FLOOR + 0.36, 1.4]} s={[0.1, 0.72, 0.8]} m={m.oak} />
        {[-4.5, -3.8, -3.1].flatMap((x) => [0.7, 2.1].map((z) => (
          <group key={`${x}${z}`} position={[x, FLOOR, z]}>
            <Box p={[0, 0.45, 0]} s={[0.45, 0.06, 0.45]} m={m.fabric} />
            <Box p={[0, 0.75, z < 1.4 ? -0.2 : 0.2]} s={[0.45, 0.55, 0.05]} m={m.fabric} />
            <Box p={[0, 0.22, 0]} s={[0.35, 0.44, 0.35]} m={m.white} shadow={false} />
          </group>
        )))}

        {/* living: feature wall (swappable), rug, sofa, coffee table, plant */}
        <mesh ref={(o) => void (parts.feature = o)} position={[1.6, 1.65, -5.7]} material={m.finish.carvalho} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.9, 0.08]} />
        </mesh>
        <Box p={[1.6, FLOOR + 0.6, -5.3]} s={[3.6, 0.45, 0.6]} m={m.oak} />
        <Box p={[1.6, FLOOR + 0.01, 0.2]} s={[4, 0.02, 3]} m={m.finish.linho} shadow={false} />
        <Box p={[1.6, FLOOR + 0.22, 1.5]} s={[3.4, 0.44, 1]} m={m.fabric} />
        <Box p={[1.6, FLOOR + 0.62, 1.92]} s={[3.4, 0.4, 0.22]} m={m.fabric} />
        <Box p={[0.05, FLOOR + 0.4, 1.5]} s={[0.25, 0.36, 1]} m={m.fabric} />
        <Box p={[3.15, FLOOR + 0.4, 1.5]} s={[0.25, 0.36, 1]} m={m.fabric} />
        <Box p={[1.6, FLOOR + 0.18, -0.4]} s={[1.4, 0.36, 0.8]} m={m.finish.travertino} />
        <group position={[4.6, FLOOR, -4.6]}>
          <mesh position={[0, 0.25, 0]} material={m.accent} castShadow>
            <cylinderGeometry args={[0.28, 0.22, 0.5, 20]} />
          </mesh>
          <mesh position={[0, 1.1, 0]} material={m.tree} castShadow>
            <icosahedronGeometry args={[0.6, 1]} />
          </mesh>
        </group>

        {/* stair to the upper floor, along the west wall */}
        {Array.from({ length: 16 }, (_, i) => (
          <Box key={i} p={[-7.1, FLOOR + 0.1 + i * 0.2, 3.3 - i * 0.28]} s={[1.1, 0.06, 0.3]} m={m.oak} />
        ))}
        <Box p={[-6.5, 1.8, 1.2]} s={[0.04, 3.2, 4.6]} m={m.glass} shadow={false} />
      </group>

      <group ref={(o) => void (parts.upper = o)}>
        <Box p={[2.5, 3.325, -0.5]} s={[13, 0.25, 9]} m={m.soft} />
        <Box p={[2.5, UP + 1.4, -4.875]} s={[13, 2.8, 0.25]} m={m.white} />
        <Box p={[-3.875, UP + 1.4, -0.5]} s={[0.25, 2.8, 9]} m={m.white} />
        {/* front: solid band, window strip, solid band */}
        <Box p={[2.5, UP + 0.45, 3.875]} s={[13, 0.9, 0.25]} m={m.white} />
        <Box p={[2.5, UP + 2.5, 3.875]} s={[13, 0.6, 0.25]} m={m.white} />
        <Box p={[2.5, UP + 1.55, 3.92]} s={[12.6, 1.3, 0.05]} m={m.glass} shadow={false} />
        {/* east: full glass behind an oak brise */}
        <Box p={[8.94, UP + 1.4, -0.5]} s={[0.05, 2.8, 8.7]} m={m.glass} shadow={false} />
        {Array.from({ length: 17 }, (_, i) => (
          <Box key={i} p={[9.35, UP + 1.4, -4.6 + i * 0.52]} s={[0.07, 2.8, 0.2]} m={m.oak} />
        ))}
        {/* suite */}
        <Box p={[5.6, UP + 0.25, -2.9]} s={[2.2, 0.5, 2.3]} m={m.fabric} />
        <Box p={[5.6, UP + 0.53, -2.9]} s={[2.1, 0.08, 2.2]} m={m.finish.linho} />
        <Box p={[5.6, UP + 0.75, -4.65]} s={[2.6, 1.5, 0.14]} m={m.oak} />
        <Box p={[5.15, UP + 0.65, -3.75]} s={[0.7, 0.16, 0.4]} m={m.white} />
        <Box p={[6.05, UP + 0.65, -3.75]} s={[0.7, 0.16, 0.4]} m={m.white} />
        <Box p={[3.9, UP + 0.25, -4.4]} s={[0.5, 0.5, 0.45]} m={m.oak} />
        <Box p={[7.3, UP + 0.25, -4.4]} s={[0.5, 0.5, 0.45]} m={m.oak} />
        <Box p={[2.6, UP + 1.4, -1]} s={[0.12, 2.8, 7]} m={m.white} />
        {/* study and wardrobe */}
        <Box p={[-3.4, UP + 1.2, -2.6]} s={[0.6, 2.4, 3.6]} m={m.oak} />
        <Box p={[0.4, UP + 0.74, 3.3]} s={[2.4, 0.05, 0.7]} m={m.oak} />
        <Box p={[0.4, UP + 0.24, 2.9]} s={[0.5, 0.48, 0.5]} m={m.fabric} />
        <Box p={[6.5, UP + 0.01, 1.4]} s={[2.4, 0.02, 1.6]} m={m.finish.linho} shadow={false} />
        <Box p={[6.5, UP + 0.2, 1.4]} s={[1.6, 0.4, 0.8]} m={m.fabric} />
      </group>

      <group ref={(o) => void (parts.roof = o)}>
        <Box p={[2.5, 6.4, -0.5]} s={[13.6, 0.3, 9.6]} m={m.white} />
        <Box p={[2.5, 6.62, 4.25]} s={[13.6, 0.15, 0.1]} m={m.white} />
      </group>
    </group>
  )
}

const TREES: { p: V3; r: number; h: number }[] = [
  { p: [-10.5, 0, 9], r: 1.5, h: 2.2 },
  { p: [-11, 0, -7], r: 1.9, h: 2.8 },
  { p: [12.5, 0, -7.5], r: 1.6, h: 2.5 },
  { p: [-5, 0, 11], r: 1.1, h: 1.7 },
  { p: [13.5, 0, 11.5], r: 1.2, h: 1.9 },
  { p: [3, 0, -9], r: 1.3, h: 2 },
]

/** Base board, pool, path, model trees and one 1.75 m scale figure. Not part of the explode. */
export function Site({ m }: { m: FrestaMaterials }) {
  return (
    <group>
      <mesh position={[1, -0.3, 1.5]} material={m.base} receiveShadow>
        <boxGeometry args={[30, 0.6, 26]} />
      </mesh>
      <mesh position={[1, -0.9, 1.5]} material={m.baseEdge}>
        <boxGeometry args={[30.4, 0.6, 26.4]} />
      </mesh>
      {/* pool */}
      <Box p={[9.8, 0.06, 7.8]} s={[7.6, 0.12, 3.6]} m={m.white} />
      <mesh position={[9.8, 0.13, 7.8]} material={m.water} receiveShadow>
        <boxGeometry args={[7, 0.02, 3]} />
      </mesh>
      {/* stepping stones to the door */}
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} p={[-6.2 + (i % 2) * 0.3, 0.02, 6.2 + i * 1.3]} s={[1.2, 0.04, 0.8]} m={m.soft} />
      ))}
      {TREES.map(({ p, r, h }, i) => (
        <group key={i} position={p}>
          <mesh position={[0, h / 2, 0]} material={m.tree} castShadow>
            <cylinderGeometry args={[0.07, 0.1, h, 8]} />
          </mesh>
          <mesh position={[0, h + r * 0.7, 0]} material={m.tree} castShadow receiveShadow>
            <icosahedronGeometry args={[r, 1]} />
          </mesh>
        </group>
      ))}
      <group position={[7.2, 0, 10.4]}>
        <mesh position={[0, 0.78, 0]} material={m.tree} castShadow>
          <capsuleGeometry args={[0.17, 1.05, 4, 12]} />
        </mesh>
        <mesh position={[0, 1.6, 0]} material={m.tree} castShadow>
          <sphereGeometry args={[0.13, 16, 12]} />
        </mesh>
      </group>
    </group>
  )
}
