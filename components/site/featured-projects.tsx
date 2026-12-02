import Link from "next/link"
import { Button, RollLabel } from "@/components/ui/button"
import { ConceptArt } from "./concept-art"
import { ConceptBadge } from "./concept-badge"
import { LoopVideo } from "./loop-video"
import { SectionHeading } from "./section-heading"
import { projectsSection } from "@/lib/content"
import { featured, projectHref, type Project } from "@/lib/projects"

const pad = (n: number) => String(n).padStart(2, "0")

function ProjectMedia({ project }: { project: Project }) {
  if (project.media) return <LoopVideo src={project.media.video} poster={project.media.poster} />
  return <ConceptArt project={project} />
}

/** Skeleton: vertical list. Phase 5 turns it into the pinned horizontal strip. */
export function FeaturedProjects() {
  return (
    <section id="projetos" aria-labelledby="projetos-title" className="scroll-mt-16 px-gutter py-[14vh]">
      <SectionHeading index="02" label={projectsSection.label} title={projectsSection.title} id="projetos-title" intro={projectsSection.intro} />

      <ol className="mt-[10vh] grid gap-[12vh]">
        {featured.map((project, index) => {
          const href = projectHref(project)
          const isCase = project.kind === "case"
          const cta = isCase ? projectsSection.caseCta : projectsSection.conceptCta
          return (
            <li key={project.slug} data-project={project.kind} className="grid gap-8 md:grid-cols-12 md:items-end">
              <div className="min-w-0 md:col-span-4">
                <p className="label text-fg-muted">
                  <span className="text-accent">{pad(index + 1)}</span> / {pad(featured.length)}
                  <span className="mx-3 text-line-strong">|</span>
                  {project.niche.label}
                </p>
                <h3 translate="no" className="mt-4 font-display text-[clamp(2.25rem,4vw,4rem)] leading-[0.9] font-semibold break-words uppercase">
                  {project.name}
                </h3>
                <ul className="label mt-6 flex flex-wrap gap-x-4 gap-y-2 text-fg-muted">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <p className="mt-6 max-w-[40ch] text-fg-muted">{project.summary}</p>
                <Button asChild variant="ghost" className="mt-8">
                  <Link href={href}>
                    <RollLabel>{cta}</RollLabel>
                  </Link>
                </Button>
              </div>

              <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                data-cursor={cta}
                className="group relative order-first block aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface-1 md:order-none md:col-span-8"
              >
                <span className="block size-full transition-transform duration-700 ease-expo group-hover:scale-[1.03] motion-reduce:transition-none">
                  <ProjectMedia project={project} />
                </span>
                {isCase ? null : <ConceptBadge className="absolute right-4 bottom-4" />}
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
