import { HomeExperience } from "@/components/home/home-experience"
import { ContactCta } from "@/components/site/contact-cta"
import { Manifesto } from "@/components/site/manifesto"
import { Packages } from "@/components/site/packages"
import { Process } from "@/components/site/process"
import { Services } from "@/components/site/services"
import { SiteFooter } from "@/components/site/site-footer"
import { TopNav } from "@/components/site/top-nav"

export default function Home() {
  return (
    <>
      <TopNav />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <HomeExperience />
        <Manifesto />
        <Services />
        <Process />
        <Packages />
        <ContactCta />
      </main>
      <SiteFooter />
    </>
  )
}
