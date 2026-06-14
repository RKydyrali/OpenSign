"use client";

import type { PredictionResult } from "@/types/gesture";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n/provider";

interface ConfidenceBarProps {
  prediction: PredictionResult | null;
}

/**
 * Visual confidence indicator for the latest prediction.
 */
export function ConfidenceBar({ prediction }: ConfidenceBarProps): JSX.Element {
  const { t } = useTranslation();
  const value = prediction ? Math.round(prediction.confidence * 100) : 0;

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center justify-between text-sm">
        <span id="confidence-label">{t("confidence.label")}</span>
        <span aria-describedby="confidence-label">{value}%</span>
      </div>
      <Progress value={value} aria-label={`${t("confidence.label")}: ${value}%`} />
      {prediction && (
        <p className="text-xs text-muted-foreground">
          {prediction.label} ({prediction.source})
        </p>
      )}
    </div>
  );
}
