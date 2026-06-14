import { describe, expect, it } from "vitest";
import { getFingerStates, countExtendedFingers } from "@/lib/utils/fingerGeometry";
import { normalizeLandmarks } from "@/lib/utils/normalizeLandmarks";
import type { HandLandmark } from "@/types/gesture";

function baseHand(): HandLandmark[] {
  const points: HandLandmark[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }));
  // Extended index finger
  points[8] = { x: 0, y: -0.5, z: 0 };
  points[6] = { x: 0, y: -0.2, z: 0 };
  points[5] = { x: 0, y: -0.1, z: 0 };
  return points;
}

describe("fingerGeometry", () => {
  it("detects extended index finger", () => {
    const states = getFingerStates(normalizeLandmarks(baseHand()));
    expect(states.index).toBe(true);
    expect(countExtendedFingers(states)).toBeGreaterThanOrEqual(1);
  });
});
