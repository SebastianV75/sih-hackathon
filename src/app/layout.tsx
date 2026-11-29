import { esMX } from "@clerk/localizations";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { apariencia } from "@/lib/apariencia";
import "./globals.css";

// Geist para toda la interfaz; Geist Mono solo para nombres de archivo, páginas, RFC e identificadores.
const sans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITULO = "Verbatim: cada dato con su fuente";
const DESCRIPCION =
  "Verbatim convierte un expediente de PDFs en un formato listo para firmar. Cada dato lleva su documento, su página y la cita textual, y el sistema comprueba que la cita exista en el PDF.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://verbatim-app-ten.vercel.app",
  ),
  title: { default: TITULO, template: "%s | Verbatim" },
  description: DESCRIPCION,
  applicationName: "Verbatim",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Verbatim",
    title: TITULO,
    description: DESCRIPCION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f19" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClerkProvider appearance={apariencia} localization={esMX} signInUrl="/entrar" signUpUrl="/registro">
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
