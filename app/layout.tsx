import type { Metadata, Viewport } from "next"
import { RegisterSW } from "@/components/register-sw"
import "./modern.css"

export const metadata: Metadata = {
  title: "HerpDex",
  description: "Keep a care journal for your pets on this device.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "HERP-DEX" },
  icons: { icon: "/icons/icon-192x192.png", apple: "/icons/icon-512x512.png" },
}

export const viewport: Viewport = {
  themeColor: "#f6f8f5",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <RegisterSW />
        {children}
      </body>
    </html>
  )
}
