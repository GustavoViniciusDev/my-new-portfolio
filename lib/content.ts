import { site } from "./site"

/** Home copy (PT). EN arrives with i18n in Phase 8; keep every string here, not in components. */
export const nav = [
  { href: "#projetos", label: "Projetos" },
  { href: "#contato", label: "Contato" },
] as const

export const hero = {
  kicker: "Design, 3D e motion para a web",
  location: `${site.city}, ${site.region}`,
  title: ["Sites que", "param o", "scroll."],
  subtitle: "Design, 3D e motion para marcas que querem parecer do tamanho que são.",
  primaryCta: "Quero um site assim",
  secondaryCta: "Ver projetos",
}

export const manifesto = {
  label: "Manifesto",
  text: "Um site bonito não é vaidade. É o primeiro contato com a sua marca, e ele decide em poucos segundos se o cliente fica ou vai embora. Por isso cada projeto começa pela luz, pela profundidade e pelo ritmo do scroll, até o site ter a presença que a sua empresa já tem fora da tela.",
  signature: "Design de alto nível, com engenharia sênior por trás.",
}

export const projectsSection = {
  label: "Projetos",
  title: "Projetos em destaque",
  intro: "Dois lançamentos reais e três conceitos que mostram até onde um site pode ir.",
  caseCta: "Ver case",
  conceptCta: "Ver conceito",
  conceptBadge: "Conceito",
}

export const archive = {
  label: "Arquivo",
  title: "Conceitos",
  intro: "Projetos de estudo, sem cliente real. Cada um explora um nicho com uma linguagem visual própria.",
  all: "Todos",
}

export const services = {
  label: "Serviços",
  title: "Do conceito ao site no ar",
  items: [
    {
      title: "Site cinematográfico",
      text: "Site institucional com direção de arte, 3D e motion, para a marca ser lembrada depois do primeiro acesso.",
      deliverables: ["Direção de arte", "Design", "3D", "Motion", "Desenvolvimento"],
    },
    {
      title: "Landing de lançamento",
      text: "Uma página para um produto, evento ou campanha, desenhada para converter no dia em que vai ao ar.",
      deliverables: ["Narrativa de scroll", "Design", "Motion", "Métricas"],
    },
    {
      title: "Redesign premium",
      text: "O seu site atual refeito com outra presença: a mesma marca, em outro patamar.",
      deliverables: ["Auditoria", "Direção de arte", "Design", "Desenvolvimento"],
    },
    {
      title: "Site + sistema",
      text: "Quando o site precisa de painel, login, integrações ou automações. Engenharia sênior, feita para durar.",
      deliverables: ["Arquitetura", "Integrações", "Painel", "Automação e IA"],
    },
  ],
}

export const packages = {
  label: "Pacotes",
  title: "Pacotes",
  priceLabel: "a partir de",
  pricePlaceholder: "R$ —",
  cta: "Quero este pacote",
  items: [
    {
      name: "Lançamento",
      text: "Landing de uma página para lançar um produto, evento ou campanha.",
      includes: ["Direção de arte", "Página única com seções sob medida", "Motion e microinterações", "SEO e performance"],
    },
    {
      name: "Presença",
      text: "Site institucional completo, com a experiência que a marca merece.",
      includes: ["Direção de arte e identidade digital", "Páginas institucionais", "3D e motion", "Versão em inglês"],
    },
    {
      name: "Sob medida",
      text: "Site com sistema por trás: painel, integrações e automações.",
      includes: ["Tudo do pacote Presença", "Login e painel administrativo", "Integrações e APIs", "Automação e IA"],
    },
  ],
}

export const process = {
  label: "Processo",
  title: "Como um projeto acontece",
  steps: [
    { title: "Descoberta", text: "Conversa sobre o negócio, o público e o que o site precisa fazer." },
    { title: "Direção de arte", text: "Referências, paleta, tipografia e conceito aprovados antes de desenhar." },
    { title: "Design", text: "Todas as telas, no desktop e no celular, com o conteúdo real." },
    { title: "3D & motion", text: "Objeto 3D, transições e animações a serviço do conteúdo." },
    { title: "Lançamento", text: "Site no ar, rápido, com SEO e métricas configurados." },
  ],
}

export const contact = {
  label: "Contato",
  title: "Vamos criar o seu?",
  text: "Me conte sobre o projeto pelo WhatsApp ou por e-mail.",
  whatsappCta: "Chamar no WhatsApp",
  whatsappMessage: "Olá, Gustavo! Quero conversar sobre um site.",
  marquee: ["Sites", "3D", "Motion", "Lançamentos"],
}

export const footer = {
  rights: "Todos os direitos reservados.",
  backToTop: "Voltar ao topo",
}

export const whatsappLink = (message: string) => `${site.whatsapp.url}?text=${encodeURIComponent(message)}`

/** Home: one scroll-driven stage (desk → dive → ribbon → gallery). */
export const home = {
  wordmark: "GUSTAVO",
  script: "sites que se movem",
  hint: "role para entrar no trabalho",
  tags: { top: "início", work: "projetos", contact: "contato", talk: "vamos conversar" },
  logo: "GUSTAVO VINICIUS",
  headline: ["SITES QUE", "PARAM O SCROLL"],
  caption: "Uma galeria dos sites que eu desenho e desenvolvo.",
  bottomText: "Design, 3D e motion para marcas que querem parecer do tamanho que são.",
  chapters: ["Mesa", "Mergulho", "Fita", "Galeria"],
  galleryLabel: "Galeria",
  badge: {
    title: ["DEV", "CARD"],
    year: "2026",
    role: "DESIGN // 3D // MOTION // DEV",
    rows: [
      ["NOME", "GUSTAVO VINICIUS"],
      ["FOCO", "SITES · 3D · MOTION"],
      ["BASE", `${site.city.toUpperCase()}, ${site.region}`],
      ["STACK", "NEXT · THREE · GSAP"],
    ],
  },
  caseCta: "Ver case",
  conceptCta: "Ver conceito",
}
