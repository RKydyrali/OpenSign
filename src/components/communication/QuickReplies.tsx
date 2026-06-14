"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/provider";

const PHRASES = [
  "Hello",
  "Thank you",
  "Yes",
  "No",
  "Please help",
  "I understand",
  "Wait",
  "Good",
];

interface QuickRepliesProps {
  onSelect: (phrase: string) => void;
}

/**
 * Large one-hand-friendly quick reply buttons.
 */
export function QuickReplies({ onSelect }: QuickRepliesProps): JSX.Element {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="quick-replies-heading">
      <h2 id="quick-replies-heading" className="mb-3 text-lg font-semibold">
        {t("quickReplies.title")}
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PHRASES.map((phrase) => (
          <Button
            key={phrase}
            variant="secondary"
            className="min-h-11 text-base"
            onClick={() => onSelect(phrase)}
          >
            {phrase}
          </Button>
        ))}
      </div>
    </section>
  );
}
