import { test } from "node:test";
import assert from "node:assert/strict";
import { gainForPercent, gainForPosition, percentForGain, positionForGain } from "./taper.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);

test("matches the app's VolumeTaper at the landmarks", () => {
  close(gainForPosition(0), 0);
  close(gainForPosition(0.375), 0.25); // half way to unity is about -12 dB
  close(gainForPosition(0.75), 1);
  close(gainForPosition(0.875), 2);
  close(gainForPosition(1), 4);
});

test("snaps to 100 % near unity", () => {
  close(gainForPosition(0.75 + 0.01), 1);
  close(gainForPosition(0.75 - 0.01), 1);
});

test("position and gain round-trip", () => {
  for (const g of [0, 0.01, 0.25, 0.5476, 1, 1.8, 4]) close(gainForPosition(positionForGain(g)), g);
});

test("percent shown like the app: loudness below 100, gain above", () => {
  assert.equal(percentForGain(0.5476), 74);
  assert.equal(percentForGain(1), 100);
  assert.equal(percentForGain(1.8), 180);
  for (const p of [0, 40, 74, 100, 180, 400]) assert.equal(percentForGain(gainForPercent(p)), p);
});
