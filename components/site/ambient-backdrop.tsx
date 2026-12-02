"use client"

import { useEffect, useRef } from "react"

/*
 * Page backdrop: slow ember smoke (domain-warped fbm) in a tiny fragment shader, a faint cool
 * counter-wisp, a light that trails the cursor, and a static dot lattice in CSS on top.
 *
 * Cost control:
 * - drawn at 0.5x (0.4x on phones) of CSS pixels and upscaled: the smoke is soft, nobody sees it;
 * - capped at 30 fps, and not drawn at all while the pinned home stage covers the screen
 *   (a sentinel at the bottom of the track says when), or while the tab is hidden;
 * - one frame only under reduced motion; plain CSS gradient if WebGL is unavailable.
 */

const vert = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"

const frag = `precision mediump float;
uniform vec2 res;uniform float t,sc;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/res;
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y;
  vec2 s=p+vec2(0.,sc*.12);
  vec2 q=vec2(fbm(s*1.5+vec2(0.,t*.035)),fbm(s*1.5+vec2(5.2,1.3)-t*.025));
  float f=fbm(s*1.7+q*1.8+vec2(t*.012,-t*.03));
  vec3 col=vec3(.031,.031,.039);
  float band=.6+.4*sin(s.x*1.4-s.y*.8+t*.06);
  col+=vec3(1.,.416,.102)*smoothstep(.5,.95,f)*band*.19;
  col+=vec3(1.,.62,.36)*smoothstep(.76,1.,f)*band*.08;
  col+=vec3(.36,.44,.62)*smoothstep(.5,.85,q.y)*(1.-band)*.06;
  float d=length(p-m);
  col+=vec3(1.,.45,.16)*.07*exp(-d*d*5.);
  vec2 v=uv-.5;col*=1.-dot(v,v)*1.1;
  col+=(h(gl_FragCoord.xy+fract(t))-.5)/200.;
  gl_FragColor=vec4(col,1.);
}`

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" })
    if (!gl) return
    canvas.dataset.on = ""

    const shader = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      delete canvas.dataset.on
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    // One oversized triangle covers the screen.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "a")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, "res")
    const uT = gl.getUniformLocation(prog, "t")
    const uSc = gl.getUniformLocation(prog, "sc")
    const uM = gl.getUniformLocation(prog, "m")

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const scale = window.innerWidth < 820 ? 0.4 : 0.5
    let w = 1
    let h = 1
    const size = () => {
      w = Math.max(1, Math.round(window.innerWidth * scale))
      h = Math.max(1, Math.round(window.innerHeight * scale))
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
      dirty = true
    }

    // Pointer in the shader's space: centred, y up, in units of screen height. Rests low-centre.
    let tmx = 0
    let tmy = -0.25
    let mx = tmx
    let my = tmy
    const onPointer = (e: PointerEvent) => {
      tmx = (e.clientX - window.innerWidth / 2) / window.innerHeight
      tmy = (window.innerHeight / 2 - e.clientY) / window.innerHeight
    }

    let raf = 0
    let last = 0
    let dirty = true
    let covered = false
    const t0 = performance.now()
    const draw = (now: number) => {
      mx += (tmx - mx) * 0.08
      my += (tmy - my) * 0.08
      gl.uniform1f(uT, reduced ? 12 : (now - t0) / 1000)
      gl.uniform1f(uSc, window.scrollY / window.innerHeight)
      gl.uniform2f(uM, mx, my)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      dirty = false
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 33) return
      last = now
      draw(now)
    }
    const running = () => !covered && !document.hidden
    const sync = () => {
      cancelAnimationFrame(raf)
      raf = 0
      if (!running()) return
      if (reduced) {
        if (dirty) draw(performance.now())
        return
      }
      raf = requestAnimationFrame(loop)
    }

    // The home stage is opaque while pinned: no point drawing under it.
    const sentinel = document.querySelector("[data-cover-end]")
    const io = sentinel
      ? new IntersectionObserver(([e]) => {
          covered = !e.isIntersecting && e.boundingClientRect.top > 0
          sync()
        })
      : null
    if (sentinel) io!.observe(sentinel)

    const onResize = () => {
      size()
      sync()
    }
    size()
    sync()
    window.addEventListener("resize", onResize, { passive: true })
    window.addEventListener("pointermove", onPointer, { passive: true })
    document.addEventListener("visibilitychange", sync)
    canvas.addEventListener("webglcontextlost", () => cancelAnimationFrame(raf))

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onPointer)
      document.removeEventListener("visibilitychange", sync)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }, [])

  return (
    <div aria-hidden="true" className="backdrop">
      <canvas ref={canvasRef} className="backdrop__smoke" />
      <div className="backdrop__dots" />
    </div>
  )
}
