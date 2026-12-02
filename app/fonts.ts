import localFont from "next/font/local"
import { Caveat_Brush, Inter_Tight, JetBrains_Mono } from "next/font/google"

// Display: Clash Display (Fontshare, ITF Free Font License — free for commercial use). Variable 200–700.
export const display = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  weight: "200 700",
  display: "swap",
})

// Text: Inter Tight. Chosen over Geist so the portfolio does not echo the Karyven case it showcases.
export const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
})

// Technical labels: JetBrains Mono.
export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

// Handwriting over the hero wordmark.
export const script = Caveat_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-caveat",
  display: "swap",
})

export const fontVariables = `${display.variable} ${sans.variable} ${mono.variable} ${script.variable}`
