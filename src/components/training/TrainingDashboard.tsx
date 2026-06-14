"use client";

import { useCallback, useEffect, useState } from "react";
import type { GesturePack } from "@/types/gesture";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n/provider";
import {
  deleteSamplesByLabel,
  getAllGesturePacks,
  getSamplesByLabel,
} from "@/lib/storage";

interface TrainingDashboardProps {
  onRetrain: (label: string) => void;
  refreshKey?: number;
}

/**
 * Lists custom gestures with retrain and delete actions.
 */
export function TrainingDashboard({
  onRetrain,
  refreshKey = 0,
}: TrainingDashboardProps): JSX.Element {
  const { t } = useTranslation();
  const [packs, setPacks] = useState<GesturePack[]>([]);

  const load = useCallback(async (): Promise<void> => {
    const allPacks = await getAllGesturePacks();
    if (allPacks.length > 0) {
      setPacks(allPacks);
      return;
    }
    // Build from samples grouped by label
    const { getAllSamples } = await import("@/lib/storage");
    const samples = await getAllSamples();
    const byLabel = new Map<string, GesturePack>();
    for (const sample of samples) {
      const existing = byLabel.get(sample.label);
      if (existing) {
        existing.samples.push(sample);
      } else {
        byLabel.set(sample.label, {
          version: 1,
          label: sample.label,
          samples: [sample],
        });
      }
    }
    setPacks(Array.from(byLabel.values()));
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const handleDelete = async (label: string): Promise<void> => {
    await deleteSamplesByLabel(label);
    await load();
  };

  return (
    <section aria-labelledby="dashboard-heading">
      <h2 id="dashboard-heading" className="mb-4 text-lg font-semibold">
        {t("training.dashboard")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {packs.map((pack) => (
          <Card key={pack.label}>
            <CardHeader>
              <CardTitle className="text-base">{pack.label}</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" onClick={() => onRetrain(pack.label)}>
                {t("training.retrain")}
              </Button>
              <Button size="sm" variant="destructive" onClick={() => void handleDelete(pack.label)}>
                {t("training.delete")}
              </Button>
              <span className="text-xs text-muted-foreground self-center">
                {pack.samples.length} samples
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export async function getPackSamples(label: string) {
  return getSamplesByLabel(label);
}
