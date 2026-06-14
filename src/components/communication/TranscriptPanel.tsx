"use client";

import { useTranslation } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

interface TranscriptPanelProps {
  transcript: string;
  clearCountdown: number | null;
}

/**
 * Live transcript with auto-clear countdown indicator.
 */
export function TranscriptPanel({
  transcript,
  clearCountdown,
}: TranscriptPanelProps): JSX.Element {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="transcript-heading" className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 id="transcript-heading" className="text-lg font-semibold">
          {t("transcript.title")}
        </h2>
        {clearCountdown !== null && (
          <span
            className={cn(
              "text-xs text-muted-foreground",
              "motion-safe:animate-pulse",
            )}
            aria-live="polite"
          >
            {t("transcript.clearing", { seconds: clearCountdown })}
          </span>
        )}
      </div>
      <div
        className="min-h-[120px] rounded-lg border bg-card p-4 text-lg leading-relaxed"
        aria-live="polite"
        aria-atomic="true"
        role="status"
      >
        {transcript || (
          <span className="text-muted-foreground">{t("transcript.empty")}</span>
        )}
      </div>
    </section>
  );
}
