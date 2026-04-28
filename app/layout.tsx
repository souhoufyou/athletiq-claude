import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AthletIQ",
  description: "Ton coach adaptatif intelligent. Progression personnalisée, guardrails de sécurité, analyse de séances.",
  icons: {
    apple: "/brand/athletiq-icon.png",
    icon: "/brand/athletiq-icon.png"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ff7a18"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
