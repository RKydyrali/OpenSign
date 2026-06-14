import { describe, expect, it } from "vitest";
import { normalizeLandmarks, landmarksToVector } from "@/lib/utils/normalizeLandmarks";
import type { HandLandmark } from "@/types/gesture";

function makeLandmarks(): HandLandmark[] {
  return Array.from({ length: 21 }, (_, i) => ({
    x: i * 0.01,
    y: i * 0.02,
    z: i * 0.001,
  }));
}

describe("normalizeLandmarks", () => {
  it("centers on wrist and scales", () => {
    const landmarks = makeLandmarks();
    const normalized = normalizeLandmarks(landmarks);
    expect(normalized[0]?.x).toBe(0);
    expect(normalized[0]?.y).toBe(0);
    expect(normalized[0]?.z).toBe(0);
    expect(normalized.length).toBe(21);
  });

  it("flattens to 63 features", () => {
    const vector = landmarksToVector(normalizeLandmarks(makeLandmarks()));
    expect(vector.length).toBe(63);
  });
});
