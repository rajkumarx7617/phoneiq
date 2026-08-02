"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Signal } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/analyze", label: "Analyze" },
  { href: "/market", label: "Market" },
  { href: "/negotiate", label: "Negotiate" },
  { href: "/profit", label: "Profit" },
  { href: "/dealer", label: "Dealer" },
  { href: "/chat", label: "AI Chat" },
  { href: "/alerts", label: "Alerts" },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[rgba(7,16,24,0.82)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(30,200,165,0.15)] text-[var(--brand)] ring-1 ring-[rgba(30,200,165,0.35)] transition group-hover:bg-[rgba(30,200,165,0.25)]">
            <Signal className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            PhoneIQ <span className="text-[var(--brand)]">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm text-[var(--muted)] transition hover:text-[var(--ink)]",
                pathname === l.href && "bg-[var(--bg-soft)] text-[var(--ink)]"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/analyze"
            className="hidden rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-[#042018] transition hover:brightness-110 sm:inline-flex"
          >
            Check a deal
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-[var(--ink)] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--line)] bg-[var(--bg-elevated)] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm text-[var(--muted)]",
                  pathname === l.href && "bg-[var(--bg-soft)] text-[var(--ink)]"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
