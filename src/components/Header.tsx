"use client";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const links = [
    { href: "/products", label: "Products" },
    { href: "/price-plans", label: "Price Plans" },
    { href: "/pages", label: "Pages" },
  ];

  const currentLabel = useMemo(() => {
    const match = links.find((l) => pathname === l.href);
    if (pathname === "/") return "Home";
    return match?.label ?? "";
  }, [pathname]);

  useEffect(() => {
    const base = "Data Admin";
    document.title = currentLabel ? `${currentLabel} - ${base}` : base;
  }, [currentLabel]);

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-6">
        <Link href="/" className="font-semibold">
          Data Admin
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {links.map((l) => {
            const isActive = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "font-semibold text-foreground"
                    : "text-foreground/70 hover:underline"
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
