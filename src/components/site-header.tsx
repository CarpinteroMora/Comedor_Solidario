"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { PARROQUIA } from "@/lib/types";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/servicios/", label: "Domingos" },
  { href: "/hermanos/", label: "Hermanos" },
  { href: "/movilidad/", label: "Movilidad" },
  { href: "/reportes/", label: "Reportes" },
  { href: "/respaldo/", label: "Respaldo" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border/70 bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Comedor solidario
          </p>
          <Link href="/" className="font-display text-2xl text-foreground sm:text-3xl">
            {PARROQUIA}
          </Link>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Registro dominical de hermanos, aportes dignificadores, raciones, menú e
            insumos a cargo de las comunidades.
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-1">
          {links.map((link) => {
            const path = pathname.endsWith("/") || pathname === "/" ? pathname : `${pathname}/`;
            const active =
              link.href === "/"
                ? path === "/"
                : path.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
