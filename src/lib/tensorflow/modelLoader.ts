import { WORD_LABELS } from "@/lib/tensorflow/modelDefinition";

export interface ModelLoadProgress {
  loaded: number;
  total: number;
}

export type ProgressCallback = (progress: ModelLoadProgress) => void;

const MODEL_URL = "/models/word-classifier/model.json";

/**
 * Initializes TF.js with WebGL backend preference.
 */
export async function initTensorFlow(): Promise<typeof import("@tensorflow/tfjs")> {
  const tf = await import("@tensorflow/tfjs");
  await tf.setBackend("webgl");
  await tf.ready();
  return tf;
}

/**
 * Loads the pre-trained word classifier from public assets.
 */
export async function loadWordModel(
  onProgress?: ProgressCallback,
): Promise<import("@tensorflow/tfjs").LayersModel> {
  const tf = await initTensorFlow();
  onProgress?.({ loaded: 0, total: 1 });

  try {
    const model = await tf.loadLayersModel(MODEL_URL);
    onProgress?.({ loaded: 1, total: 1 });
    return model;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load word model";
    throw new Error(`Word model unavailable: ${message}. Run npm run generate:model`);
  }
}

export { WORD_LABELS };
