import type { Metadata, Viewport } from "next"
import { FrestaSite } from "@/components/concepts/fresta/fresta-site"

export const metadata: Metadata = {
  title: "Fresta — Arquitetura & Interiores · Conceito",
  description:
    "Conceito de site para um escritório de arquitetura e interiores: a maquete 3D da casa se corta, se explode e anoitece conforme a leitura.",
}

export const viewport: Viewport = {
  themeColor: "#f2eee7",
  colorScheme: "light",
}

export default function FrestaPage() {
  return <FrestaSite />
}
