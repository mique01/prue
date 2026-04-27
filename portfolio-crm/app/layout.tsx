import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Wealth Desk — Portfolio CRM",
  description: "Sistema de gestión de portfolios para asesores financieros",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${sans.variable} ${mono.variable} bg-[#0a0a0a] text-zinc-100 antialiased min-h-screen`}
      >
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="w-14 border-r border-zinc-800 flex flex-col items-center py-4 gap-6 fixed h-full z-50 bg-[#0a0a0a]">
            <div className="w-8 h-8 bg-amber-400 rounded-sm flex items-center justify-center">
              <span className="text-black font-semibold text-xs font-mono">W</span>
            </div>
            <nav className="flex flex-col gap-2 mt-4">
              <SidebarIcon href="/" label="Dashboard" icon="⊞" />
              <SidebarIcon href="/clientes" label="Clientes" icon="◎" />
              <SidebarIcon href="/api/prices" label="Mercado" icon="↗" />
            </nav>
          </aside>
          <main className="ml-14 flex-1 min-h-screen">{children}</main>
        </div>
      </body>
    </html>
  );
}

function SidebarIcon({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: string;
}) {
  return (
    <a
      href={href}
      title={label}
      className="w-9 h-9 flex items-center justify-center rounded text-zinc-500 hover:text-amber-400 hover:bg-zinc-800 transition-colors text-sm"
    >
      {icon}
    </a>
  );
}
