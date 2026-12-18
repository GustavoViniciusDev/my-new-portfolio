import { Archivo, Bodoni_Moda, Cormorant_Garamond, Figtree, Instrument_Serif, Jost, Manrope } from "next/font/google"

// Demo typefaces, one pair per niche theme (lib/demos/themes.ts). All Google Fonts, OFL.
// Browsers only download the files a page actually uses.

const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-demo-instrument", display: "swap" })
const figtree = Figtree({ subsets: ["latin"], variable: "--font-demo-figtree", display: "swap" })
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-demo-bodoni", display: "swap" })
const manrope = Manrope({ subsets: ["latin"], variable: "--font-demo-manrope", display: "swap" })
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-demo-archivo", display: "swap" })
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-demo-cormorant", display: "swap" })
const jost = Jost({ subsets: ["latin"], variable: "--font-demo-jost", display: "swap" })

export const demoFontVariables = [instrument, figtree, bodoni, manrope, archivo, cormorant, jost]
  .map((font) => font.variable)
  .join(" ")
