/**
 * One number drives the home: scroll progress p in 0–1 across the sticky track.
 * DOM overlay and WebGL scene both read these windows, so they can never drift apart.
 */
export const TL = {
  /** Hero chrome (wordmark, script, badge) leaves. */
  heroOut: [0.015, 0.085],
  /** Camera dives into the laptop until the screen fills the view. */
  dive: [0.02, 0.16],
  /** Laptop body fades once the screen covers it. */
  body: [0.13, 0.155],
  /** Plano-sequência: the iris closes on the device screen while the camera is still pushing in, then opens on the headline. */
  irisClose: [0.1, 0.15],
  irisOpen: [0.195, 0.245],
  /** White flash on the screen as it lands (now mostly hidden by the iris). */
  flash: [0.13, 0.17],
  /** The screen detaches and becomes card 0 of the ribbon, entirely while the iris is shut. */
  detach: [0.15, 0.195],
  /** Ribbon slides along its rail. */
  ribbon: [0.2, 0.7],
  /** Headline rises, then the two lines run past each other. */
  rise: [0.16, 0.26],
  run: [0.16, 0.66],
  caption: [0.58, 0.63],
  /** Each card flies to its grid slot over this much scroll once it leaves the rail. */
  land: 0.12,
  rule: [0.8, 0.92],
  /** Grid is interactive past this point. */
  grid: 0.88,
} as const

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const span = (p: number, [a, b]: readonly [number, number]) => clamp((p - a) / (b - a))
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const outCubic = (t: number) => 1 - (1 - t) ** 3
export const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
