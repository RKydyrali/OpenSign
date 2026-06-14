import type { WordLabel } from "@/types/gesture";
import { FEATURES_PER_FRAME, SEQUENCE_LENGTH } from "@/types/gesture";
import wordsMeta from "@/lib/gestures/words.json";

export const WORD_LABELS = wordsMeta.words as WordLabel[];

export const WORD_CLASS_COUNT = WORD_LABELS.length;
export const INPUT_SIZE = FEATURES_PER_FRAME * SEQUENCE_LENGTH;

/**
 * Builds the TF.js LSTM model architecture for word classification.
 */
export function buildWordClassifierModel(): import("@tensorflow/tfjs").LayersModel {
  // Dynamic import handled by caller; this returns architecture spec via tf
  throw new Error("Use createWordClassifierModel with tf instance");
}

export async function createWordClassifierModel(
  tf: typeof import("@tensorflow/tfjs"),
): Promise<import("@tensorflow/tfjs").LayersModel> {
  const model = tf.sequential();
  model.add(
    tf.layers.inputLayer({ inputShape: [INPUT_SIZE] }),
  );
  model.add(tf.layers.reshape({ targetShape: [SEQUENCE_LENGTH, FEATURES_PER_FRAME] }));
  model.add(tf.layers.lstm({ units: 128, returnSequences: true }));
  model.add(tf.layers.dropout({ rate: 0.2 }));
  model.add(tf.layers.lstm({ units: 64 }));
  model.add(tf.layers.dense({ units: 32, activation: "relu" }));
  model.add(tf.layers.dense({ units: WORD_CLASS_COUNT, activation: "softmax" }));
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });
  return model;
}
