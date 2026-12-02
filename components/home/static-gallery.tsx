import Image from "next/image"
import { ConceptArt } from "@/components/site/concept-art"
import { contact, home, whatsappLink } from "@/lib/content"
import { cases, concepts, projectHref } from "@/lib/projects"
import { cn } from "@/lib/utils"
import { Wordmark } from "./home-experience"
import { LanyardBadge } from "./lanyard-badge"
import styles from "./home.module.css"

/**
 * Reduced-motion (or no-WebGL) home: the same hero chrome, still, then the gallery as plain links.
 * Nothing is pinned or scrubbed.
 */
export function StaticGallery() {
  const gallery = [...cases, ...concepts]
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
        <LanyardBadge pre={false} />
        <nav aria-label="Principal" className={styles.ui}>
          <a href="#inicio" className={cn(styles.tag, styles.t1)}>
            {home.tags.top}
          </a>
          <a href="#projetos" className={cn(styles.tag, styles.t2)}>
            {home.tags.work}
          </a>
          <a href="#contato" className={cn(styles.tag, styles.t3)}>
            {home.tags.contact}
          </a>
          <a href={whatsappLink(contact.whatsappMessage)} target="_blank" rel="noreferrer" className={cn(styles.tag, styles.t4)}>
            {home.tags.talk}
          </a>
        </nav>
        <p className="absolute right-gutter bottom-[8vh] left-gutter z-[3] font-display text-display font-medium uppercase">
          {home.headline[0]}
          <br />
          {home.headline[1]}
        </p>
      </div>

      <div id="projetos" className="px-gutter py-[12vh]">
        <p className="label mb-8 text-fg-muted">{home.caption}</p>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((pr) => (
            <li key={pr.slug}>
              <a href={projectHref(pr)} className="group grid gap-3">
                <div className="aspect-[16/10] overflow-hidden rounded-slab bg-surface-1">
                  {pr.media ? (
                    <Image src={pr.media.poster} alt={`Tela do site ${pr.name}`} width={1152} height={720} className="size-full object-cover" />
                  ) : (
                    <ConceptArt project={pr} className="size-full" />
                  )}
                </div>
                <span className="flex justify-between gap-4">
                  <b className="font-medium" translate="no">
                    {pr.name}
                  </b>
                  <span className="label text-fg-muted">{pr.kind === "case" ? "Case" : "Conceito"}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
