import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Cursor } from "@/components/motion/cursor";
import { Grain } from "@/components/motion/grain";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Spotlight } from "@/components/motion/spotlight";
import { AmbientBackdrop } from "@/components/site/ambient-backdrop";
import { SiteChrome } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: {
    default: "Gustavo Vinicius — Sites sob medida com 3D e movimento",
    template: "%s · Gustavo Vinicius",
  },
  description: "Sites com direção de arte, 3D e movimento, desenhados e programados do zero para marcas que querem ser lembradas.",
  openGraph: {
    title: "Gustavo Vinicius — Sites sob medida com 3D e movimento",
    description: "Sites com direção de arte, 3D e movimento, desenhados e programados do zero para marcas que querem ser lembradas.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080A",
  colorScheme: "dark",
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
        <SiteChrome>
          <AmbientBackdrop />
          <Spotlight />
        </SiteChrome>
        <SmoothScroll>{children}</SmoothScroll>
        <SiteChrome>
          <Grain />
          <Cursor />
        </SiteChrome>
      </body>
    </html>
  );
}
