import { describe, expect, it } from "vitest";
import { classifyLetter } from "@/lib/gestures/letterClassifier";
import type { FingerStates } from "@/lib/utils/fingerGeometry";

describe("letterClassifier", () => {
  it("classifies letter A pose", () => {
    const states: FingerStates = {
      index: false,
      middle: false,
      ring: false,
      pinky: false,
      thumbExtended: true,
      thumbAcross: false,
    };
    const result = classifyLetter(states);
    expect(result.label).toBe("A");
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it("classifies letter B pose", () => {
    const states: FingerStates = {
      index: true,
      middle: true,
      ring: true,
      pinky: true,
      thumbExtended: false,
      thumbAcross: false,
    };
    const result = classifyLetter(states);
    expect(result.label).toBe("B");
  });

  it("returns null for ambiguous pose", () => {
    const states: FingerStates = {
      index: true,
      middle: true,
      ring: true,
      pinky: true,
      thumbExtended: true,
      thumbAcross: true,
    };
    const result = classifyLetter(states);
    expect(result.label === null || result.confidence < 0.9).toBe(true);
  });
});
