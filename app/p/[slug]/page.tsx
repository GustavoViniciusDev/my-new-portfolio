import type { Metadata, Viewport } from "next"
import { notFound, redirect } from "next/navigation"
import { DemoSite } from "@/components/demo/demo-site"
import { demos, getDemo, isExpired } from "@/lib/demos"
import { demoFontVariables } from "@/lib/demos/fonts"
import { themes } from "@/lib/demos/themes"

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false
// Rebuilt hourly so an expiresAt date takes effect without a new deploy.
export const revalidate = 3600

export function generateStaticParams() {
  return demos.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const demo = getDemo(slug)
  if (!demo) return {}
  return {
    title: { absolute: `${demo.business.name} — ${demo.business.city}` },
    description: demo.hero.subtitle,
    // Prospect demos use other businesses' names: never indexed, never followed.
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    openGraph: { title: demo.business.name, description: demo.hero.subtitle, locale: "pt_BR", type: "website" },
  }
}

export async function generateViewport({ params }: Params): Promise<Viewport> {
  const { slug } = await params
  const demo = getDemo(slug)
  if (!demo) return {}
  const theme = themes[demo.niche]
  return { themeColor: theme.vars["--d-base"], colorScheme: theme.colorScheme }
}

export default async function DemoPage({ params }: Params) {
  const { slug } = await params
  const demo = getDemo(slug)
  if (!demo) notFound()
  if (isExpired(demo)) redirect("/")
  return (
    <div className={demoFontVariables}>
      <DemoSite demo={demo} />
    </div>
  )
}
