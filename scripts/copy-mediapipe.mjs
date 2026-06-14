import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const src = path.join(root, "node_modules", "@mediapipe", "hands");
const dest = path.join(root, "public", "models", "mediapipe");

const FILES = [
  "hands.binarypb",
  "hand_landmark_full.tflite",
  "hand_landmark_lite.tflite",
  "hands_solution_packed_assets.data",
  "hands_solution_packed_assets_loader.js",
  "hands_solution_simd_wasm_bin.js",
  "hands_solution_simd_wasm_bin.wasm",
  "hands.js",
];

fs.mkdirSync(dest, { recursive: true });

for (const file of FILES) {
  const from = path.join(src, file);
  const to = path.join(dest, file);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to);
    console.log(`Copied ${file}`);
  } else {
    console.warn(`Missing MediaPipe asset: ${file}`);
  }
}

console.log("MediaPipe assets copied to public/models/mediapipe/");
