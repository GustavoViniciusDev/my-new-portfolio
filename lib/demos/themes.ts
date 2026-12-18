import type { DemoService, DemoStep, Niche } from "./types"

/**
 * One identity per niche, not one layout in four colors: palette, type and the hero's frame all change.
 * Colors are checked for AA contrast of ink on base and on-accent on accent.
 */
export type Theme = {
  label: string
  /** CSS custom properties set on the demo root. */
  vars: Record<string, string>
  /** Font-family variables from lib/demos/fonts.ts. */
  display: string
  body: string
  /** Shape of the hero picture frame. */
  frame: "arch" | "oval" | "slab" | "window"
  colorScheme: "light" | "dark"
  nav: { services: string; about: string; contact: string }
  ctaLabel: string
  servicesTitle: string
  stepsTitle: string
  services: DemoService[]
  steps: DemoStep[]
  ctaTitle: string
  ctaText: string
}

export const themes: Record<Niche, Theme> = {
  odonto: {
    label: "Porcelana",
    vars: {
      "--d-base": "#F5F7F6",
      "--d-surface": "#E6EEEB",
      "--d-ink": "#14231F",
      "--d-muted": "#4D5E59",
      "--d-accent": "#24675F",
      "--d-on-accent": "#FFFFFF",
      "--d-line": "rgb(20 35 31 / 0.12)",
      "--d-frame-a": "#CFE0DA",
      "--d-frame-b": "#9BBFB5",
    },
    display: "var(--font-demo-instrument)",
    body: "var(--font-demo-figtree)",
    frame: "arch",
    colorScheme: "light",
    nav: { services: "Tratamentos", about: "A clínica", contact: "Contato" },
    ctaLabel: "Agendar avaliação",
    servicesTitle: "Tratamentos",
    stepsTitle: "Como é a primeira consulta",
    services: [
      { title: "Lentes de contato dental", description: "Facetas finas em porcelana, planejadas no computador antes de tocar no dente." },
      { title: "Implantes", description: "Cirurgia guiada e prótese fixa, com o plano e o prazo explicados no primeiro dia." },
      { title: "Clareamento", description: "Em consultório ou com moldeira em casa, acompanhado até o tom que você quer." },
      { title: "Alinhadores invisíveis", description: "Placas transparentes trocadas a cada etapa, sem bráquetes e sem fios." },
    ],
    steps: [
      { title: "Conversa", text: "Você conta o que incomoda e o que espera do sorriso." },
      { title: "Exame e fotos", text: "Escaneamento digital, radiografia e fotos do sorriso." },
      { title: "Plano por escrito", text: "Tratamento, prazo e valor detalhados antes de começar." },
    ],
    ctaTitle: "Agende sua avaliação",
    ctaText: "Responda pelo WhatsApp e escolha o melhor horário. A primeira conversa já sai com um plano.",
  },

  estetica: {
    label: "Rosé",
    vars: {
      "--d-base": "#F1E9E8",
      "--d-surface": "#E6D6D6",
      "--d-ink": "#2B1A23",
      "--d-muted": "#6A5560",
      "--d-accent": "#8E3E5E",
      "--d-on-accent": "#FFFFFF",
      "--d-line": "rgb(43 26 35 / 0.14)",
      "--d-frame-a": "#E4C9CC",
      "--d-frame-b": "#C99AA7",
    },
    display: "var(--font-demo-bodoni)",
    body: "var(--font-demo-manrope)",
    frame: "oval",
    colorScheme: "light",
    nav: { services: "Procedimentos", about: "Sobre", contact: "Contato" },
    ctaLabel: "Agendar avaliação",
    servicesTitle: "Procedimentos",
    stepsTitle: "Do primeiro contato ao resultado",
    services: [
      { title: "Harmonização facial", description: "Ajustes de proporção que respeitam o seu rosto, sem padronizar traços." },
      { title: "Toxina botulínica", description: "Suaviza linhas de expressão mantendo os movimentos naturais." },
      { title: "Bioestimuladores", description: "Estimulam o colágeno para firmeza gradual ao longo dos meses." },
      { title: "Skinbooster", description: "Hidratação profunda que devolve viço e textura à pele." },
    ],
    steps: [
      { title: "Avaliação", text: "Análise do rosto e da pele, e do que você quer mudar." },
      { title: "Plano", text: "Procedimentos, sessões e valores combinados antes de começar." },
      { title: "Acompanhamento", text: "Retorno marcado para ver o resultado e ajustar se preciso." },
    ],
    ctaTitle: "Agende sua avaliação",
    ctaText: "Mande uma mensagem e receba os horários disponíveis da semana.",
  },

  arquitetura: {
    label: "Concreto",
    vars: {
      "--d-base": "#E3E1DC",
      "--d-surface": "#D3D0C9",
      "--d-ink": "#191917",
      "--d-muted": "#55534E",
      "--d-accent": "#1E3B5C",
      "--d-on-accent": "#FFFFFF",
      "--d-line": "rgb(25 25 23 / 0.16)",
      "--d-frame-a": "#C3C0B8",
      "--d-frame-b": "#9C9A93",
    },
    display: "var(--font-demo-archivo)",
    body: "var(--font-demo-archivo)",
    frame: "slab",
    colorScheme: "light",
    nav: { services: "Serviços", about: "Escritório", contact: "Contato" },
    ctaLabel: "Falar sobre um projeto",
    servicesTitle: "O que fazemos",
    stepsTitle: "Como um projeto anda",
    services: [
      { title: "Arquitetura residencial", description: "Casas e reformas completas, do estudo de massa ao detalhamento executivo." },
      { title: "Interiores", description: "Marcenaria, iluminação e acabamentos desenhados para cada ambiente." },
      { title: "Corporativo", description: "Escritórios e lojas que traduzem a marca em espaço." },
      { title: "Gestão de obra", description: "Acompanhamento técnico para o que foi desenhado sair do papel igual." },
    ],
    steps: [
      { title: "Briefing", text: "Visita ao terreno ou imóvel e conversa sobre uso, rotina e orçamento." },
      { title: "Estudo preliminar", text: "Plantas e imagens 3D para validar a ideia antes do detalhamento." },
      { title: "Executivo", text: "Projeto completo, com memorial e compatibilização." },
      { title: "Obra", text: "Visitas técnicas até a entrega das chaves." },
    ],
    ctaTitle: "Tem um projeto em mente?",
    ctaText: "Conte o que você quer construir ou reformar. Respondemos com os próximos passos e prazos.",
  },

  imobiliaria: {
    label: "Noite",
    vars: {
      "--d-base": "#0F1B2A",
      "--d-surface": "#172638",
      "--d-ink": "#F1EDE4",
      "--d-muted": "#A9B1BB",
      "--d-accent": "#C9A86A",
      "--d-on-accent": "#0F1B2A",
      "--d-line": "rgb(241 237 228 / 0.14)",
      "--d-frame-a": "#24384F",
      "--d-frame-b": "#3B5470",
    },
    display: "var(--font-demo-cormorant)",
    body: "var(--font-demo-jost)",
    frame: "window",
    colorScheme: "dark",
    nav: { services: "Imóveis", about: "Sobre", contact: "Contato" },
    ctaLabel: "Falar com um corretor",
    servicesTitle: "Como atendemos",
    stepsTitle: "Da primeira visita à escritura",
    services: [
      { title: "Compra", description: "Curadoria de imóveis de alto padrão de acordo com o seu estilo de vida." },
      { title: "Venda", description: "Fotografia profissional, avaliação de mercado e divulgação para compradores qualificados." },
      { title: "Lançamentos", description: "Acesso antecipado às melhores unidades dos novos empreendimentos." },
      { title: "Investimento", description: "Análise de rentabilidade para quem compra para alugar ou revender." },
    ],
    steps: [
      { title: "Perfil", text: "Entendemos o que você procura: região, metragem, vista e prazo." },
      { title: "Seleção", text: "Visitas só aos imóveis que fazem sentido, com agenda flexível." },
      { title: "Negociação", text: "Proposta, documentação e escritura acompanhadas de perto." },
    ],
    ctaTitle: "Encontre o próximo endereço",
    ctaText: "Diga o que você procura e receba uma seleção de imóveis em até 24 horas.",
  },
}
