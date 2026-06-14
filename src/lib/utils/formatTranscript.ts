import type { ConversationEntry } from "@/types/gesture";

/**
 * Joins prediction labels into a readable transcript string.
 */
export function formatTranscript(labels: string[]): string {
  return labels
    .map((label) => label.trim())
    .filter(Boolean)
    .join(" ");
}

/**
 * Formats conversation entries as plain text for export.
 */
export function exportConversationTxt(entries: ConversationEntry[]): string {
  return entries
    .map((entry) => {
      const date = new Date(entry.timestamp).toISOString();
      return `[${date}] ${entry.text}`;
    })
    .join("\n");
}
