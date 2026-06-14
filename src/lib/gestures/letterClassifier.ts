import type { LetterLabel } from "@/types/gesture";
import type { FingerStates } from "@/lib/utils/fingerGeometry";
import { countExtendedFingers } from "@/lib/utils/fingerGeometry";

export interface LetterClassification {
  label: LetterLabel | null;
  confidence: number;
}

/**
 * Rule-based ASL fingerspelling classifier from finger geometry.
 */
export function classifyLetter(states: FingerStates): LetterClassification {
  const extended = countExtendedFingers(states);
  const { index, middle, ring, pinky, thumbExtended, thumbAcross } = states;

  const rules: Array<{ label: LetterLabel; match: boolean; weight: number }> = [
    { label: "A", match: !index && !middle && !ring && !pinky && thumbExtended && !thumbAcross, weight: 0.9 },
    { label: "B", match: index && middle && ring && pinky && !thumbExtended, weight: 0.85 },
    { label: "C", match: extended >= 2 && extended <= 3 && !thumbExtended, weight: 0.6 },
    { label: "D", match: index && !middle && !ring && !pinky, weight: 0.8 },
    { label: "E", match: !index && !middle && !ring && !pinky && !thumbExtended, weight: 0.75 },
    { label: "F", match: index && middle && !ring && !pinky && thumbExtended, weight: 0.7 },
    { label: "G", match: index && !middle && !ring && !pinky && thumbExtended, weight: 0.65 },
    { label: "H", match: index && middle && !ring && !pinky && thumbExtended, weight: 0.65 },
    { label: "I", match: !index && !middle && !ring && pinky, weight: 0.8 },
    { label: "K", match: index && middle && !ring && !pinky && thumbExtended, weight: 0.6 },
    { label: "L", match: index && !middle && !ring && !pinky && thumbExtended, weight: 0.7 },
    { label: "O", match: extended === 0 && thumbAcross, weight: 0.7 },
    { label: "R", match: index && middle && !ring && !pinky, weight: 0.55 },
    { label: "S", match: !index && !middle && !ring && !pinky && thumbExtended && thumbAcross, weight: 0.65 },
    { label: "T", match: !index && !middle && !ring && !pinky && thumbAcross, weight: 0.6 },
    { label: "U", match: index && middle && !ring && !pinky && !thumbExtended, weight: 0.75 },
    { label: "V", match: index && middle && !ring && !pinky && !thumbExtended, weight: 0.7 },
    { label: "W", match: index && middle && ring && !pinky, weight: 0.75 },
    { label: "Y", match: !index && !middle && !ring && pinky && thumbExtended, weight: 0.7 },
  ];

  const matches = rules.filter((rule) => rule.match);
  if (matches.length === 0) {
    return { label: null, confidence: 0 };
  }

  const best = matches.reduce((prev, curr) => (curr.weight > prev.weight ? curr : prev));
  const ambiguityPenalty = Math.max(0, (matches.length - 1) * 0.1);
  const confidence = Math.max(0, Math.min(1, best.weight - ambiguityPenalty));

  return { label: best.label, confidence };
}
