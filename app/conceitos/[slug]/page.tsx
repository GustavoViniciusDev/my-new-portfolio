import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProjectPage } from "@/components/site/project-page"
import { concepts } from "@/lib/projects"

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return concepts.filter((c) => !c.ownPage).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const project = concepts.find((c) => c.slug === slug)
  return project ? { title: `${project.name} — Conceito`, description: project.summary } : {}
}

export default async function ConceptPage({ params }: Params) {
  const { slug } = await params
  const project = concepts.find((c) => c.slug === slug)
  if (!project) notFound()
  return <ProjectPage project={project} />
}
