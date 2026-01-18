import type { Metadata } from "next";
import "./globals.css";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import Navbar from "@/components/navbar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: "RPG Campaign Manager",
  description: "Sistema de gerenciamento de campanhas de RPG - Pistas, NPCs e Locais",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "RPG Campaign Manager",
    description: "Sistema de gerenciamento de campanhas de RPG - Pistas, NPCs e Locais",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className="bg-dark min-h-screen font-poppins">
        <LenisProvider>
          <ToastProvider>
            <Navbar />
            <main className="pt-16">
              {children}
            </main>
          </ToastProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
