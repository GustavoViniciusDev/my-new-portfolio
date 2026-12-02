import { HomeExperience } from "@/components/home/home-experience"
import { ContactCta } from "@/components/site/contact-cta"
import { SiteFooter } from "@/components/site/site-footer"

export default function Home() {
  return (
    <>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <HomeExperience />
        <ContactCta />
      </main>
      <SiteFooter />
    </>
  )
}
