import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { TL, clamp, inOutCubic, mix, outCubic, span } from "./timeline"

/**
 * The home's WebGL stage, imperative three.js (no React in the render loop).
 *
 * Act 1: a laptop floats up and opens; its screen is card 0, playing a real case.
 * Act 2: the camera dives until the screen fills the view, then the screen detaches onto a fixed
 *        3D rail and the rest of the work follows it as one continuous ribbon of live cards.
 * Act 3: each card leaves the rail straight into its slot of a calm grid.
 *
 * Everything is a pure function of scroll progress p, so scrolling back reverses it exactly.
 */

export type SceneItem =
  | { kind: "video"; src: string; poster: string }
  | { kind: "image"; src: string }
  | { kind: "canvas"; canvas: HTMLCanvasElement }

export type Rect = { x: number; y: number; w: number; h: number }

export type GalleryScene = {
  /**
   * p: scroll progress; time: seconds; px/py: smoothed pointer in -1..1.
   * busy: something the user drives is moving (scroll, drag, pointer). When false the scene drops to 30 fps.
   */
  render: (p: number, time: number, px: number, py: number, busy?: boolean) => void
  resize: (w: number, h: number) => void
  /** Screen-space rect (CSS px) of grid slot i, for the accessible link overlay. */
  gridRect: (i: number) => Rect
  gridCount: () => number
  setActive: (active: boolean) => void
  /** Spring-driven extra rotation (radians) from dragging: laptop yaw/pitch, phone yaw/pitch. */
  setSpin: (laptopYaw: number, laptopPitch: number, phoneYaw: number, phonePitch: number) => void
  dispose: () => void
}

const CARD_W = 2.1
const CARD_H = 1.32
const GAP = 0.03
const STEP = CARD_W + GAP
const NX = 28
const NY = 3
const GZ = 8
const FOV = 35
const DEG = Math.PI / 180
const PH0 = -1.5
const PH1 = Math.PI * 2 + 1.35
const SAMPLES = 1200

