import type { ConceptStyle, Project } from "@/lib/projects"
import { cn } from "@/lib/utils"
import styles from "./concept-art.module.css"

const copy: Record<ConceptStyle, { title: string; sub: string; menu: string[] }> = {
  aurum: { title: "AURUM", sub: "Residences", menu: ["Plantas", "Lazer", "Contato"] },
  lumiere: { title: "Lumière", sub: "Clínica de estética", menu: ["Tratamentos", "Clínica", "Agendar"] },
  brasa: { title: "BRASA", sub: "Cozinha de fogo", menu: ["Menu", "Reservas"] },
  velocita: { title: "VELOCITÀ", sub: "Motors", menu: ["Modelos", "Test drive"] },
  fresta: { title: "Fresta", sub: "Arquitetura & Interiores", menu: ["Projetos", "Processo", "Contato"] },
  solum: { title: "SOLUM", sub: "Atelier de arquitetura", menu: ["Projetos", "Estúdio", "Contato"] },
  alva: { title: "Alva", sub: "Odontologia", menu: ["Tratamentos", "A clínica", "Agendar"] },
}

/** Typographic poster of a concept site in its own visual language (placeholder until Phase 7 captures). */
export function ConceptArt({ project, className }: { project: Project; className?: string }) {
  if (!project.concept) {
    if (!project.image) return null
    // A real case without a screen recording yet: its live-site screenshot.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image.desktop} alt={`Página inicial do site ${project.name}`} loading="lazy" decoding="async" className={cn("block size-full object-cover object-top", className)} />
  }
  const style = project.concept.style
  const text = copy[style]

  return (
    <div role="img" aria-label={`Prévia do conceito ${project.name}`} className={cn(styles.art, styles[style], className)}>
      {project.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover} alt="" aria-hidden="true" loading="lazy" decoding="async" className={styles.cover} />
      )}
      <div className={cn(styles.bar, "font-mono")} aria-hidden="true">
        <span translate="no">{project.name}</span>
        <span className={styles.menu}>
          {text.menu.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </span>
      </div>
      <div aria-hidden="true">
        <p className={styles.title} translate="no">
          {text.title}
        </p>
        <p className={cn(styles.sub, "font-mono")}>{text.sub}</p>
      </div>
    </div>
  )
}
