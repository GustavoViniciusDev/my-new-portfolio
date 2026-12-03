import { useLayoutEffect } from "react"
import { LoopVideo } from "@/components/site/loop-video"
import { useMediaQuery } from "@/components/motion/use-media-query"
import { ConceptArt } from "@/components/site/concept-art"
import { home } from "@/lib/content"
import { cases, concepts, projectHref } from "@/lib/projects"
import { Wordmark } from "./home-experience"
import styles from "./home.module.css"

/**
 * Reduced-motion (or no-WebGL) home: the same hero chrome, still, then the gallery as plain links.
 * Nothing is pinned or scrubbed.
 */
export function StaticGallery() {
  return (
    <section id="inicio" aria-labelledby="home-title">
      <div data-phase="static" className={styles.stage} style={{ position: "relative" }}>
        <div className={styles.studio} aria-hidden="true" />
        <h1 id="home-title" className="sr-only">
          Gustavo Vinicius — {home.headline.join(" ").toLowerCase()}. {home.caption}
        </h1>
        <div className={styles.wordmark} aria-hidden="true">
          <Wordmark pre={false} />
        </div>
        <div className={styles.script} aria-hidden="true">
          <p>{home.script}</p>
        </div>
        <p className="absolute right-gutter bottom-[8vh] left-gutter z-[3] font-display text-display font-medium uppercase">
          {home.headline[0]}
          <br />
          {home.headline[1]}
        </p>
      </div>

      <ProjectGrid />
    </section>
  )
}

export function ProjectGrid() {
  const phone = useMediaQuery("(max-width: 559px)")
  useLayoutEffect(() => {
    // Hydration replaces the desktop scroll track. Re-align incoming section links to the new layout.
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: "instant" })
  }, [])
  return (
    <section id="projetos" aria-labelledby="projetos-title" className="scroll-mt-20 px-gutter py-12 md:py-20">
      <h2 id="projetos-title" className="font-display text-display font-medium">Projetos</h2>
      <p className="mt-4 max-w-[48ch] text-fg-muted">{home.caption}</p>
      <ul className="mt-8 grid gap-x-6 gap-y-10 min-[560px]:grid-cols-2 lg:grid-cols-3">
        {[...cases, ...concepts].map((pr) => {
          const media = pr.media
          const portrait = phone && !!media
          return (
            <li key={pr.slug}>
              <a href={projectHref(pr)} className={portrait ? styles.portraitProject : "grid gap-3"}>
                <div className={`overflow-hidden rounded-slab bg-surface-1 ${portrait ? "aspect-[390/844]" : "aspect-[16/10]"}`}>
                  {media ? (
                    <LoopVideo src={portrait ? media.mobileVideo : media.video} poster={portrait ? media.mobilePoster : media.poster} />
                  ) : (
                    <ConceptArt project={pr} className="size-full" />
                  )}
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <b className="font-display text-2xl leading-tight font-medium" translate="no">{pr.name}</b>
                  <span className="label text-fg-muted">{pr.kind === "case" ? "Case" : "Conceito"}</span>
                </div>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
