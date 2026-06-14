"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/provider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * PWA install prompt with accessible controls.
 */
export function InstallPrompt(): JSX.Element | null {
  const { t } = useTranslation();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event): void => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || dismissed) {
    return null;
  }

  const handleInstall = async (): Promise<void> => {
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setDeferred(null);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex gap-2 rounded-lg border bg-card p-4 shadow-lg" role="dialog" aria-label={t("install.prompt")}>
      <Button onClick={() => void handleInstall()}>{t("install.prompt")}</Button>
      <Button variant="ghost" onClick={() => setDismissed(true)}>
        {t("install.dismiss")}
      </Button>
    </div>
  );
}
