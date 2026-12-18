import type { CSSProperties } from "react"
import { themes } from "@/lib/demos/themes"
import type { Demo } from "@/lib/demos/types"
import { site } from "@/lib/site"
import styles from "./demo.module.css"

function whatsappUrl(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

function formatRating(value: number) {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

/** The hero picture: the business's own photo when the config has one, otherwise a composed frame. */
function HeroFrame({ demo, frame }: { demo: Demo; frame: string }) {
  const initial = (demo.business.shortName ?? demo.business.name).trim().charAt(0)
  return (
    <div className={styles.frame} data-frame={frame}>
      {demo.images?.hero ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote prospect photos of unknown hosts
        <img className={styles.framePhoto} src={demo.images.hero} alt={`Ambiente: ${demo.business.name}`} />
      ) : (
        <div className={styles.frameArt} aria-hidden="true">
          <span className={styles.frameInitial}>{initial}</span>
          <span className={styles.frameLight} />
        </div>
      )}
    </div>
  )
}

export function DemoSite({ demo }: { demo: Demo }) {
  const theme = themes[demo.niche]
  const { business } = demo
  const shortName = business.shortName ?? business.name
  const services = demo.services ?? theme.services
  const steps = demo.steps ?? theme.steps
  const cta = demo.cta ?? { title: theme.ctaTitle, text: theme.ctaText }
  const place = [business.neighborhood, business.city].filter(Boolean).join(", ")

  const contactUrl = business.whatsapp
    ? whatsappUrl(business.whatsapp, `Olá, ${shortName}! Vim pelo site e gostaria de agendar.`)
    : "#contato"
  const ownerUrl = whatsappUrl(
    site.whatsapp.number,
    demo.isShowcase
      ? `Oi, Gustavo! Vi o modelo "${shortName}" no seu portfólio e quero um site assim.`
      : `Oi, Gustavo! Vi a proposta de site para ${business.name} e quero conversar.`,
  )

  const rootStyle = {
    ...theme.vars,
    "--d-display": theme.display,
    "--d-body": theme.body,
    colorScheme: theme.colorScheme,
  } as CSSProperties

  return (
    <div className={styles.root} style={rootStyle} data-niche={demo.niche}>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className={styles.header}>
        <a className={styles.brand} href="#topo">
          {shortName}
        </a>
        <nav className={styles.nav} aria-label="Seções">
          <a href="#servicos">{theme.nav.services}</a>
          <a href="#sobre">{theme.nav.about}</a>
          <a href="#contato">{theme.nav.contact}</a>
        </nav>
        <a className={styles.headerCta} href={contactUrl} target="_blank" rel="noopener noreferrer">
          {theme.ctaLabel}
        </a>
      </header>

      <main id="conteudo">
        <section id="topo" className={styles.hero}>
          <div className={styles.heroText}>
            {place && <p className={styles.place}>{place}</p>}
            <h1 className={styles.heroTitle}>{demo.hero.title}</h1>
            <p className={styles.heroSubtitle}>{demo.hero.subtitle}</p>
            <div className={styles.heroActions}>
              <a className={styles.button} href={contactUrl} target="_blank" rel="noopener noreferrer">
                {theme.ctaLabel}
              </a>
              <a className={styles.linkButton} href="#servicos">
                Ver {theme.nav.services.toLowerCase()}
              </a>
            </div>
            {demo.google && (
              <p className={styles.heroProof}>
                <strong>{formatRating(demo.google.rating)}</strong> de 5 no Google, em{" "}
                {demo.google.reviews.toLocaleString("pt-BR")} avaliações
              </p>
            )}
          </div>
          <HeroFrame demo={demo} frame={theme.frame} />
        </section>

        <section id="servicos" className={styles.section} aria-labelledby="servicos-titulo">
          <h2 id="servicos-titulo" className={styles.sectionTitle}>
            {theme.servicesTitle}
          </h2>
          <ul className={styles.services}>
            {services.map((service) => (
              <li key={service.title} className={styles.service}>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
                <p className={styles.serviceText}>{service.description}</p>
              </li>
            ))}
          </ul>
        </section>

        {demo.about && (
          <section id="sobre" className={`${styles.section} ${styles.about}`} aria-labelledby="sobre-titulo">
            <div className={styles.aboutText}>
              <h2 id="sobre-titulo" className={styles.sectionTitle}>
                {demo.about.title}
              </h2>
              <p className={styles.lead}>{demo.about.text}</p>
            </div>
            {demo.about.facts && (
              <dl className={styles.facts}>
                {demo.about.facts.map((fact) => (
                  <div key={fact.label} className={styles.fact}>
                    <dt className={styles.factLabel}>{fact.label}</dt>
                    <dd className={styles.factValue}>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {demo.images?.about && (
              // eslint-disable-next-line @next/next/no-img-element -- remote prospect photos of unknown hosts
              <img className={styles.aboutPhoto} src={demo.images.about} alt={`Equipe: ${business.name}`} />
            )}
          </section>
        )}

        {demo.images?.gallery && demo.images.gallery.length > 0 && (
          <section className={styles.gallery} aria-label="Fotos">
            {demo.images.gallery.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- remote prospect photos of unknown hosts
              <img key={src} src={src} alt={`${business.name}, foto ${index + 1}`} loading="lazy" />
            ))}
          </section>
        )}

        <section className={styles.section} aria-labelledby="etapas-titulo">
          <h2 id="etapas-titulo" className={styles.sectionTitle}>
            {theme.stepsTitle}
          </h2>
          <ol className={styles.steps}>
            {steps.map((step) => (
              <li key={step.title} className={styles.step}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {demo.google && (
          <section className={`${styles.section} ${styles.proof}`} aria-labelledby="avaliacoes-titulo">
            <div className={styles.score}>
              <p className={styles.scoreValue}>{formatRating(demo.google.rating)}</p>
              <h2 id="avaliacoes-titulo" className={styles.scoreLabel}>
                de 5 no Google, em {demo.google.reviews.toLocaleString("pt-BR")} avaliações de pacientes e clientes
              </h2>
            </div>
            {demo.reviews && demo.reviews.length > 0 && (
              <ul className={styles.reviews}>
                {demo.reviews.map((review) => (
                  <li key={review.author + review.text.slice(0, 12)}>
                    <blockquote className={styles.review}>
                      <p>{review.text}</p>
                      <footer>{review.author}, no Google</footer>
                    </blockquote>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section id="contato" className={`${styles.section} ${styles.contact}`} aria-labelledby="contato-titulo">
          <div>
            <h2 id="contato-titulo" className={styles.contactTitle}>
              {cta.title}
            </h2>
            <p className={styles.lead}>{cta.text}</p>
            <a className={styles.button} href={contactUrl} target="_blank" rel="noopener noreferrer">
              {business.whatsapp ? "Chamar no WhatsApp" : theme.ctaLabel}
            </a>
          </div>
          <dl className={styles.contactList}>
            {business.address && (
              <div>
                <dt>Endereço</dt>
                <dd>
                  <a href={mapsUrl(`${business.name} ${business.address}`)} target="_blank" rel="noopener noreferrer">
                    {business.address}
                  </a>
                </dd>
              </div>
            )}
            {business.hours && (
              <div>
                <dt>Horário</dt>
                {business.hours.map((line) => (
                  <dd key={line}>{line}</dd>
                ))}
              </div>
            )}
            {business.phoneDisplay && (
              <div>
                <dt>Telefone</dt>
                <dd>{business.phoneDisplay}</dd>
              </div>
            )}
            {business.instagram && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={`https://instagram.com/${business.instagram}`} target="_blank" rel="noopener noreferrer">
                    @{business.instagram}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerName}>{business.name}</p>
        {business.registration && <p>{business.registration}</p>}
        <p className={styles.notice}>
          {demo.isShowcase
            ? "Modelo de site criado por Gustavo Vinicius. Empresa e textos fictícios."
            : `Proposta de site criada por Gustavo Vinicius para ${business.name}. Conceito não oficial, feito com informações públicas da empresa.`}
        </p>
      </footer>

      <aside className={styles.ownerBar} aria-label="Sobre esta proposta">
        <p>
          {demo.isShowcase ? "Modelo de site" : "Proposta de site"} por <strong>Gustavo Vinicius</strong>
        </p>
        <a href={ownerUrl} target="_blank" rel="noopener noreferrer">
          Quero um site assim
        </a>
      </aside>
    </div>
  )
}
