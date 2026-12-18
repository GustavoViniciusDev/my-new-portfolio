import type { Demo } from "../types"

// Showcase (fictional business): the estética theme.
export const maisonIris: Demo = {
  slug: "maison-iris",
  niche: "estetica",
  mode: "novo",
  createdAt: "2026-12-17",
  isShowcase: true,
  business: {
    name: "Maison Íris Estética Avançada",
    shortName: "Maison Íris",
    city: "São Paulo",
    neighborhood: "Vila Nova Conceição",
    address: "R. Afonso Braz, 500, conj. 31, São Paulo - SP",
    whatsapp: "5541997959684",
    phoneDisplay: "(41) 99795-9684",
    hours: ["Ter a sex, 9h às 20h", "Sáb, 9h às 15h"],
  },
  hero: {
    title: "Resultados que ninguém aponta, mas todo mundo percebe.",
    subtitle: "Harmonização facial e tratamentos de pele com avaliação individual e acompanhamento depois de cada sessão.",
  },
  about: {
    title: "Menos é o nosso padrão",
    text: "Cada plano parte do seu rosto e da sua rotina, não de um protocolo pronto. Indicamos só o que faz diferença e dizemos com clareza quando um procedimento não é para você.",
    facts: [
      { value: "Individual", label: "plano para cada rosto" },
      { value: "15 dias", label: "retorno incluso" },
      { value: "Anvisa", label: "produtos registrados" },
    ],
  },
}
