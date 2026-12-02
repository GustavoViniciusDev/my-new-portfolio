"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { process, projects, studio } from "./content";
import styles from "./fresta.module.css";

/* ---------------------------------------------------------------- projects */

export function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const lastCard = useRef<HTMLButtonElement | null>(null);
  const lenis = useLenis();

  // Desktop: vertical scroll drives the strip sideways while the section is pinned.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = track.current;
          if (!el) return;
          const distance = () => el.scrollWidth - innerWidth;
          gsap.to(el, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: section },
  );

  const show = (i: number, card: HTMLButtonElement) => {
    const img = card.querySelector("[data-flip-id]");
    flipState.current = img ? Flip.getState(img) : null;
    lastCard.current = card;
    setOpen(i);
  };

  const hide = () => {
    const img = document.querySelector("[data-dialog] [data-flip-id]");
    flipState.current = img ? Flip.getState(img) : null;
    setOpen(null);
  };

  // The image flies from the card into the dialog (and back), Flip-style.
  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (open !== null) {
      lenis?.stop();
      document
        .querySelector<HTMLButtonElement>("[data-dialog] [data-close]")
        ?.focus();
      if (state) {
        Flip.from(state, {
          targets: "[data-dialog] [data-flip-id]",
          duration: 0.9,
          ease: "expo.inOut",
          absolute: true,
        });
        gsap.from("[data-dialog] [data-fade]", {
          autoAlpha: 0,
          y: 24,
          duration: 0.7,
          stagger: 0.06,
          delay: 0.35,
        });
      }
    } else {
      lenis?.start();
      const target = lastCard.current?.querySelector("[data-flip-id]");
      if (state && target)
        Flip.from(state, {
          targets: target,
          duration: 0.8,
          ease: "expo.inOut",
          absolute: true,
        });
      lastCard.current?.focus({ preventScroll: true });
    }
  }, [open, lenis]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const p = open !== null ? projects[open] : null;

  return (
    <section
      id="projetos"
      ref={section}
      className={cn(
        styles.solid,
        "flex min-h-screen flex-col justify-center gap-8 overflow-hidden pb-[6vh] pt-[14vh] md:pb-[4vh] md:pt-[96px]",
      )}
      aria-labelledby="projetos-title"
    >
      <div
        className={cn(
          styles.sectionHead,
          "md:grid-cols-[1fr_auto] md:items-end",
        )}
      >
        <div>
          <p className={cn(styles.mono, "mb-5 text-[var(--accent)]")}>
            Folha 07 · Projetos
          </p>
          <h2 id="projetos-title" className={styles.h2}>
            Casas e interiores
            <br />
            <em className="text-[var(--accent)]">entregues.</em>
          </h2>
        </div>
        <p className="max-w-[30ch] text-[var(--muted)]">
          Cinco projetos recentes em Curitiba e região. Abra um para ver os
          detalhes.
        </p>
      </div>

      <div className={styles.scroller}>
        <div ref={track} className={styles.track}>
          {projects.map((pr, i) => (
            <button
              key={pr.slug}
              type="button"
              className={styles.card}
              onClick={(e) => show(i, e.currentTarget)}
              aria-haspopup="dialog"
            >
              <div className={styles.cardMedia}>
                <div
                  data-flip-id={pr.slug}
                  className="absolute inset-0"
                  style={{ visibility: open === i ? "hidden" : "visible" }}
                >
                  <Image
                    src={pr.cover}
                    alt={`${pr.name}: ${pr.scope.toLowerCase()}`}
                    fill
                    sizes="(min-width: 768px) 34vw, 78vw"
                    className="object-cover"
                  />
                </div>
                <Image
                  src={pr.detail}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 34vw, 78vw"
                  className={cn(styles.cardDetail, "object-cover")}
                />
                <span className={cn(styles.open, styles.mono)}>
                  Abrir projeto
                </span>
              </div>
              <div className={styles.cardMeta}>
                <span>
                  <span
                    className={cn(
                      styles.mono,
                      "mb-2 block text-[var(--accent)]",
                    )}
                  >
                    {pr.n}
                  </span>
                  <span className={styles.cardName}>{pr.name}</span>
                </span>
                <span
                  className={cn(styles.mono, "text-right text-[var(--muted)]")}
                >
                  {pr.area}
                  <br />
                  {pr.year}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {p &&
        createPortal(
          <div
            data-dialog=""
            role="dialog"
            aria-modal="true"
            aria-labelledby="projeto-title"
            className={styles.dialog}
          >
            <div className={styles.dialogMedia}>
              <div data-flip-id={p.slug} className="absolute inset-0">
                <Image
                  src={p.cover}
                  alt={p.name}
                  fill
                  sizes="55vw"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
            <div className={styles.dialogBody}>
              <button
                type="button"
                data-close=""
                className={cn(styles.close, styles.mono)}
                onClick={hide}
              >
                Fechar ✕
              </button>
              <div>
                <p
                  data-fade=""
                  className={cn(styles.mono, "mb-4 text-[var(--accent)]")}
                >
                  Projeto {p.n}
                </p>
                <h3 data-fade="" id="projeto-title" className={styles.h2}>
                  {p.name}
                </h3>
                <p
                  data-fade=""
                  className="mt-6 max-w-[40ch] text-lg leading-relaxed text-[var(--muted)]"
                >
                  {p.text}
                </p>
              </div>
              <div
                data-fade=""
                className="relative aspect-[16/10] overflow-hidden"
              >
                <Image
                  src={p.detail}
                  alt={`${p.name}, detalhe`}
                  fill
                  sizes="45vw"
                  className="object-cover"
                />
              </div>
              <dl data-fade="" className={styles.specs}>
                {[
                  ["Local", p.place],
                  ["Área", p.area],
                  ["Escopo", p.scope],
                  ["Ano", p.year],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className={styles.mono}>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>,
          document.querySelector("[data-site='fresta']") ?? document.body,
        )}
    </section>
  );
}

/* ---------------------------------------------------------------- process */

export function Process() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to("[data-fill-line]", {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-steps]",
            start: "top 60%",
            end: "bottom 60%",
            scrub: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
          gsap.from(step, {
            autoAlpha: 0,
            x: 24,
            duration: 0.9,
            scrollTrigger: { trigger: step, start: "top 80%", once: true },
          });
          gsap.to(step, {
            scrollTrigger: {
              trigger: step,
              start: "top 60%",
              onToggle: (self) =>
                (step.dataset.on = String(
                  self.isActive || self.progress === 1,
                )),
              end: "+=99999",
            },
          });
        });
        // Before/after: the finished room opens as a circle out of the building site.
        gsap.to("[data-after]", {
          clipPath: "circle(75% at 50% 50%)",
          ease: "none",
          scrollTrigger: {
            trigger: "[data-compare]",
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.5,
          },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-step]", { attr: { "data-on": "true" } });
        gsap.set("[data-fill-line]", { scaleY: 1 });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section
      id="processo"
      ref={section}
      className={styles.solid}
      aria-labelledby="processo-title"
    >
      <div className="grid gap-16 px-[clamp(20px,3.4vw,48px)] py-[18vh] md:grid-cols-[1fr_1.1fr]">
        <div className="md:sticky md:top-[16vh] md:self-start">
          <p className={cn(styles.mono, "mb-5 text-[var(--accent)]")}>
            Folha 08 · Processo
          </p>
          <h2 id="processo-title" className={styles.h2}>
            Do primeiro café
            <br />
            às <em className="text-[var(--accent)]">chaves.</em>
          </h2>
          <div className="relative mt-12 aspect-[3/2] max-w-[560px] overflow-hidden">
            <Image
              src="/concepts/fresta/estudio.webp"
              alt="Mesa do estúdio com croquis, plantas e uma maquete"
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <p className="mt-5 max-w-[42ch] text-[var(--muted)]">
            Um estúdio pequeno de propósito: no máximo seis obras por ano, cada
            uma com a sócia responsável do início ao fim.
          </p>
        </div>

        <ol data-steps="" className={styles.steps}>
          <span className={styles.stepsLine} aria-hidden="true" />
          <span
            data-fill-line=""
            className={styles.stepsFill}
            aria-hidden="true"
          />
          {process.map((s) => (
            <li key={s.n} data-step="" className={styles.step}>
              <p className={cn(styles.mono, "mb-3 text-[var(--muted)]")}>
                {s.n} · {s.time}
              </p>
              <h3 className={styles.stepName}>{s.name}</h3>
              <p className="mt-3 max-w-[40ch] text-[var(--muted)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div data-compare="" className={styles.compare}>
        <Image
          src="/concepts/fresta/antes.webp"
          alt="Sala em obra, com paredes sem acabamento"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div data-after="" className={cn(styles.after, "absolute inset-0")}>
          <Image
            src="/concepts/fresta/depois.webp"
            alt="A mesma reforma entregue: sala clara com sofá e piso de madeira"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <span
          className={cn(
            styles.compareLabel,
            styles.mono,
            "left-[clamp(20px,3.4vw,48px)]",
          )}
        >
          Obra · semana 9
        </span>
        <span
          className={cn(
            styles.compareLabel,
            styles.mono,
            "right-[clamp(20px,3.4vw,48px)] text-[var(--accent)]",
          )}
        >
          Entrega · semana 38
        </span>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- closing */

export function Outro() {
  return (
    <section
      id="contato"
      className="relative z-10 flex min-h-[200vh] flex-col justify-end"
      aria-labelledby="contato-title"
    >
      <div className="sticky top-0 flex min-h-screen flex-col justify-end px-[clamp(20px,3.4vw,48px)] pb-[8vh] pt-[14vh] md:justify-center md:pb-0">
        <div className="max-w-[34rem]">
          <p className={cn(styles.mono, "mb-6 text-[var(--accent)]")}>
            Folha 09 · Contato
          </p>
          <h2 id="contato-title" className={styles.h2}>
            Vamos desenhar
            <br />a <em className="text-[var(--accent)]">sua?</em>
          </h2>
          <p className="mt-7 max-w-[34ch] text-lg leading-relaxed text-[var(--muted)]">
            Conte sobre o terreno, o imóvel ou só a ideia. Respondemos em até um
            dia útil com os próximos passos.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a
              href={studio.whatsapp}
              target="_blank"
              rel="noreferrer"
              className={styles.cta}
            >
              Conversar no WhatsApp
            </a>
            <span className={cn(styles.mono, "text-[var(--muted)]")}>
              {studio.city}
            </span>
          </div>
        </div>
      </div>

      <footer
        className={cn(styles.solid, "px-[clamp(20px,3.4vw,48px)] pb-8 pt-10")}
      >
        <dl className={cn(styles.titleBlock, styles.mono)}>
          <div>
            <dt>Escritório</dt>
            <dd className="!font-[family-name:var(--serif)] !text-[28px] !normal-case !tracking-normal">
              {studio.name}
            </dd>
          </div>
          <div>
            <dt>Local</dt>
            <dd>{studio.city}</dd>
          </div>
          <div>
            <dt>Escala</dt>
            <dd>1:200</dd>
          </div>
          <div>
            <dt>Data</dt>
            <dd>12 · 2026</dd>
          </div>
          <div>
            <dt>Folha</dt>
            <dd>09 / 09</dd>
          </div>
        </dl>
        <div
          className={cn(
            styles.mono,
            "mt-6 flex flex-wrap justify-between gap-4 text-[var(--muted)]",
          )}
        >
          <span>Conceito fictício · fotos Pexels</span>
          <Link href="/#conceitos" className={styles.back}>
            ← Site por Gustavo Vinicius
          </Link>
        </div>
      </footer>
    </section>
  );
}