const vertexShader = /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`

// Analytic rounded rect, cover fit, placeholder until ready, faint light edge, never mirrored from behind.
// No colorspace chunk on purpose: textures are raw sRGB and are written out untouched (true colours).
const fragmentShader = /* glsl */ `
uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius,flash,power;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  c=mix(vec3(.02),c,power);
  float edge=smoothstep(-.012-px,-.012,d);
  c=mix(c,vec3(1.),edge*.1);
  c=mix(c,vec3(1.),flash);
  gl_FragColor=vec4(c,a);
}`

type Card = {
  i: number
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  video?: HTMLVideoElement
  textures: THREE.Texture[]
}

/* ---------- laptop model ---------- */

/**
 * public/models/laptop.glb (scripts/build-models.mjs). Positions in the model's own metres:
 * the hinge axis, the floor under its feet, and the centre of the screen area the video covers.
 * k scales it so that screen is exactly one card wide.
 */
const LAPTOP = {
  url: "/models/laptop.glb",
  lid: "Lid_2",
  hinge: [0, 0, -0.121],
  floor: -0.011,
  // Sits a hair below the true centre so the webcam stays visible in the top bezel.
  screen: [0, 0.1195, -0.124],
  k: CARD_W / 0.3514,
} as const

/** public/models/phone.glb, same scale as the laptop. Screen centre and size in model metres. */
const PHONE = {
  url: "/models/phone.glb",
  screen: { y: 0.08165, z: 0.0046, w: 0.073, h: 0.1585, radius: 0.0085 },
  // Stood beside the laptop on the desk, leaning back a touch and turned toward the camera.
  pos: [1.5, 0, 0.5],
  // Relative to the laptop, which is itself turned about -0.42 rad on the desk.
  yaw: 0.25,
  lean: -0.16,
  /** On narrow screens the phone takes the laptop's place, centred and larger. */
  heroScale: 1.55,
} as const

/** Soft blurred rounded-rect shadow; `spread` is the blur as a share of the canvas. */
function shadowTexture(w: number, h: number, spread: number, alpha: number) {
  const c = document.createElement("canvas")
  c.width = 512
  c.height = Math.round((512 * h) / w)
  const ctx = c.getContext("2d")!
  const blur = c.width * spread
  // Draw the rect off-canvas so only its blurred shadow lands on it.
  ctx.shadowColor = `rgba(0,0,0,${alpha})`
  ctx.shadowBlur = blur
  ctx.shadowOffsetX = c.width * 2
  ctx.fillStyle = "#000"
  ctx.beginPath()
  ctx.roundRect(blur * 1.2 - c.width * 2, blur * 1.2, c.width - blur * 2.4, c.height - blur * 2.4, blur * 0.5)
  ctx.fill()
  return new THREE.CanvasTexture(c)
}

// A faint diagonal reflection across the screen glass.
const sheenFragment = /* glsl */ `
uniform float opacity;varying vec2 vUv;
void main(){
  float t=vUv.x*.55+vUv.y*.9;
  float band=smoothstep(.55,.85,t)*(1.-smoothstep(.85,1.25,t));
  float top=smoothstep(.55,1.,vUv.y)*.35;
  gl_FragColor=vec4(vec3(1.),(band+top)*opacity);
}`

/**
 * A product-shot studio built from emissive panels, rendered once into the environment map.
 * Each panel is placed for the reflection it should leave on the laptop.
 */
function studioEnvironment() {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x060607)
  const panel = (w: number, h: number, color: number, power: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide, toneMapped: false }),
    )
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  panel(9, 5, 0xffffff, 1.6, [0, 7, -6]) // big overhead box behind the laptop: the long sheen on the deck and lid
  panel(1.2, 7, 0xe9f0ff, 2.4, [-7, 2, 1]) // cool strip, left: highlight down the rounded edges
  panel(1.2, 7, 0xffffff, 1.4, [7, 2, -1]) // dimmer strip, right
  panel(5, 0.8, 0xffffff, 2.2, [0, 4, 8]) // thin strip in front: the glint across the glass bezel
  panel(4, 1, 0xff6a1a, 2.6, [-5, 0.5, -7]) // papaya kicker behind-left (DESIGN.md §6)
  return room
}

export function createGalleryScene(canvas: HTMLCanvasElement, items: SceneItem[], opts: { reduced: boolean; projectCount: number; phone?: { src: string; poster: string }; lead?: number }): GalleryScene {
  // Resolution is adaptive: start sharp (phones need ~2x for the device screens to read), step down
  // in 0.25 increments whenever frames run long, step back up only after a sustained fast stretch.
  const small = window.innerWidth < 820
  const maxDpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5)
  const minDpr = Math.min(maxDpr, small ? 1.25 : 1)
  let dpr = maxDpr
  // MSAA only where pixels are big; at 1.5x and up the shader edges are already smooth and MSAA is pure cost.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: maxDpr < 1.5, alpha: true, powerPreference: "high-performance" })
  renderer.setClearColor(0, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setPixelRatio(dpr)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)

  // Neutral keeps the cases' brand colours and the papaya rim true; the card shader skips it anyway.
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1

  let disposed = false
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = studioEnvironment()
  const envRT = pmrem.fromScene(room, 0.02)
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  pmrem.dispose()
  scene.environment = envRT.texture

  // Cool key from above, papaya rim from behind-left (DESIGN.md §6).
  const key = new THREE.DirectionalLight(0xe8efff, 1.4)
  key.position.set(1.5, 4, 3)
  const rim = new THREE.DirectionalLight(0xff6a1a, 1.2)
  rim.position.set(-4, 1.5, -6)
  scene.add(key, rim)

  /* ---------- ribbon rail (fixed path, read back by arc length) ---------- */
  const pathP: THREE.Vector3[] = []
  const pathT: THREE.Vector3[] = []
  let PATH_L = 1
  let pathYScale = -1
  // Portrait screens are much taller than the rail; stretch it vertically so the ribbon uses the height.
  function buildPath(yScale: number) {
    pathYScale = yScale
    pathP.length = pathT.length = 0
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 160; i++) {
      const t = i / 160
      const ph = mix(PH0, PH1, t)
      const cs = Math.cos(ph)
      const u = 2 * t - 1
      // A shallow arc close to the camera, then long runs far behind it.
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs
      const edge = 0.84 + 0.5 * clamp((0.14 - t) / 0.14) + 0.8 * clamp((t - 0.84) / 0.16)
      pts.push(
        new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, yScale * 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth),
      )
    }
    const path = new THREE.CatmullRomCurve3(pts, false, "centripetal")
    path.arcLengthDivisions = 1500
    PATH_L = path.getLength()
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES
      pathP.push(path.getPointAt(u))
      pathT.push(path.getTangentAt(u))
    }
  }
  const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
    const f = clamp(s / PATH_L) * SAMPLES
    const i = Math.min(SAMPLES - 1, Math.floor(f))
    const k = f - i
    op.lerpVectors(pathP[i], pathP[i + 1], k)
    ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize()
  }

  /* ---------- cards ---------- */
  const loader = new THREE.TextureLoader()
  const raw = (t: THREE.Texture) => {
    t.colorSpace = THREE.NoColorSpace
    t.minFilter = THREE.LinearFilter
    t.magFilter = THREE.LinearFilter
    t.generateMipmaps = false
    return t
  }
  const fit = (mat: THREE.ShaderMaterial, w: number, h: number, ca = CARD_W / CARD_H) => {
    const va = w / h
    mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca)
  }

  const cards: Card[] = items.map((item, i) => {
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY)
    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        map: { value: null },
        cover: { value: new THREE.Vector2(1, 1) },
        aspect: { value: CARD_W / CARD_H },
        ready: { value: 0 },
        radius: { value: 0.018 },
        flash: { value: 0 },
        power: { value: 1 },
      },
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    mesh.renderOrder = 2
    scene.add(mesh)
    const card: Card = { i, mesh, textures: [] }
    const setMap = (t: THREE.Texture, w: number, h: number) => {
      mat.uniforms.map.value = t
      fit(mat, w, h)
      mat.uniforms.ready.value = 1
    }

    if (item.kind === "canvas") {
      const t = raw(new THREE.CanvasTexture(item.canvas))
      card.textures.push(t)
      setMap(t, item.canvas.width, item.canvas.height)
    } else if (item.kind === "image") {
      loader.load(item.src, (t) => {
        card.textures.push(raw(t))
        setMap(t, t.image.width, t.image.height)
      })
    } else {
      // Poster first (instant), then the live video once it has a frame.
      loader.load(item.poster, (t) => {
        card.textures.push(raw(t))
        if (mat.uniforms.map.value === null || !(mat.uniforms.map.value instanceof THREE.VideoTexture)) setMap(t, t.image.width, t.image.height)
      })
      if (!opts.reduced) {
        const v = document.createElement("video")
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: i === 0 || i === opts.lead ? "auto" : "metadata", src: item.src })
        v.setAttribute("playsinline", "")
        v.setAttribute("muted", "")
        const vt = raw(new THREE.VideoTexture(v))
        card.textures.push(vt)
        v.addEventListener("loadeddata", () => setMap(vt, v.videoWidth, v.videoHeight), { once: true })
        card.video = v
      }
    }
    return card
  })

  // The laptop screen may play another project than card 0 (picked per visit); card 0 takes back its
  // own material once the iris has shut, before it detaches onto the rail.
  const leadCard = opts.lead ? cards[opts.lead] : undefined
  const card0Mat = cards[0].mesh.material

  /* ---------- laptop ---------- */
  // The model is built with its lid upright (90°): that is the pivot's zero, as the pose below expects.
  const laptop = new THREE.Group()
  const softShadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(3.6, 2.7, 0.16, 0.85), transparent: true, depthWrite: false })
  const contactMat = new THREE.MeshBasicMaterial({ map: shadowTexture(2.45, 1.75, 0.035, 1), transparent: true, depthWrite: false })
  const sheenMat = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: sheenFragment,
    uniforms: { opacity: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const softGeo = new THREE.PlaneGeometry(3.6, 2.7)
  const contactGeo = new THREE.PlaneGeometry(2.45, 1.75)
  const sheenGeo = new THREE.PlaneGeometry(CARD_W, CARD_H)

  const softShadow = new THREE.Mesh(softGeo, softShadowMat)
  softShadow.rotation.x = -Math.PI / 2
  softShadow.position.set(0, -0.02, 0.06)
  softShadow.renderOrder = -2
  const contact = new THREE.Mesh(contactGeo, contactMat)
  contact.rotation.x = -Math.PI / 2
  contact.position.set(0, -0.004, 0)
  contact.renderOrder = -1

  const pivot = new THREE.Object3D()
  pivot.position.set(0, (LAPTOP.hinge[1] - LAPTOP.floor) * LAPTOP.k, LAPTOP.hinge[2] * LAPTOP.k)
  const anchor = new THREE.Object3D()
  anchor.position.set(0, (LAPTOP.screen[1] - LAPTOP.hinge[1]) * LAPTOP.k, (LAPTOP.screen[2] - LAPTOP.hinge[2]) * LAPTOP.k)
  const sheen = new THREE.Mesh(sheenGeo, sheenMat)
  sheen.position.copy(anchor.position).z += 0.003
  sheen.renderOrder = 3
  pivot.add(anchor, sheen)
  laptop.add(softShadow, contact, pivot)
  scene.add(laptop)

  type FadeMat = THREE.Material & { userData: { baseOpacity: number; baseTransparent: boolean } }
  const bodyMats: FadeMat[] = []
  const modelDisposables: { dispose: () => void }[] = []
  const track = (m: THREE.Material) => {
    m.userData.baseOpacity = m.opacity
    m.userData.baseTransparent = m.transparent
    bodyMats.push(m as FadeMat)
  }
  track(softShadowMat)
  track(contactMat)
  let laptopReady = false
  let laptopModel: THREE.Object3D | null = null
  // The lid is re-parented to the hinge, so it has to be hidden on its own.
  let laptopLid: THREE.Object3D | null = null
  const spin = { ly: 0, lx: 0, py: 0, px: 0 }

  /** Takes over a loaded model's materials: fades with the laptop body, disposed with the scene. */
  const adopt = (model: THREE.Object3D) =>
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.frustumCulled = false
      modelDisposables.push(o.geometry)
      for (const m of [o.material].flat() as THREE.MeshPhysicalMaterial[]) {
        // Transmission costs a second scene pass every frame; a plain see-through keycap reads the same here.
        if (m.transmission > 0) {
          m.transmission = 0
          m.transparent = true
          m.opacity = Math.min(m.opacity, 0.6)
        }
        for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.emissiveMap, m.specularColorMap, m.specularIntensityMap])
          if (t) modelDisposables.push(t)
        modelDisposables.push(m)
        track(m)
      }
    })

  const loader3d = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader3d.load(
    LAPTOP.url,
    (gltf) => {
      if (disposed) return
      const model = gltf.scene
      laptopModel = model
      model.scale.setScalar(LAPTOP.k)
      model.position.y = -LAPTOP.floor * LAPTOP.k
      laptop.add(model)
      // Hinge the lid: attach keeps its world pose, so the pivot must be at rest when it happens.
      const lid = model.getObjectByName(LAPTOP.lid)
      const rest = pivot.rotation.x
      pivot.rotation.x = 0
      laptop.updateMatrixWorld(true)
      if (lid) {
        pivot.attach(lid)
        laptopLid = lid
      }
      pivot.rotation.x = rest
      adopt(model)
      laptopReady = true
    },
    undefined,
    () => {
      // No body: the screen still flies in on its own.
      laptopReady = true
    },
  )


  /* ---------- phone (the same case, mobile layout) ---------- */
  const phoneRig = new THREE.Group()
  phoneRig.position.set(PHONE.pos[0], PHONE.pos[1], PHONE.pos[2])
  phoneRig.rotation.set(PHONE.lean, PHONE.yaw, 0, "YXZ")
  phoneRig.visible = false
  laptop.add(phoneRig)
  const phoneScreenMat = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: fragmentShader
      .replace("uniform sampler2D map;", "uniform sampler2D map;uniform float opacity;")
      .replace("gl_FragColor=vec4(c,a);", "gl_FragColor=vec4(c,a*opacity);"),
    transparent: true,
    uniforms: {
      map: { value: null },
      cover: { value: new THREE.Vector2(1, 1) },
      aspect: { value: PHONE.screen.w / PHONE.screen.h },
      ready: { value: 0 },
      radius: { value: PHONE.screen.radius / PHONE.screen.h },
      flash: { value: 0 },
      power: { value: 0 },
      opacity: { value: 1 },
    },
  })
  const phoneScreenGeo = new THREE.PlaneGeometry(PHONE.screen.w * LAPTOP.k, PHONE.screen.h * LAPTOP.k)
  const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat)
  phoneScreen.position.set(0, PHONE.screen.y * LAPTOP.k, PHONE.screen.z * LAPTOP.k)
  phoneScreen.renderOrder = 2
  phoneRig.add(phoneScreen)
  let phoneVideo: HTMLVideoElement | undefined
  const phoneTextures: THREE.Texture[] = []
  const setPhoneMap = (t: THREE.Texture, w: number, h: number) => {
    phoneScreenMat.uniforms.map.value = t
    fit(phoneScreenMat, w, h, PHONE.screen.w / PHONE.screen.h)
    phoneScreenMat.uniforms.ready.value = 1
  }
  if (opts.phone) {
    const { src, poster } = opts.phone
    loader3d.load(PHONE.url, (gltf) => {
      if (disposed) return
      gltf.scene.scale.setScalar(LAPTOP.k)
      phoneRig.add(gltf.scene)
      adopt(gltf.scene)
      phoneRig.visible = true
    })
    loader.load(poster, (t) => {
      phoneTextures.push(raw(t))
      if (!(phoneScreenMat.uniforms.map.value instanceof THREE.VideoTexture)) setPhoneMap(t, t.image.width, t.image.height)
    })
    if (!opts.reduced) {
      const v = document.createElement("video")
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto", src })
      v.setAttribute("playsinline", "")
      v.setAttribute("muted", "")
      const vt = raw(new THREE.VideoTexture(v))
      phoneTextures.push(vt)
      v.addEventListener("loadeddata", () => setPhoneMap(vt, v.videoWidth, v.videoHeight), { once: true })
      phoneVideo = v
    }
  }

  /* ---------- layout ---------- */
  let W = 1
  let H = 1
  let asp = 1
  let cols = Math.min(4, opts.projectCount)
  let rows = Math.ceil(opts.projectCount / cols)
  let tanH = Math.tan((FOV * DEG) / 2)

  let layoutDirty = true
  function resize(w: number, h: number) {
    layoutDirty = true
    W = Math.max(1, w)
    H = Math.max(1, h)
    asp = W / H
    // Portrait screens: two columns, so each site stays readable.
    cols = Math.min(asp < 0.9 ? 2 : 4, opts.projectCount)
    rows = Math.ceil(opts.projectCount / cols)
    renderer.setSize(W, H, false)
    camera.aspect = asp
    // Below 16:9, keep the horizontal view fixed so the ribbon is never squashed.
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV
    camera.updateProjectionMatrix()
    tanH = Math.tan((camera.fov * DEG) / 2)
    const ys = asp < 1 ? clamp(0.9 / asp, 1, 2.2) : 1
    if (Math.abs(ys - pathYScale) > 0.05) buildPath(ys)
  }

  function grid(i: number) {
    const vh = 2 * GZ * tanH
    const vw = vh * asp
    // Fit the cards between the ticket above and the chapter navigation below.
    const narrow = W < 560
    const top = narrow ? 150 : 245
    const bottom = narrow ? 70 : 82
    const gap = narrow ? 10 : 16
    const rowGap = narrow ? 34 : 42
    const aspect = CARD_W / CARD_H
    const availableHeight = Math.max(rows, H - top - bottom - rowGap * (rows - 1))
    const width = Math.min((W * 0.92 - gap * (cols - 1)) / cols, availableHeight * aspect / rows)
    const height = width / aspect
    const c = i % cols
    const r = Math.floor(i / cols)
    const x = (c - (cols - 1) / 2) * (width + gap)
    const y = (bottom - top) / 2 + ((rows - 1) / 2 - r) * (height + rowGap)
    return { x: x * vw / W, y: y * vh / H, w: width * vw / W, h: height * vh / H, vw, vh, c, r }
  }

  /* ---------- poses ---------- */
  const op = new THREE.Vector3()
  const ot = new THREE.Vector3()
  const up = new THREE.Vector3()
  const vp = new THREE.Vector3()
  const Y = new THREE.Vector3(0, 1, 0)
  const tmpA = new Float32Array((NX + 1) * (NY + 1) * 3)
  const tmpB = new Float32Array((NX + 1) * (NY + 1) * 3)

  function ribbonInto(out: Float32Array, centre: number) {
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = (iy * (NX + 1) + ix) * 3
        at(centre + (ix / NX - 0.5) * CARD_W, op, ot)
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize()
        vp.copy(op).addScaledVector(up, (0.5 - iy / NY) * CARD_H)
        out[k] = vp.x
        out[k + 1] = vp.y
        out[k + 2] = vp.z
      }
  }

  function screenInto(out: Float32Array) {
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = (iy * (NX + 1) + ix) * 3
        vp.set((ix / NX - 0.5) * CARD_W, (0.5 - iy / NY) * CARD_H, 0).applyMatrix4(anchor.matrixWorld)
        out[k] = vp.x
        out[k + 1] = vp.y
        out[k + 2] = vp.z
      }
  }

  function gridInto(out: Float32Array, i: number, q: number) {
    const g = grid(i)
    const dx = (g.c - (cols - 1) / 2) * 1.2
    const dy = g.r < rows / 2 ? 1 : -1
    const centre = cols === 3 ? g.c === 1 : false
    const ox = dx * g.vw * 0.62 * (1 - q)
    const oy = dy * g.vh * (centre ? 0.95 : 0.34) * (1 - q)
    const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy
    const cs = Math.cos(tilt)
    const sn = Math.sin(tilt)
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = (iy * (NX + 1) + ix) * 3
        const x = (ix / NX - 0.5) * g.w
        const y = (0.5 - iy / NY) * g.h
        out[k] = g.x + ox + x * cs - y * sn
        out[k + 1] = g.y + oy + x * sn + y * cs
        out[k + 2] = -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
      }
  }

  function write(card: Card, src: Float32Array, blend?: Float32Array, t = 0) {
    const pos = card.mesh.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    if (blend) for (let k = 0; k < arr.length; k++) arr[k] = src[k] + (blend[k] - src[k]) * t
    else arr.set(src)
    pos.needsUpdate = true
  }

  const centreV = new THREE.Vector3()
  let introStart = -1

  function poseLaptop(p: number, time: number, px: number, py: number) {
    // The entrance waits for the model, so it never plays to an empty desk.
    if (introStart < 0 && laptopReady) introStart = time
    const since = introStart < 0 ? -1 : time - introStart
    const it = opts.reduced ? 1 : outCubic(clamp(since / 1.8))
    const lidOpen = opts.reduced ? 1 : outCubic(clamp((since - 0.35) / 1.5))
    const d = inOutCubic(span(p, TL.dive))
    const free = 1 - d

    const narrow = asp < 0.9
    // Narrow: frame the phone so its screen fills about half the view height (the FOV there is very wide).
    const d0 = narrow ? (PHONE.screen.h * LAPTOP.k * PHONE.heroScale) / (2 * tanH * 0.5) : 7.4
    const visH0 = 2 * d0 * tanH
    const dEnd = narrow
      ? ((PHONE.screen.h * LAPTOP.k * PHONE.heroScale) / (2 * tanH)) * 0.9
      : (CARD_W / (2 * tanH * asp)) * 0.94

    // Screen centre glides from the desk pose to dead-centre, filling the width.
    centreV.set(0, mix((narrow ? -0.05 : 0.05) * visH0, 0, d), -mix(d0, dEnd, d))
    centreV.y -= (1 - it) * visH0 * 0.5
    centreV.y += Math.sin(time * 1.1) * 0.03 * free

    const ry = mix((narrow ? -0.22 : -0.42) + px * 0.16 + Math.sin(time * 0.6) * 0.03, 0, d) + (1 - it) * 0.8 + spin.ly * free
    const rx = 0.3 - py * 0.07 * free + spin.lx * free

    // Narrow screens: the phone is the hero device, centred where the laptop would stand.
    if (laptopModel) laptopModel.visible = !narrow
    if (laptopLid) laptopLid.visible = !narrow
    softShadow.visible = contact.visible = sheen.visible = !narrow
    if (narrow) {
      phoneRig.position.set(0, 0, 0)
      phoneRig.scale.setScalar(PHONE.heroScale)
      phoneRig.rotation.set(PHONE.lean * 0.5 + spin.px * free, 0.22 + spin.py * free, 0, "YXZ")
    } else {
      phoneRig.position.set(PHONE.pos[0], PHONE.pos[1], PHONE.pos[2])
      phoneRig.scale.setScalar(1)
      phoneRig.rotation.set(PHONE.lean + spin.px * free, PHONE.yaw + spin.py * free, 0, "YXZ")
    }
    const lidAngle = mix(4, mix(112, 90 + 0.3 / DEG, d), lidOpen)

    // Place by the screen centre at the reference open angle, then set the real lid angle.
    pivot.rotation.x = -0.3
    laptop.rotation.set(rx, ry, Math.sin(time * 0.8) * 0.015 * free, "YXZ")
    laptop.position.set(0, 0, 0)
    laptop.updateMatrixWorld(true)
    ;(narrow ? phoneScreen : anchor).getWorldPosition(vp)
    laptop.position.copy(centreV).sub(vp)
    pivot.rotation.x = -(lidAngle - 90) * DEG
    laptop.updateMatrixWorld(true)

    const fade = 1 - span(p, TL.body)
    laptop.visible = fade > 0.001
    const fading = fade < 0.999
    for (const m of bodyMats) {
      const want = m.userData.baseTransparent || fading
      if (m.transparent !== want) {
        m.transparent = want
        m.needsUpdate = true
      }
      m.opacity = m.userData.baseOpacity * fade
    }
    phoneScreenMat.uniforms.opacity.value = fade
    phoneScreenMat.uniforms.power.value = clamp(lidOpen * 1.6 - 0.6)
    // The glass reflection goes before the screen fills the view.
    sheenMat.uniforms.opacity.value = 0.09 * fade * (1 - d) * lidOpen
    return lidOpen
  }

  /* ---------- render ---------- */
  let active = true
  let lastDraw = -1
  let lastPoseP = -1
  let lastFrame = 0
  let frames = 0
  let frameSum = 0
  let fastWindows = 0

  /** Frame-time governor: averages one second of frames, then nudges the pixel ratio. */
  function govern(now: number) {
    const dt = lastFrame ? now - lastFrame : 16
    lastFrame = now
    if (dt > 250) return // tab switch or hitch, not load
    frameSum += dt
    if (++frames < 45) return
    const avg = frameSum / frames
    frames = frameSum = 0
    let next = dpr
    if (avg > 21 && dpr > minDpr) {
      next = Math.max(minDpr, dpr - 0.25)
      fastWindows = 0
    } else if (avg < 17.5 && dpr < maxDpr) {
      if (++fastWindows >= 4) {
        next = Math.min(maxDpr, dpr + 0.25)
        fastWindows = 0
      }
    } else fastWindows = 0
    if (next !== dpr) {
      dpr = next
      renderer.setPixelRatio(dpr)
      renderer.setSize(W, H, false)
    }
  }

  function render(p: number, time: number, px: number, py: number, busy = true) {
    govern(performance.now())
    // Idle (nothing the user drives is moving and the laptop intro is over): 30 fps is plenty for
    // the gentle float and for 30 fps video, and halves the GPU work while someone is just reading.
    const introBusy = introStart < 0 || time - introStart < 3.9
    if (!busy && !introBusy && lastDraw >= 0 && time - lastDraw < 1 / 30 - 0.004) return
    lastDraw = time

    const lidOpen = poseLaptop(p, time, px, py)
    // Cards off the laptop only depend on p and the layout: skip their vertex rewrite when neither changed.
    const still = p === lastPoseP && !layoutDirty
    lastPoseP = p
    layoutDirty = false
    const total = PATH_L + cards.length * STEP
    const pr = span(p, TL.ribbon)
    const head = mix(0, total, pr)

    for (const c of cards) {
      const s = head - c.i * STEP
      const end = PATH_L - CARD_W
      let u = c.mesh.material.uniforms

      if (c.i === 0 && p < TL.detach[1] && asp >= 0.9) {
        // The laptop screen, then the detach onto the rail. Hidden until the laptop it sits in has loaded.
        c.mesh.visible = laptopReady || p > TL.dive[0]
        const mat = leadCard && p < TL.detach[0] ? leadCard.mesh.material : card0Mat
        if (c.mesh.material !== mat) c.mesh.material = mat
        u = mat.uniforms
        screenInto(tmpA)
        const q = inOutCubic(span(p, TL.detach))
        if (q > 0) {
          ribbonInto(tmpB, Math.max(s, CARD_W + 0.01))
          write(c, tmpA, tmpB, q)
        } else write(c, tmpA)
        const fl = span(p, TL.flash)
        u.flash.value = Math.sin(fl * Math.PI) * 0.15
        u.power.value = clamp(lidOpen * 1.6 - 0.6)
        continue
      }
      if (c === leadCard && c.mesh.material === cards[0].mesh.material) {
        // Its material is on the laptop screen right now; the card itself is still off the rail.
        c.mesh.visible = false
        continue
      }
      if (still && u.power.value === 1) continue
      u.flash.value = 0
      u.power.value = 1

      if (s < end) {
        c.mesh.visible = s > CARD_W
        if (c.mesh.visible) {
          ribbonInto(tmpA, s)
          write(c, tmpA)
        }
      } else if (c.i < opts.projectCount) {
        // Each card flies to its slot the moment it leaves the rail, so the screen is never empty.
        const st = mix(TL.ribbon[0], TL.ribbon[1], (end + c.i * STEP) / total)
        const q = outCubic(clamp((p - st) / TL.land))
        c.mesh.visible = q > 0.001
        if (c.mesh.visible) {
          gridInto(tmpA, c.i, q)
          write(c, tmpA)
        }
      } else c.mesh.visible = false
    }

    if (phoneVideo) {
      const want = active && phoneRig.visible && laptop.visible
      if (want && phoneVideo.paused) phoneVideo.play().catch(() => {})
      else if (!want && !phoneVideo.paused) phoneVideo.pause()
    }
    // Only cards on screen decode video.
    for (const c of cards) {
      if (!c.video) continue
      const want = active && (c.mesh.visible || (c === leadCard && cards[0].mesh.visible && cards[0].mesh.material === c.mesh.material))
      if (want && c.video.paused) c.video.play().catch(() => {})
      else if (!want && !c.video.paused) c.video.pause()
    }

    renderer.render(scene, camera)
  }

  function gridRect(i: number): Rect {
    const g = grid(i)
    return {
      x: (g.x / g.vw + 0.5) * W - ((g.w / g.vw) * W) / 2,
      y: (0.5 - g.y / g.vh) * H - ((g.h / g.vh) * H) / 2,
      w: (g.w / g.vw) * W,
      h: (g.h / g.vh) * H,
    }
  }

  return {
    render,
    resize,
    gridRect,
    gridCount: () => opts.projectCount,
    setSpin(ly, lx, py2, px2) {
      spin.ly = ly
      spin.lx = lx
      spin.py = py2
      spin.px = px2
    },
    setActive(a) {
      active = a
      if (!a) {
        for (const c of cards) c.video?.pause()
        phoneVideo?.pause()
      }
    },
    dispose() {
      cards[0].mesh.material = card0Mat
      for (const c of cards) {
        c.video?.pause()
        c.video?.removeAttribute("src")
        c.video?.load()
        c.textures.forEach((t) => t.dispose())
        c.mesh.geometry.dispose()
        c.mesh.material.dispose()
      }
      disposed = true
      modelDisposables.forEach((d) => d.dispose())
      phoneVideo?.pause()
      phoneVideo?.removeAttribute("src")
      phoneVideo?.load()
      phoneTextures.forEach((t) => t.dispose())
      phoneScreenGeo.dispose()
      phoneScreenMat.dispose()
      ;[softGeo, contactGeo, sheenGeo].forEach((g) => g.dispose())
      softShadowMat.map?.dispose()
      contactMat.map?.dispose()
      ;[softShadowMat, contactMat, sheenMat].forEach((m) => m.dispose())
      envRT.dispose()
      renderer.dispose()
    },
  }
}
