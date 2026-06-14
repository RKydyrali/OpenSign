import type { WordLabel } from "@/types/gesture";
import { FEATURES_PER_FRAME, SEQUENCE_LENGTH } from "@/types/gesture";
import { WORD_LABELS } from "@/lib/tensorflow/modelDefinition";

export interface WordPrediction {
  label: WordLabel | null;
  confidence: number;
}

/**
 * Maintains a ring buffer of landmark frames and runs LSTM inference.
 */
export class InferenceEngine {
  private buffer: number[][] = [];
  private lastInference = 0;
  private readonly intervalMs: number;

  constructor(
    private model: import("@tensorflow/tfjs").LayersModel,
    intervalMs = 100,
  ) {
    this.intervalMs = intervalMs;
  }

  /**
   * Adds a frame vector to the sequence buffer.
   */
  pushFrame(frame: number[]): void {
    this.buffer.push(frame);
    if (this.buffer.length > SEQUENCE_LENGTH) {
      this.buffer.shift();
    }
  }

  /**
   * Returns true when enough motion/frames exist for word classification.
   */
  isReady(): boolean {
    return this.buffer.length >= SEQUENCE_LENGTH;
  }

  /**
   * Runs inference if interval elapsed and buffer is full.
   */
  async predict(now = Date.now()): Promise<WordPrediction | null> {
    if (!this.isReady() || now - this.lastInference < this.intervalMs) {
      return null;
    }
    this.lastInference = now;

    const tf = await import("@tensorflow/tfjs");
    const flat = this.buffer.flat();
    const input = tf.tensor2d([flat]);
    const output = this.model.predict(input) as import("@tensorflow/tfjs").Tensor;
    const data = (await output.data()) as Float32Array;
    input.dispose();
    output.dispose();

    let maxIdx = 0;
    let maxVal = 0;
    for (let i = 0; i < data.length; i++) {
      const val = data[i] ?? 0;
      if (val > maxVal) {
        maxVal = val;
        maxIdx = i;
      }
    }

    const label = WORD_LABELS[maxIdx] ?? null;
    return { label, confidence: maxVal };
  }

  /**
   * Clears the frame buffer.
   */
  reset(): void {
    this.buffer = [];
  }

  /**
   * Computes average motion in recent frames.
   */
  getMotionLevel(): number {
    if (this.buffer.length < 2) {
      return 0;
    }
    let total = 0;
    for (let i = 1; i < this.buffer.length; i++) {
      const prev = this.buffer[i - 1];
      const curr = this.buffer[i];
      if (!prev || !curr) {
        continue;
      }
      for (let j = 0; j < FEATURES_PER_FRAME; j++) {
        total += Math.abs((curr[j] ?? 0) - (prev[j] ?? 0));
      }
    }
    return total / (this.buffer.length * FEATURES_PER_FRAME);
  }
}
