import type { GestureSample } from "@/types/gesture";
import { FEATURES_PER_FRAME, SEQUENCE_LENGTH } from "@/types/gesture";
import { createWordClassifierModel } from "@/lib/tensorflow/modelDefinition";

export interface TrainingProgress {
  epoch: number;
  totalEpochs: number;
  loss: number;
  accuracy: number;
}

export type TrainingCallback = (progress: TrainingProgress) => void;

/**
 * Fine-tunes the word classifier on custom samples (transfer learning on dense head).
 */
export async function fineTuneCustomGesture(
  samples: GestureSample[],
  classIndex: number,
  onProgress?: TrainingCallback,
): Promise<ArrayBuffer> {
  const tf = await import("@tensorflow/tfjs");
  await tf.setBackend("webgl");
  await tf.ready();

  const model = await createWordClassifierModel(tf);

  // Freeze LSTM layers, train dense head only
  for (let i = 0; i < model.layers.length - 2; i++) {
    const layer = model.layers[i];
    if (layer) {
      layer.trainable = false;
    }
  }

  const xs: number[][] = [];
  const ys: number[][] = [];

  for (const sample of samples) {
    const frames = sample.frames.slice(0, SEQUENCE_LENGTH);
    while (frames.length < SEQUENCE_LENGTH) {
      frames.push(new Array(FEATURES_PER_FRAME).fill(0));
    }
    xs.push(frames.flat());
    const label = new Array(model.outputs[0]?.shape[1] ?? 20).fill(0);
    label[classIndex] = 1;
    ys.push(label);
  }

  const xTensor = tf.tensor2d(xs);
  const yTensor = tf.tensor2d(ys);

  const epochs = 10;
  await model.fit(xTensor, yTensor, {
    epochs,
    batchSize: Math.min(8, xs.length),
    shuffle: true,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        onProgress?.({
          epoch: epoch + 1,
          totalEpochs: epochs,
          loss: logs?.loss ?? 0,
          accuracy: logs?.acc ?? 0,
        });
      },
    },
  });

  let exported: import("@tensorflow/tfjs").io.ModelArtifacts | undefined;
  await model.save(
    tf.io.withSaveHandler(async (artifacts) => {
      exported = artifacts;
      return {
        modelArtifactsInfo: {
          dateSaved: new Date(),
          modelTopologyType: "JSON",
        },
      };
    }),
  );

  xTensor.dispose();
  yTensor.dispose();

  const weightData = exported?.weightData;
  if (!weightData) {
    model.dispose();
    throw new Error("Failed to export model weights");
  }

  model.dispose();
  if (Array.isArray(weightData)) {
    const total = weightData.reduce((sum, buf) => sum + buf.byteLength, 0);
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const buf of weightData) {
      merged.set(new Uint8Array(buf), offset);
      offset += buf.byteLength;
    }
    return merged.buffer;
  }
  return weightData as ArrayBuffer;
}

/**
 * k-NN fallback for very small sample counts.
 */
export function knnPredict(
  samples: GestureSample[],
  frame: number[],
  k = 3,
): { label: string; confidence: number } {
  const distances = samples.map((sample) => {
    const avgFrame = averageFrame(sample.frames);
    return { label: sample.label, dist: euclideanDistance(avgFrame, frame) };
  });
  distances.sort((a, b) => a.dist - b.dist);
  const nearest = distances.slice(0, k);
  if (nearest.length === 0) {
    return { label: "", confidence: 0 };
  }
  const best = nearest[0];
  if (!best) {
    return { label: "", confidence: 0 };
  }
  const confidence = 1 / (1 + best.dist);
  return { label: best.label, confidence };
}

function averageFrame(frames: number[][]): number[] {
  if (frames.length === 0) {
    return [];
  }
  const len = frames[0]?.length ?? 0;
  const avg = new Array(len).fill(0);
  for (const frame of frames) {
    for (let i = 0; i < len; i++) {
      avg[i] = (avg[i] ?? 0) + (frame[i] ?? 0);
    }
  }
  return avg.map((v) => v / frames.length);
}

function euclideanDistance(a: number[], b: number[]): number {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}
