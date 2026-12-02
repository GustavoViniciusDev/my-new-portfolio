import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Cursor } from "@/components/motion/cursor";
import { Grain } from "@/components/motion/grain";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

export const metadata: Metadata = {
  title: "Gustavo Vinicius — Senior Software Engineer",
  description: "Engenheiro de software sênior especializado em backend, arquitetura e evolução de sistemas em produção.",
  openGraph: {
    title: "Gustavo Vinicius — Senior Software Engineer",
    description: "Backend engineering, arquitetura e produtos digitais em produção.",
    locale: "pt_BR",
    type: "website",
  },
};

// Marks JS as available before first paint so animated text can start hidden without a flash.
const jsFlag = "document.documentElement.classList.add('js')";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <Grain />
        <Cursor />
      </body>
    </html>
  );
}
