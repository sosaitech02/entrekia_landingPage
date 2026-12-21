import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import { RouteTransitionBar } from "@/components/ui/RouteTransitionBar";
import { SITE_URL } from "@/lib/constants";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ENTREKIA — Plataforma de Gestión para Empresas de Paquetería y Courier",
    template: "%s | ENTREKIA",
  },
  description:
    "Software operativo todo en uno para empresas de paquetería, casilleros y courier entre EE. UU. y Latinoamérica. Recepción con escaneo, manifiestos en 1 clic, rastreo 24/7 y notificaciones automáticas por WhatsApp.",
  keywords: [
    "software courier",
    "sistema de paquetería",
    "casilleros Miami LATAM",
    "manifiestos de carga",
    "tracking paquetería",
    "gestión courier Nicaragua",
    "ENTREKIA",
  ],
  openGraph: {
    type: "website",
    locale: "es_NI",
    siteName: "ENTREKIA",
    title: "ENTREKIA — Plataforma de Gestión para Empresas de Paquetería y Courier",
    description:
      "Centraliza recepción en bodega, manifiestos aéreos y marítimos, portal de rastreo y alertas automáticas por WhatsApp para tu operación courier EE. UU. ↔ LATAM.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ENTREKIA — Plataforma de Gestión para Empresas de Paquetería y Courier",
    description:
      "Deja atrás Excel y las respuestas manuales en WhatsApp. Opera tu courier EE. UU. ↔ LATAM desde una sola plataforma.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-midnight-ink font-sans">
        <RouteTransitionBar />
        {children}
      </body>
    </html>
  );
}
