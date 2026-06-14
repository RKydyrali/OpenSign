"use client";

import { useCallback, useEffect, useState } from "react";
import type { ConversationEntry } from "@/types/gesture";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n/provider";
import { exportConversationTxt } from "@/lib/utils/formatTranscript";
import { loadHistory, saveHistory } from "@/lib/storage";

interface ConversationHistoryProps {
  onAddEntry?: (entry: ConversationEntry) => void;
  refreshKey?: number;
}

/**
 * Timestamped conversation log with export and clear.
 */
export function ConversationHistory({
  refreshKey = 0,
}: ConversationHistoryProps): JSX.Element {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<ConversationEntry[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setEntries(loadHistory());
  }, [refreshKey]);

  const handleExport = useCallback((): void => {
    const blob = new Blob([exportConversationTxt(entries)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opensign-history-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  const handleClear = useCallback((): void => {
    saveHistory([]);
    setEntries([]);
    setConfirmOpen(false);
  }, []);

  return (
    <section aria-labelledby="history-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="history-heading" className="text-lg font-semibold">
          {t("history.title")}
        </h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={entries.length === 0}>
            {t("history.export")}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)} disabled={entries.length === 0}>
            {t("history.clear")}
          </Button>
        </div>
      </div>
      <ul className="max-h-48 space-y-2 overflow-y-auto rounded-lg border p-3 text-sm" role="list">
        {entries.length === 0 ? (
          <li className="text-muted-foreground">{t("history.empty")}</li>
        ) : (
          entries
            .slice()
            .reverse()
            .map((entry) => (
              <li key={entry.id} className="border-b pb-2 last:border-0">
                <time dateTime={new Date(entry.timestamp).toISOString()} className="text-xs text-muted-foreground">
                  {new Date(entry.timestamp).toLocaleString()}
                </time>
                <p>{entry.text}</p>
              </li>
            ))
        )}
      </ul>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("history.confirmClear")}</DialogTitle>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="outline">{t("install.dismiss")}</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleClear}>
              {t("history.clear")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function addConversationEntry(entry: ConversationEntry): void {
  const history = loadHistory();
  saveHistory([...history, entry]);
}
