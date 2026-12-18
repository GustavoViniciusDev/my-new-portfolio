import type { Demo } from "../types"

// Showcase (fictional business): the odonto theme with its defaults.
export const lumenOdontologia: Demo = {
  slug: "lumen-odontologia",
  niche: "odonto",
  mode: "novo",
  createdAt: "2026-12-17",
  isShowcase: true,
  business: {
    name: "Lumen Odontologia",
    city: "Curitiba",
    neighborhood: "Batel",
    address: "Av. do Batel, 1200, sala 804, Curitiba - PR",
    whatsapp: "5541997959684",
    phoneDisplay: "(41) 99795-9684",
    hours: ["Seg a sex, 8h às 19h", "Sáb, 8h às 12h"],
  },
  hero: {
    title: "Um sorriso planejado com calma, do primeiro exame ao último retorno.",
    subtitle: "Estética dental e implantes no Batel, com plano por escrito antes de qualquer procedimento.",
  },
  about: {
    title: "Uma clínica pequena de propósito",
    text: "Atendemos poucos pacientes por dia para que cada consulta tenha tempo. O mesmo dentista acompanha você do planejamento ao resultado, e todo tratamento começa com fotos, escaneamento digital e uma simulação do sorriso.",
    facts: [
      { value: "1", label: "dentista do início ao fim" },
      { value: "3D", label: "escaneamento sem moldeira" },
      { value: "Por escrito", label: "plano, prazo e valor" },
    ],
  },
}
