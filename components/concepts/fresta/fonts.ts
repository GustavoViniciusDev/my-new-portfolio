import { IBM_Plex_Mono, Instrument_Serif } from "next/font/google"

// Display: Instrument Serif (OFL). Chosen in the decision preview (app/styleguide/arquitetura).
export const frestaSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-fresta-serif",
  display: "swap",
})

// Technical annotations: IBM Plex Mono (OFL). Body text stays on the portfolio's Inter Tight.
export const frestaMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-fresta-mono",
  display: "swap",
})
