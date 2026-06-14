"use client";

import { useRef } from "react";
import type { GesturePack } from "@/types/gesture";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/provider";
import { saveGesturePack } from "@/lib/storage";

interface ModelExporterProps {
  pack: GesturePack | null;
  onImported: () => void;
}

/**
 * Export/import gesture packs as JSON files.
 */
export function ModelExporter({ pack, onImported }: ModelExporterProps): JSX.Element {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleExport = (): void => {
    if (!pack) {
      return;
    }
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opensign-${pack.label}-pack.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File): Promise<void> => {
    const text = await file.text();
    const imported = JSON.parse(text) as GesturePack;
    await saveGesturePack(imported);
    onImported();
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={handleExport} disabled={!pack}>
        {t("training.export")}
      </Button>
      <Button variant="outline" onClick={() => inputRef.current?.click()}>
        {t("training.import")}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleImport(file);
          }
        }}
      />
    </div>
  );
}
