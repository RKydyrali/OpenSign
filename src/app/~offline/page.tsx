"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/provider";

/**
 * Offline fallback page for PWA.
 */
export default function OfflinePage(): JSX.Element {
  const { t } = useTranslation();

  return (
    <main id="main-content" className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{t("offline.title")}</h1>
      <p className="text-muted-foreground">{t("offline.message")}</p>
      <Button asChild className="min-h-11">
        <Link href="/">{t("nav.home")}</Link>
      </Button>
    </main>
  );
}
