import type { Demo } from "../types"

// Showcase (fictional business): the arquitetura theme.
export const tracoNorte: Demo = {
  slug: "traco-norte",
  niche: "arquitetura",
  mode: "reestilizacao",
  createdAt: "2026-12-17",
  isShowcase: true,
  business: {
    name: "Traço Norte Arquitetura",
    shortName: "Traço Norte",
    city: "Curitiba",
    neighborhood: "Alto da Glória",
    address: "R. Mateus Leme, 1500, Curitiba - PR",
    whatsapp: "5541997959684",
    phoneDisplay: "(41) 99795-9684",
    instagram: "traconorte.arq",
    hours: ["Seg a sex, 9h às 18h"],
  },
  hero: {
    title: "Casas desenhadas para a luz de onde estão.",
    subtitle: "Arquitetura residencial e interiores em Curitiba, com o mesmo time do primeiro traço à entrega da obra.",
  },
  about: {
    title: "Um escritório que vai à obra",
    text: "Projetamos poucas casas por ano para acompanhar cada uma de perto. Começamos pelo terreno, pelo sol e pela rotina de quem vai morar, e só depois pelo desenho.",
    facts: [
      { value: "Terreno", label: "estudo de insolação em todo projeto" },
      { value: "3D", label: "maquete antes do executivo" },
      { value: "Na obra", label: "visitas técnicas até a entrega" },
    ],
  },
}
