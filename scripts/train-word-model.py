#!/usr/bin/env python3
"""Train OpenSign word LSTM classifier and export TF.js model.

Usage:
  pip install tensorflow pandas numpy
  python scripts/train-word-model.py --data data/sequences.json --out public/models/word-classifier

Expected JSON format:
  [{"label": "hello", "frames": [[63 floats], ...]}, ...]
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np

try:
    import tensorflow as tf
except ImportError as exc:
    raise SystemExit("Install tensorflow: pip install tensorflow") from exc

SEQUENCE_LENGTH = 30
FEATURES_PER_FRAME = 63
WORD_LABELS = [
    "hello", "thanks", "yes", "no", "please", "sorry", "help", "water",
    "food", "bathroom", "good", "bad", "more", "stop", "wait", "name",
    "understand", "learn", "friend", "love",
]


def load_dataset(path: Path):
    raw = json.loads(path.read_text(encoding="utf-8"))
    xs, ys = [], []
    label_to_idx = {label: i for i, label in enumerate(WORD_LABELS)}
    for item in raw:
        label = item["label"]
        if label not in label_to_idx:
            continue
        frames = item["frames"][:SEQUENCE_LENGTH]
        while len(frames) < SEQUENCE_LENGTH:
            frames.append([0.0] * FEATURES_PER_FRAME)
        xs.append(np.array(frames, dtype=np.float32).reshape(-1))
        y = np.zeros(len(WORD_LABELS), dtype=np.float32)
        y[label_to_idx[label]] = 1.0
        ys.append(y)
    return np.array(xs), np.array(ys)


def build_model():
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(SEQUENCE_LENGTH * FEATURES_PER_FRAME,)),
        tf.keras.layers.Reshape((SEQUENCE_LENGTH, FEATURES_PER_FRAME)),
        tf.keras.layers.LSTM(128, return_sequences=True),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.LSTM(64),
        tf.keras.layers.Dense(32, activation="relu"),
        tf.keras.layers.Dense(len(WORD_LABELS), activation="softmax"),
    ])
    model.compile(optimizer="adam", loss="categorical_crossentropy", metrics=["accuracy"])
    return model


def main():
    parser = argparse.ArgumentParser(description="Train OpenSign word classifier")
    parser.add_argument("--data", type=Path, required=True, help="JSON landmark sequences")
    parser.add_argument("--out", type=Path, default=Path("public/models/word-classifier"))
    parser.add_argument("--epochs", type=int, default=25)
    args = parser.parse_args()

    x, y = load_dataset(args.data)
    if len(x) == 0:
        raise SystemExit("No training samples found")

    model = build_model()
    model.fit(x, y, epochs=args.epochs, batch_size=min(16, len(x)), validation_split=0.2)
    args.out.mkdir(parents=True, exist_ok=True)
    model.export(args.out)
    print(f"Exported TF.js model to {args.out}")


if __name__ == "__main__":
    main()
