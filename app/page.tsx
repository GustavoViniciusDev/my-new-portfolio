import { HomeExperience } from "@/components/home/home-experience"
import { ContactCta } from "@/components/site/contact-cta"
import { Manifesto } from "@/components/site/manifesto"
import { Process } from "@/components/site/process"
import { Services } from "@/components/site/services"
import { SiteFooter } from "@/components/site/site-footer"

export default function Home() {
  return (
    <>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <HomeExperience />
        <Manifesto />
        <Services />
        <Process />
        <ContactCta />
      </main>
      <SiteFooter />
    </>
  )
}
