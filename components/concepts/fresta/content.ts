/*
 * Copy and data of the Fresta concept (fictional studio, Curitiba).
 * Photos: Pexels License (free commercial use, no attribution required). Sources in public/concepts/fresta/CREDITS.md.
 */

export const studio = {
  name: "Fresta",
  tagline: "Arquitetura & Interiores",
  city: "Curitiba · PR",
  coords: "25°25′S · 49°16′O",
  whatsapp: "https://wa.me/5541997959684",
}

/** One entry per scroll chapter of the 3D story, in order. Index = chapter number in the rig. */
export const chapters = [
  {
    id: "luz",
    sheet: "01",
    kicker: "Folha 01 · Estudo solar",
    title: ["Casas pensadas", "a partir da", "luz."],
    text: "Arquitetura residencial e interiores de alto padrão em Curitiba. Do primeiro traço à entrega das chaves.",
    hint: "Mova o cursor: o sol acompanha.",
  },
  {
    id: "olhar",
    sheet: "02",
    kicker: "Folha 02 · Fachada",
    title: ["Antes da forma,", "o terreno."],
    text: "Estudamos o sol, o vento e a vista de cada lote antes de desenhar uma parede. A casa nasce de onde a luz entra: uma fresta, um pano de vidro, um brise de carvalho que filtra a tarde.",
  },
  {
    id: "corte",
    sheet: "03",
    kicker: "Folha 03 · Corte A–A′",
    title: ["Por dentro,", "tudo se conversa."],
    text: "Arquitetura e interiores no mesmo desenho. Pé-direito, marcenaria, escada e luz natural decididos juntos, para que nada pareça acrescentado depois.",
  },
  {
    id: "camadas",
    sheet: "04",
    kicker: "Folha 04 · Vista explodida",
    title: ["Três camadas,", "um só escritório."],
    text: "Você fala com a mesma equipe do estudo ao último acabamento.",
    services: [
      { n: "01", name: "Arquitetura", text: "Estudo de massa, projeto legal e executivo." },
      { n: "02", name: "Interiores", text: "Layout, marcenaria, iluminação e curadoria de peças." },
      { n: "03", name: "Acompanhamento de obra", text: "Visitas semanais, compatibilização e entrega." },
    ],
  },
  {
    id: "materia",
    sheet: "05",
    kicker: "Folha 05 · Materiais",
    title: ["Cada material,", "escolhido à mão."],
    text: "Toque nas amostras para trocar a bancada e a parede da sala.",
  },
  {
    id: "noite",
    sheet: "06",
    kicker: "Folha 06 · 19h40",
    title: ["E quando anoitece,", "a casa continua sendo sua."],
    text: "",
  },
] as const

export type MaterialId = "carvalho" | "travertino" | "concreto" | "linho"

export const materials: { id: MaterialId; name: string; spec: string; swatch: string }[] = [
  { id: "carvalho", name: "Carvalho natural", spec: "Lâmina freijó · verniz fosco", swatch: "#B8916A" },
  { id: "travertino", name: "Travertino romano", spec: "Levigado · 2 cm", swatch: "#CDBB9E" },
  { id: "concreto", name: "Concreto aparente", spec: "Fôrma lisa · hidrofugado", swatch: "#A9A49B" },
  { id: "linho", name: "Linho cru", spec: "Painel tensionado · acústico", swatch: "#E4DDD0" },
]

export const projects = [
  {
    slug: "casa-patio",
    n: "01",
    name: "Casa Pátio",
    place: "Santa Felicidade, Curitiba",
    year: "2025",
    area: "420 m²",
    scope: "Arquitetura + interiores",
    cover: "/concepts/fresta/patio-capa.webp",
    detail: "/concepts/fresta/patio-detalhe.webp",
    text: "Dois volumes de concreto em torno de um pátio com uma árvore só. Todos os ambientes abrem para dentro, e o jardim vira a sala principal.",
  },
  {
    slug: "apto-batel",
    n: "02",
    name: "Apartamento Batel",
    place: "Batel, Curitiba",
    year: "2025",
    area: "186 m²",
    scope: "Interiores",
    cover: "/concepts/fresta/batel-capa.webp",
    detail: "/concepts/fresta/batel-detalhe.webp",
    text: "Planta aberta, escada em balanço e marcenaria contínua em carvalho. A luz do fim de tarde atravessa o apartamento inteiro.",
  },
  {
    slug: "casa-mata",
    n: "03",
    name: "Casa Mata",
    place: "Campina Grande do Sul, PR",
    year: "2024",
    area: "140 m²",
    scope: "Arquitetura",
    cover: "/concepts/fresta/mata-capa.webp",
    detail: "/concepts/fresta/mata-detalhe.webp",
    text: "Refúgio de fim de semana entre pinheiros. Estrutura leve, um deck elevado e uma lareira como centro da casa.",
  },
  {
    slug: "cozinha-pedra",
    n: "04",
    name: "Cozinha Pedra",
    place: "Ecoville, Curitiba",
    year: "2024",
    area: "38 m²",
    scope: "Interiores",
    cover: "/concepts/fresta/pedra-capa.webp",
    detail: "/concepts/fresta/pedra-detalhe.webp",
    text: "Ilha monolítica em pedra escura, marcenaria em terracota e uma coifa que some no teto. Cozinha para receber.",
  },
  {
    slug: "suite-linho",
    n: "05",
    name: "Suíte Linho",
    place: "Juvevê, Curitiba",
    year: "2023",
    area: "42 m²",
    scope: "Interiores",
    cover: "/concepts/fresta/linho-capa.webp",
    detail: "/concepts/fresta/linho-detalhe.webp",
    text: "Cabeceira estofada, cortina até o piso e só três tons. Um quarto feito para desacelerar.",
  },
] as const

export const process = [
  { n: "01", name: "Conversa", time: "Semana 1", text: "Visitamos o terreno ou o imóvel e entendemos como você vive hoje." },
  { n: "02", name: "Estudo", time: "Semanas 2–5", text: "Implantação, estudo de massa e estudo solar. Você aprova a ideia antes do detalhe." },
  { n: "03", name: "Projeto", time: "Semanas 6–14", text: "Projeto legal, executivo e de interiores, com todas as especificações fechadas." },
  { n: "04", name: "Obra", time: "Conforme cronograma", text: "Acompanhamos a obra toda semana e resolvemos o imprevisto antes que vire custo." },
  { n: "05", name: "Chaves", time: "Entrega", text: "Casa montada, limpa e com as luzes acesas. Você só chega." },
] as const
