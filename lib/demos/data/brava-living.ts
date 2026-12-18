import type { Demo } from "../types"

// Showcase (fictional business): the imobiliária theme.
export const bravaLiving: Demo = {
  slug: "brava-living",
  niche: "imobiliaria",
  mode: "novo",
  createdAt: "2026-12-17",
  isShowcase: true,
  business: {
    name: "Brava Living Imóveis",
    shortName: "Brava Living",
    city: "Balneário Camboriú",
    neighborhood: "Praia Brava",
    address: "Av. Atlântica, 3000, sala 2, Balneário Camboriú - SC",
    whatsapp: "5541997959684",
    phoneDisplay: "(41) 99795-9684",
    hours: ["Seg a sáb, 9h às 19h", "Dom, com hora marcada"],
  },
  hero: {
    title: "Imóveis frente‑mar escolhidos um a um.",
    subtitle: "Compra, venda e lançamentos de alto padrão na Praia Brava e na Barra Sul, com atendimento de um corretor só.",
  },
  about: {
    title: "Poucos imóveis, todos visitados",
    text: "Só anunciamos o que já visitamos e fotografamos. Assim você vê o imóvel como ele é, e cada visita marcada já tem chance real de ser a última.",
    facts: [
      { value: "Visitado", label: "todo imóvel da carteira" },
      { value: "24h", label: "para a primeira seleção" },
      { value: "1", label: "corretor do início ao fim" },
    ],
  },
}
