import type { NormalizedLandmarks } from "@/types/gesture";

export interface FingerStates {
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
  thumbExtended: boolean;
  thumbAcross: boolean;
}

const FINGER_TIPS = [8, 12, 16, 20] as const;
const FINGER_PIPS = [6, 10, 14, 18] as const;
const THUMB_TIP = 4;
const THUMB_IP = 3;
const THUMB_MCP = 2;
const INDEX_MCP = 5;

/**
 * Determines extended/bent finger states from normalized landmarks.
 */
export function getFingerStates(landmarks: NormalizedLandmarks): FingerStates {
  const wrist = landmarks[0];
  const indexMcp = landmarks[INDEX_MCP];
  const thumbTip = landmarks[THUMB_TIP];
  const thumbIp = landmarks[THUMB_IP];
  const thumbMcp = landmarks[THUMB_MCP];

  const isExtended = (tipIndex: number, pipIndex: number): boolean => {
    const tip = landmarks[tipIndex];
    const pip = landmarks[pipIndex];
    if (!tip || !pip || !wrist) {
      return false;
    }
    const tipDist = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const pipDist = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
    return tipDist > pipDist * 1.05;
  };

  const thumbExtended =
    thumbTip !== undefined &&
    thumbIp !== undefined &&
    thumbMcp !== undefined &&
    Math.hypot(thumbTip.x - thumbMcp.x, thumbTip.y - thumbMcp.y) >
      Math.hypot(thumbIp.x - thumbMcp.x, thumbIp.y - thumbMcp.y) * 1.05;

  const thumbAcross =
    thumbTip !== undefined &&
    indexMcp !== undefined &&
    Math.abs(thumbTip.x - indexMcp.x) < 0.15;

  return {
    index: isExtended(FINGER_TIPS[0], FINGER_PIPS[0]),
    middle: isExtended(FINGER_TIPS[1], FINGER_PIPS[1]),
    ring: isExtended(FINGER_TIPS[2], FINGER_PIPS[2]),
    pinky: isExtended(FINGER_TIPS[3], FINGER_PIPS[3]),
    thumbExtended,
    thumbAcross,
  };
}

/**
 * Counts how many fingers are extended.
 */
export function countExtendedFingers(states: FingerStates): number {
  return [states.index, states.middle, states.ring, states.pinky].filter(Boolean).length;
}
