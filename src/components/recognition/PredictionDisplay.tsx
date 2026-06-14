import type { PredictionResult } from "@/types/gesture";

interface PredictionDisplayProps {
  prediction: PredictionResult | null;
}

/**
 * Displays the current recognized label and source.
 */
export function PredictionDisplay({ prediction }: PredictionDisplayProps): JSX.Element {
  if (!prediction) {
    return (
      <div className="rounded-md border border-dashed p-4 text-center text-muted-foreground" aria-live="polite">
        —
      </div>
    );
  }

  return (
    <div
      className="rounded-md border bg-card p-4 text-center"
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="text-3xl font-bold">{prediction.label}</p>
      <p className="text-sm text-muted-foreground">
        {Math.round(prediction.confidence * 100)}% · {prediction.source}
      </p>
    </div>
  );
}
