import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import "./jogo.css";
import { cn } from "@/lib/utils";
import { ThemeScript } from "@/components/ui/theme-toggle";
import { Toaster } from "@/components/ui/toast";

const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono" });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-bricolage" });

const descricao =
  "Jogo de workshop sobre TDD, BDD e teste de mutação: escreva o teste antes do código, monte cenários Dado, Quando, Então e solte mutantes para ver se os testes seguram.";

export const metadata: Metadata = {
  metadataBase: new URL("https://testes.marciowendell.com.br"),
  title: "Jogo dos testes",
  description: descricao,
  openGraph: { locale: "pt_BR", type: "website", siteName: "Jogo dos testes", title: "Jogo dos testes", description: descricao },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={cn("antialiased", bricolage.variable, plexSans.variable, plexMono.variable)}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
