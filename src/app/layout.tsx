import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Bot, Inbox, ListChecks } from "lucide-react";
import { SchedulerHeartbeat } from "@/components/SchedulerHeartbeat";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Agent Reminders",
  description: "Schedule browser agents to do recurring web work for you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakarta.variable}`}>
      <body suppressHydrationWarning className="text-stone-800 antialiased">
        <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 md:px-8 md:py-6">
          <header className="relative z-20 mb-8 flex items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white/55 px-3 py-3 shadow-lg shadow-violet-500/5 backdrop-blur-xl md:rounded-full md:px-4 md:py-3.5">
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-rose-100/20 via-transparent to-violet-100/25 md:rounded-full" />
            <div className="relative z-10 rounded-full border border-violet-300/70 bg-gradient-to-r from-violet-200 via-rose-100 to-amber-100 px-4 py-2 shadow-md shadow-violet-500/15 ring-1 ring-white/70 md:px-5">
              <Link
                href="/"
                className="flex items-center text-sm font-extrabold uppercase tracking-[0.16em] text-stone-950 md:text-base"
              >
                Agent Reminders
              </Link>
            </div>
            <nav className="relative z-10 flex items-center gap-1 rounded-full bg-violet-100/70 p-1 text-xs font-semibold text-stone-700 ring-1 ring-violet-200/60 md:gap-1.5 md:text-sm">
              <Link
                className="flex items-center gap-1.5 rounded-full px-2.5 py-2 transition hover:bg-white/85 hover:text-stone-950 md:px-3.5"
                href="/"
              >
                <Bot size={15} strokeWidth={2} />
                Chat
              </Link>
              <Link
                className="flex items-center gap-1.5 rounded-full px-2.5 py-2 transition hover:bg-white/85 hover:text-stone-950 md:px-3.5"
                href="/automations"
              >
                <ListChecks size={15} strokeWidth={2} />
                Automations
              </Link>
              <Link
                className="flex items-center gap-1.5 rounded-full px-2.5 py-2 transition hover:bg-white/85 hover:text-stone-950 md:px-3.5"
                href="/inbox"
              >
                <Inbox size={15} strokeWidth={2} />
                Inbox
              </Link>
            </nav>
          </header>
          {children}
          <SchedulerHeartbeat />
        </div>
      </body>
    </html>
  );
}
