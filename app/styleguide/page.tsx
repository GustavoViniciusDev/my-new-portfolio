"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button, RollLabel } from "@/components/ui/button"
import { Magnetic } from "@/components/motion/magnetic"
import { ScrambleText } from "@/components/motion/scramble-text"
import { TextReveal } from "@/components/motion/text-reveal"
import { REDUCED_MOTION, useMediaQuery } from "@/components/motion/use-media-query"
import { LocalClock } from "@/components/site/local-clock"
import { gsap } from "@/lib/gsap"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"
import styles from "./styleguide.module.css"

const BASE = "#08080A"

const COLORS = [
  { name: "Base", token: "base", value: "#08080A", role: "Fundo de tudo" },
  { name: "Surface 1", token: "surface-1", value: "#0F0F12", role: "Cards e seções alternadas" },
  { name: "Surface 2", token: "surface-2", value: "#16161A", role: "Hover e elementos elevados" },
  { name: "Line", token: "line", value: "rgba(255,255,255,.08)", role: "Divisórias e bordas" },
  { name: "Texto", token: "fg", value: "#EDEDEF", role: "Títulos e corpo", contrast: true },
  { name: "Texto suave", token: "fg-muted", value: "#8A8A93", role: "Apoio e labels", contrast: true },
] as const

const DISPLAY_FONTS = [
  {
    id: "clash",
    name: "Clash Display",
    source: "Fontshare, licença gratuita comercial",
    family: "var(--font-clash)",
  },
] as const

type DisplayFont = (typeof DISPLAY_FONTS)[number]

const CASE_VIDEOS = [
  { src: "/cases/vesuno/scroll-720p.mp4", poster: "/cases/vesuno/scroll-poster.jpg" },
  { src: "/cases/karyven/scroll-720p.mp4", poster: "/cases/karyven/scroll-poster.jpg" },
]

function luminance(hex: string) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return ((hi + 0.05) / (lo + 0.05)).toFixed(1).replace(".", ",")
}

function Section({ n, title, id, children }: { n: string; title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="grid gap-10 border-t border-line py-[12vh] md:grid-cols-12">
      <div className="md:col-span-3">
        <ScrambleText as="p" text={n} className="label text-accent" />
        <h2 id={`${id}-title`} className="mt-3 font-display text-title font-medium">
          {title}
        </h2>
      </div>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </section>
  )
}

function Spec({ children }: { children: ReactNode }) {
  return <p className="label mb-4 text-fg-muted">{children}</p>
}

function CaseVideo() {
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [index, setIndex] = useState(0)
  const ref = useRef<HTMLVideoElement>(null)
  const video = CASE_VIDEOS[index]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) el.pause()
    else el.play().catch(() => {})
  }, [reduced, index])

  return (
    <video
      key={video.src}
      ref={ref}
      className={styles.video}
      src={video.src}
      poster={video.poster}
      muted
      playsInline
      preload="metadata"
      onEnded={() => setIndex((i) => (i + 1) % CASE_VIDEOS.length)}
    />
  )
}

function HeroPreview({ font }: { font: DisplayFont }) {
  return (
    <div className={styles.stage}>
      <div className={styles.progress} aria-hidden="true">
        <span />
      </div>
      <div className={cn(styles.bar, "label")}>
        <span className={cn(styles.wordmark, "font-sans normal-case")}>gustavo vinicius</span>
        <nav className={styles.nav} aria-label="Prévia de navegação">
          {["Projetos", "Serviços", "Contato"].map((item) => (
            <button key={item} type="button" className="label">
              <ScrambleText text={item} onView={false} />
            </button>
          ))}
        </nav>
        <LocalClock />
      </div>

      <div className={styles.heroBody}>
        <div className={styles.glow} aria-hidden="true" />
        <p className={styles.title} style={{ fontFamily: font.family }}>
          <span>Sites que</span>
          <span>param o scroll.</span>
        </p>
        <div className={styles.slabWrap} data-cursor="Ver case">
          <div className={styles.slab}>
            <CaseVideo />
          </div>
        </div>
      </div>

      <div className={styles.heroFoot}>
        <ol className={cn(styles.index, "label")}>
          <li data-active="true">
            <b>01</b> Projetos
          </li>
          <li>
            <b>02</b> Serviços
          </li>
          <li>
            <b>03</b> Contato
          </li>
        </ol>
        <p className={styles.subtitle}>Design, 3D e motion para marcas que querem parecer do tamanho que são.</p>
        <div className={styles.ctas}>
          <Magnetic>
            <Button>
              <RollLabel>Quero um site assim</RollLabel>
            </Button>
          </Magnetic>
          <Magnetic>
            <Button variant="ghost">
              <RollLabel>Ver projetos</RollLabel>
            </Button>
          </Magnetic>
        </div>
      </div>
    </div>
  )
}

