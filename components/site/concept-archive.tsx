"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { ConceptArt } from "./concept-art"
import { ConceptBadge } from "./concept-badge"
import { SectionHeading } from "./section-heading"
import { archive, projectsSection } from "@/lib/content"
import { concepts, projectHref } from "@/lib/projects"

const PARAM = "nicho"
const EVENT = "nicho-change"

const niches = [...new Map(concepts.map((c) => [c.niche.id, c.niche])).values()]

// The filter lives in the URL (?nicho=saude) so it can be shared and survives a reload.
const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener("popstate", onChange)
    window.removeEventListener(EVENT, onChange)
  }
}
const readNiche = () => new URLSearchParams(window.location.search).get(PARAM) ?? "all"

function selectNiche(id: string) {
  const url = new URL(window.location.href)
  if (id === "all") url.searchParams.delete(PARAM)
  else url.searchParams.set(PARAM, id)
  window.history.replaceState(window.history.state, "", url)
  window.dispatchEvent(new Event(EVENT))
}

export function ConceptArchive() {
  const active = useSyncExternalStore(subscribe, readNiche, () => "all")
  const visible = active === "all" ? concepts : concepts.filter((c) => c.niche.id === active)
  const options = [{ id: "all", label: archive.all }, ...niches]

  return (
    <section id="conceitos" aria-labelledby="conceitos-title" className="scroll-mt-16 px-gutter py-[14vh]">
      <SectionHeading index="03" label={archive.label} title={archive.title} id="conceitos-title" intro={archive.intro} />

      <div role="group" aria-label="Filtrar por nicho" className="mt-12 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={active === option.id}
            onClick={() => selectNiche(option.id)}
            className="label rounded-full border border-line px-4 py-2.5 text-fg-muted transition-[color,border-color,background-color] duration-200 hover:text-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-base"
          >
            {option.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "conceito" : "conceitos"}
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((concept) => (
          <li key={concept.slug}>
            <Link href={projectHref(concept)} data-cursor={projectsSection.conceptCta} className="group block">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-card border border-line">
                <span className="block size-full transition-transform duration-700 ease-expo group-hover:scale-[1.03] motion-reduce:transition-none">
                  <ConceptArt project={concept} />
                </span>
                <ConceptBadge className="absolute top-3 right-3" />
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-3">
                <span translate="no" className="font-medium">
                  {concept.name}
                </span>
                <span className="label text-fg-muted">{concept.niche.label}</span>
              </span>
              <span className="mt-1 block text-sm text-fg-muted">{concept.concept?.effect}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
