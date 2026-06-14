"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

/**
 * Primary navigation with semantic landmarks.
 */
export function AppNav(): JSX.Element {
  const pathname = usePathname();
  const { t } = useTranslation();

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/training", label: t("nav.training") },
    { href: "/settings", label: t("nav.settings") },
  ];

  return (
    <nav aria-label="Main navigation" className="border-b bg-card">
      <ul className="mx-auto flex max-w-6xl gap-1 p-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={cn(
                "inline-flex min-h-11 items-center rounded-md px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                pathname === link.href ? "bg-primary text-primary-foreground" : "hover:bg-accent",
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