function EasingDemo() {
  const reduced = useMediaQuery(REDUCED_MOTION)

  // Short, user-triggered tweens on elements inside this demo; they finish on their own.
  const play = (button: HTMLElement) => {
    const root = button.closest<HTMLElement>("[data-easing]")
    const track = root?.querySelector<HTMLElement>("[data-track]")
    if (!root || !track) return
    const x = track.clientWidth - 12
    const runs = [
      ["enter", { duration: 1.1, ease: "expo.out" }],
      ["move", { duration: 1.1, ease: "power4.inOut" }],
      ["exit", { duration: 0.5, ease: "power3.inOut" }],
    ] as const
    for (const [key, vars] of runs) {
      const dot = root.querySelector(`[data-ease='${key}']`)
      if (!dot) continue
      if (reduced) gsap.set(dot, { x })
      else gsap.fromTo(dot, { x: 0 }, { x, ...vars, overwrite: true })
    }
  }

  const rows = [
    ["enter", "Entrada", "expo.out, 0.8–1.2s"],
    ["move", "Movimento na tela", "power4.inOut"],
    ["exit", "Saída", "0.4–0.6s"],
  ] as const

  return (
    <div data-easing className="grid gap-5">
      {rows.map(([key, name, spec]) => (
        <div key={key} className="grid gap-2">
          <div className="flex justify-between gap-4">
            <span>{name}</span>
            <span className="label text-fg-muted">{spec}</span>
          </div>
          <div data-track className="relative h-3 rounded-full bg-surface-2">
            <span data-ease={key} className="absolute top-0 left-0 size-3 rounded-full bg-fg" />
          </div>
        </div>
      ))}
      <div>
        <Button variant="ghost" size="sm" onClick={(e) => play(e.currentTarget)}>
          Reproduzir
        </Button>
      </div>
    </div>
  )
}

