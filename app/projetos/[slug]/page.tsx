import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProjectPage } from "@/components/site/project-page"
import { cases } from "@/lib/projects"

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const project = cases.find((c) => c.slug === slug)
  return project ? { title: `${project.name} — Case`, description: project.summary } : {}
}

export default async function CasePage({ params }: Params) {
  const { slug } = await params
  const project = cases.find((c) => c.slug === slug)
  if (!project) notFound()
  return <ProjectPage project={project} />
}
