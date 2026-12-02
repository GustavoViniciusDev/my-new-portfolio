import Link from "next/link"
import { TextReveal } from "@/components/motion/text-reveal"
import { Button, RollLabel } from "@/components/ui/button"
import { ConceptArt } from "./concept-art"
import { ConceptBadge } from "./concept-badge"
import { LoopVideo } from "./loop-video"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import type { Project } from "@/lib/projects"

/** Skeleton for /projetos/* and /conceitos/*. The full case layouts arrive in Phase 7. */
export function ProjectPage({ project }: { project: Project }) {
  const isConcept = project.kind === "concept"

  return (
    <>
      <SiteHeader base="/" />
      <main id="conteudo" tabIndex={-1} className="px-gutter pt-32 pb-[14vh] outline-none">
        <div className="label flex flex-wrap items-center gap-4 text-fg-muted">
          <Link href="/#projetos" className="transition-colors hover:text-fg">
            Projetos
          </Link>
          <span aria-hidden="true">/</span>
          <span>{project.niche.label}</span>
          {isConcept ? <ConceptBadge /> : null}
        </div>

        <TextReveal as="h1" trigger="mount" className="mt-8 font-display text-display font-semibold break-words uppercase">
          <span translate="no">{project.name}</span>
        </TextReveal>

        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="text-lead text-fg-muted md:col-span-6">{project.summary}</p>
          <ul className="label flex flex-wrap content-start gap-2 text-fg-muted md:col-span-5 md:col-start-8">
            {project.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-line px-3 py-1.5">
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-[8vh] aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface-1">
          {project.media ? <LoopVideo src={project.media.video} poster={project.media.poster} /> : <ConceptArt project={project} />}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          {project.url ? (
            <Button asChild>
              <a href={project.url} target="_blank" rel="noreferrer">
                <RollLabel>Visitar o site</RollLabel>
              </a>
            </Button>
          ) : null}
          <Button asChild variant="ghost">
            <Link href="/#projetos">
              <RollLabel>Todos os projetos</RollLabel>
            </Link>
          </Button>
        </div>
      </main>
      <SiteFooter base="/" />
    </>
  )
}