export default function StyleguidePage() {
  const font: DisplayFont = DISPLAY_FONTS[0]
  const [revealRun, setRevealRun] = useState(0)

  return (
    <main className="relative min-h-screen overflow-x-clip bg-base px-gutter pb-[16vh] text-fg">
      <header className="label flex items-center justify-between gap-4 py-6 text-fg-muted">
        <span className="font-sans text-base font-semibold tracking-tight normal-case text-fg">gustavo vinicius</span>
        <span className="hidden sm:inline">Design system v1</span>
        <LocalClock />
      </header>

      <div className="pt-[12vh] pb-[10vh]">
        <ScrambleText as="p" text="00 — Styleguide" className="label text-fg-muted" />
        <TextReveal as="h1" trigger="mount" delay={0.15} className="mt-6 font-display text-hero font-semibold uppercase">
          Sistema visual
        </TextReveal>
        <p className="mt-10 max-w-[46ch] text-lead text-fg-muted">
          Tokens, tipografia e motion do novo portfólio. Passe o cursor pelos elementos para ver as interações.
        </p>
      </div>

      <Section n="01" title="Cor" id="cor">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((color) => (
            <div key={color.token} className="overflow-hidden rounded-card border border-line bg-surface-1">
              <div className="h-24 border-b border-line" style={{ background: color.value }} />
              <div className="grid gap-1 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{color.name}</span>
                  <code className="label text-fg-muted">{color.value}</code>
                </div>
                <span className="text-sm text-fg-muted">
                  {color.role}
                  {"contrast" in color ? `. Contraste ${contrast(color.value, BASE)}:1` : ""}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 grid gap-6 rounded-card border border-line bg-surface-1 p-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex items-center gap-5">
            <div className="size-20 shrink-0 rounded-2xl bg-accent" />
            <div>
              <p className="font-display text-2xl font-medium">Acento papaia</p>
              <p className="label mt-1 text-fg-muted">#FF6A1A, texto escuro por cima. Contraste {contrast("#FF6A1A", BASE)}:1</p>
              <p className="mt-3 max-w-[52ch] text-sm text-fg-muted">
                No máximo 5% da tela: CTA, cursor, detalhe do 3D, número ativo, barra de progresso.
              </p>
            </div>
          </div>
          <div aria-label="Proporção de 5 em 100" role="img" className="grid w-[200px] grid-cols-10 gap-1">
            {Array.from({ length: 100 }, (_, i) => (
              <span key={i} className={cn("aspect-square rounded-[2px]", i >= 95 ? "bg-accent" : "bg-surface-2")} />
            ))}
          </div>
        </div>
      </Section>

      <Section n="02" title="Tipografia" id="tipografia">
        <div className="grid gap-6 rounded-card border border-line bg-surface-1 p-6 md:grid-cols-3">
          {[
            { role: "Display", name: "Clash Display", family: "var(--font-clash)", note: "Fontshare, uso comercial grátis" },
            { role: "Texto", name: "Inter Tight", family: "var(--font-inter-tight)", note: "Google Fonts, OFL" },
            { role: "Labels", name: "JetBrains Mono", family: "var(--font-jetbrains)", note: "Google Fonts, OFL" },
          ].map((face) => (
            <div key={face.role} className="grid gap-2">
              <span className="label text-fg-muted">{face.role}</span>
              <span className="text-4xl leading-none font-semibold" style={{ fontFamily: face.family }}>
                Aa Rg 01
              </span>
              <span className="font-medium">{face.name}</span>
              <span className="text-sm text-fg-muted">{face.note}</span>
            </div>
          ))}
        </div>

        <div className="mt-[8vh] grid gap-[7vh]">
          <div>
            <Spec>Hero, {font.name}, clamp(4rem, 13vw, 14rem), leading 0.85, tracking -0.04em</Spec>
            <p
              className="text-[clamp(3rem,10vw,11rem)] leading-[0.85] font-semibold tracking-[-0.04em] uppercase"
              style={{ fontFamily: font.family }}
            >
              Sites que param o scroll.
            </p>
          </div>
          <div>
            <Spec>Display, {font.name}, clamp(2.75rem, 7vw, 7.5rem), leading 0.9</Spec>
            <p className="text-display font-semibold uppercase" style={{ fontFamily: font.family }}>
              Vamos criar o seu?
            </p>
          </div>
          <div>
            <Spec>Título, {font.name}, clamp(2rem, 3.6vw, 3.5rem)</Spec>
            <p className="text-title font-medium" style={{ fontFamily: font.family }}>
              Site cinematográfico para lançamentos
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <Spec>Lead, Inter Tight, 20–24px</Spec>
              <p className="max-w-[34ch] text-lead">Um site que faz o visitante parar e pensar: quero um assim para a minha empresa.</p>
            </div>
            <div>
              <Spec>Corpo, Inter Tight, 17px, linha 1.5</Spec>
              <p className="max-w-[60ch] text-fg-muted">
                Cada projeto começa pela direção de arte: luz, profundidade e ritmo de scroll pensados para o seu produto. Depois
                vêm o design, o 3D e o motion, com engenharia sênior por trás para o site carregar rápido e funcionar em qualquer
                tela.
              </p>
            </div>
          </div>
          <div>
            <Spec>Label, JetBrains Mono, 11px, caixa-alta, tracking 0.1em</Spec>
            <p className="label">01 — Projetos</p>
          </div>
        </div>
      </Section>

      <Section n="03" title="Composição" id="composicao">
        <p className="mb-6 max-w-[60ch] text-fg-muted">
          Prévia do hero com o acento e a fonte escolhidos. A tela mostra gravações reais da Vesuno e da Karyven. O Slab de
          verdade será 3D (Fase 3); aqui é CSS.
        </p>
        <HeroPreview font={font} />
      </Section>

      <Section n="04" title="Motion" id="motion">
        <div className="grid gap-[8vh]">
          <div>
            <div className="mb-6 flex items-center justify-between gap-4">
              <Spec>Vertical Cut Reveal, linhas mascaradas, stagger 0.08, expo.out 1.1s</Spec>
              <Button variant="ghost" size="sm" onClick={() => setRevealRun((n) => n + 1)}>
                Repetir
              </Button>
            </div>
            <TextReveal
              key={revealRun}
              as="p"
              trigger={revealRun ? "mount" : "scroll"}
              className="max-w-[18ch] text-display font-semibold uppercase"
              style={{ fontFamily: font.family }}
            >
              Luz, profundidade e ritmo.
            </TextReveal>
          </div>

          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <Spec>Scramble, entrada na tela e hover</Spec>
              <ul className="grid">
                {["01 — Projetos", "02 — Serviços", "03 — Processo", "04 — Contato"].map((item) => (
                  <li key={item} className="border-b border-line">
                    <button type="button" className="label w-full py-4 text-left text-fg-muted transition-colors hover:text-fg">
                      <ScrambleText text={item} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Spec>Botões magnéticos, atração ≤ 12px</Spec>
              <div className="flex flex-wrap gap-3">
                <Magnetic>
                  <Button>
                    <RollLabel>Quero um site assim</RollLabel>
                  </Button>
                </Magnetic>
                <Magnetic>
                  <Button variant="ghost">
                    <RollLabel>Ver projetos</RollLabel>
                  </Button>
                </Magnetic>
              </div>
            </div>
          </div>

          <div>
            <Spec>Cursor, ponto 8px + anel com label sobre projetos</Spec>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Ver case", name: "Karyven", src: "/cases/karyven/hero-1440.jpg" },
                { label: "Play", name: "Vesuno", src: "/cases/vesuno/hero-1440.jpg" },
              ].map((item) => (
                <div key={item.name} data-cursor={item.label} className="group overflow-hidden rounded-card border border-line bg-surface-1">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={item.src}
                      alt={`Site da ${item.name}`}
                      fill
                      sizes="(min-width: 640px) 40vw, 92vw"
                      className="object-cover transition-transform duration-700 ease-expo group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between p-4">
                    <span className="font-medium">{item.name}</span>
                    <span className="label text-fg-muted">cursor: {item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Spec>Easing padrão, sem bounce</Spec>
            <EasingDemo />
          </div>
        </div>
      </Section>

      <Section n="05" title="Componentes" id="componentes">
        <div className="grid gap-[6vh]">
          <div>
            <Spec>Botões, primary (um por tela) / ghost / link</Spec>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg">
                <RollLabel>Quero um site assim</RollLabel>
              </Button>
              <Button>
                <RollLabel>Quero um site assim</RollLabel>
              </Button>
              <Button size="sm">
                <RollLabel>Começar</RollLabel>
              </Button>
              <Button variant="ghost">
                <RollLabel>Ver projetos</RollLabel>
              </Button>
              <Button variant="link">Ver todos os conceitos</Button>
            </div>
          </div>
          <div>
            <Spec>Contato, CTA final sem formulário</Spec>
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button asChild>
                  <a href={site.whatsapp.url} target="_blank" rel="noreferrer">
                    <RollLabel>Chamar no WhatsApp</RollLabel>
                  </a>
                </Button>
              </Magnetic>
              <Button asChild variant="link">
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </main>
  )
}
