/**
 * Generates a bootstrap TF.js word classifier model with synthetic random weights.
 * Replace with real weights from scripts/train-word-model.py for production accuracy.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "models", "word-classifier");

async function main() {
  const tf = await import("@tensorflow/tfjs");
  await tf.setBackend("cpu");
  await tf.ready();

  const SEQUENCE_LENGTH = 30;
  const FEATURES_PER_FRAME = 63;
  const WORD_CLASS_COUNT = 20;
  const INPUT_SIZE = SEQUENCE_LENGTH * FEATURES_PER_FRAME;

  const model = tf.sequential();
  model.add(tf.layers.inputLayer({ inputShape: [INPUT_SIZE] }));
  model.add(tf.layers.reshape({ targetShape: [SEQUENCE_LENGTH, FEATURES_PER_FRAME] }));
  model.add(tf.layers.lstm({ units: 128, returnSequences: true }));
  model.add(tf.layers.dropout({ rate: 0.2 }));
  model.add(tf.layers.lstm({ units: 64 }));
  model.add(tf.layers.dense({ units: 32, activation: "relu" }));
  model.add(tf.layers.dense({ units: WORD_CLASS_COUNT, activation: "softmax" }));
  model.compile({
    optimizer: "adam",
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  fs.mkdirSync(outDir, { recursive: true });

  let artifacts = null;
  await model.save(
    tf.io.withSaveHandler(async (a) => {
      artifacts = a;
      return {
        modelArtifactsInfo: {
          dateSaved: new Date(),
          modelTopologyType: "JSON",
        },
      };
    }),
  );

  if (!artifacts) {
    throw new Error("Failed to export model artifacts");
  }

  const weightsManifest = [
    {
      paths: ["group1-shard1of1.bin"],
      weights: artifacts.weightSpecs ?? [],
    },
  ];

  const modelJson = {
    modelTopology: artifacts.modelTopology,
    weightsManifest,
    format: artifacts.format,
    generatedBy: artifacts.generatedBy,
    convertedBy: artifacts.convertedBy,
  };

  fs.writeFileSync(path.join(outDir, "model.json"), JSON.stringify(modelJson, null, 2));

  const weightData = artifacts.weightData;
  if (!weightData) {
    throw new Error("Missing weight data");
  }

  const buffer = Array.isArray(weightData)
    ? Buffer.concat(weightData.map((b) => Buffer.from(b)))
    : Buffer.from(weightData);

  fs.writeFileSync(path.join(outDir, "group1-shard1of1.bin"), buffer);
  model.dispose();
  console.log(`Word classifier saved to ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
