import { site } from "./site"

/** Home copy (PT). EN arrives with i18n in Phase 8; keep every string here, not in components. */
export const nav = [
  { href: "#projetos", label: "Projetos" },
  { href: "#planos", label: "Planos" },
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
  label: "Por quê",
  text: "O seu site é a primeira reunião com o cliente, e ela dura poucos segundos. Nesse tempo ele decide se a sua empresa é grande, cuidadosa e confiável, ou se vai procurar outra. Um site comum passa batido. Um site como estes vira assunto.",
  signature: "Direção de arte e engenharia na mesma pessoa, do primeiro rascunho ao site no ar.",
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
  title: "Escolha o seu ponto de partida",
  items: [
    {
      title: "Site institucional sob medida",
      text: "Direção de arte, 3D e movimento para a sua marca parecer do tamanho que ela é.",
      deliverables: ["Direção de arte", "Design", "3D", "Motion", "Desenvolvimento"],
    },
    {
      title: "Landing de lançamento",
      text: "Uma página para um produto, evento ou campanha, pensada para converter desde o dia em que vai ao ar.",
      deliverables: ["Narrativa de scroll", "Design", "Motion", "Métricas"],
    },
    {
      title: "Redesign premium",
      text: "O seu site atual refeito do zero: a mesma marca, com outra presença.",
      deliverables: ["Auditoria", "Direção de arte", "Design", "Desenvolvimento"],
    },
    {
      title: "Site com sistema",
      text: "Quando o site precisa de login, painel, integrações ou automações. Construído para durar.",
      deliverables: ["Arquitetura", "Integrações", "Painel", "Automação e IA"],
    },
  ],
}

export const packages = {
  label: "Planos",
  title: "Escolha o seu plano",
  intro: "Preço fechado e prazo combinado antes de começar. Sem surpresa no meio do caminho.",
  cta: "Quero este plano",
  featuredCta: "Começar agora",
  deadlineLabel: "Prazo estimado",
  items: [
    {
      name: "Essential",
      subtitle: "Landing Page Premium",
      prefix: "",
      price: "R$ 1.490",
      deadline: "2 a 3 dias úteis",
      featured: false,
      includes: ["Página única personalizada", "Animações e microinterações", "Responsividade", "Integração com WhatsApp", "SEO técnico básico"],
    },
    {
      name: "Signature",
      subtitle: "Website Premium",
      prefix: "",
      price: "R$ 2.490",
      deadline: "4 a 6 dias úteis",
      featured: true,
      badge: "Oferta principal",
      includes: ["Até 5 páginas", "Identidade visual aplicada", "Animações avançadas", "Elementos 3D selecionados", "Formulários e integrações", "Analytics e SEO técnico"],
    },
    {
      name: "Immersive",
      subtitle: "Experiência Digital Imersiva",
      prefix: "a partir de",
      price: "R$ 3.990",
      deadline: "7 a 10 dias úteis",
      featured: false,
      includes: ["Design exclusivo", "Experiências 3D interativas", "Scroll storytelling", "Animações personalizadas", "Otimização de performance", "Integrações sob demanda"],
    },
  ],
}

export const process = {
  label: "Processo",
  title: "Do primeiro papo ao site no ar",
  steps: [
    { title: "Conversa", text: "Entendo o seu negócio, o seu cliente e o que o site precisa fazer por você." },
    { title: "Direção de arte", text: "Referências, cores, tipografia e conceito aprovados antes de qualquer tela." },
    { title: "Design, 3D e motion", text: "Todas as telas, no computador e no celular, já com o seu conteúdo real." },
    { title: "No ar", text: "Site rápido, pronto para o Google e para receber os seus clientes." },
  ],
}

export const contact = {
  label: "Contato",
  title: "O próximo é o seu",
  text: "Me conte sobre a sua marca e o que você espera do site. Quem responde sou eu.",
  whatsappCta: "Quero um site assim",
  whatsappMessage: "Olá, Gustavo! Vi o seu portfólio e quero um site assim.",
  marquee: ["Sob medida", "3D", "Movimento", "Direção de arte"],
}

export const footer = {
  rights: "Todos os direitos reservados.",
  backToTop: "Voltar ao topo",
}

export const whatsappLink = (message: string) => `${site.whatsapp.url}?text=${encodeURIComponent(message)}`

/** Home: one scroll-driven stage (desk → dive → ribbon → gallery). */
export const home = {
  wordmark: "GUSTAVO",
  script: "feito sob medida",
  hint: "role e veja de perto",
  tags: { top: "início", work: "projetos", plans: "planos", contact: "contato", talk: "quero um site assim" },
  logo: "GUSTAVO VINICIUS",
  headline: ["NINGUÉM ESQUECE", "UM SITE ASSIM"],
  caption: "Cada site desta galeria foi desenhado e programado do zero, sob medida para a marca.",
  bottomText: "Direção de arte, 3D e movimento para marcas que querem ser lembradas.",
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
