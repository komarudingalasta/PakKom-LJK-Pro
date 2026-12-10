import test from 'node:test';
import assert from 'node:assert/strict';
import {calibrateGroups, hasVerifiedAnswers} from '../scanner/adaptive.mjs';
import {readOMR} from '../scanner/omr.mjs';
import {assessFrame, captureCountdown} from '../scanner/camera-validation.mjs';

const template = Array.from({length: 50}, (_, i) => Array.from({length: 4}, (_, c) =>
  [64 + Math.floor(i / 10) * 192 + 26 * c, 23 + i % 10 * 29 + (i % 10 >= 5 ? 8 : 0)]));

function fixture(seed, marked = false) {
  const width = 1001, height = 351;
  const pixels = new Uint8Array(width * height);
  const shifts = Array.from({length: 5}, (_, g) =>
    [((seed + g * 3) % 5 - 2) * 2, ((seed * 7 + g * 2) % 5 - 2) * 2]);
  const centers = template.map((row, i) => row.map(([x, y]) =>
    [x + shifts[Math.floor(i / 10)][0], y + shifts[Math.floor(i / 10)][1]]));
  pixels.fill(245 - seed % 33);
  for (let i = 0; i < centers.length; i++) for (let c = 0; c < 4; c++) {
    const [x, y] = centers[i][c];
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const r = Math.hypot(dx, dy), index = (y + dy) * width + x + dx;
      if (r >= 7.8 && r <= 9.8) pixels[index] = 28 + seed % 27;
      if (marked && r <= 7 && ((i === 0 && c === 1) || (i === 1 && (c === 0 || c === 3)))) pixels[index] = 35;
      if (r <= 5 && dx === 0) pixels[index] = 52;
    }
  }
  return {centers, sample(x, y) {
    return pixels[Math.round(y) * width + Math.round(x)] ?? 255;
  }};
}

test('200 synthetic group fits across shifts and contrast, with fixed 50-question geometry', () => {
  const errors = [];
  for (let i = 0; i < 200; i++) {
    const frame = fixture(i);
    const result = calibrateGroups(template, frame.sample);
    if (!result.valid || result.centers.some((row, q) => row.some(([x, y], c) =>
      Math.hypot(x - frame.centers[q][c][0], y - frame.centers[q][c][1]) > 2))) errors.push(i);
  }
  assert.deepEqual(errors, []);
});

test('OMR distinguishes synthetic filled, double and blank; review remains mandatory for double and blank', () => {
  const frame = fixture(12, true);
  const calibration = calibrateGroups(template, frame.sample);
  assert.ok(calibration.valid);
  for (const active of [1, 10, 20, 30, 40, 50]) {
    const answers = readOMR(frame.sample, calibration.centers, active, 25);
    assert.equal(answers.length, active);
    assert.equal(answers[0].value, 'B');
    assert.equal(answers[0].status, 'single');
    if (active > 1) {
      assert.equal(answers[1].status, 'multiple');
      assert.equal(answers[2].status, 'blank');
      assert.equal(hasVerifiedAnswers(answers, active), false);
    }
  }
  assert.equal(calibrateGroups(template, () => 235).valid, false);
  assert.equal(hasVerifiedAnswers([{value: '', reason: 'Ditinjau', verified: true}], 1), true);
  assert.equal(hasVerifiedAnswers([{value: 'C', reason: '', verified: false}], 1), false);
  assert.equal(hasVerifiedAnswers([{value: 'E', reason: '', verified: true}], 1), false);
});

test('auto capture requires 3 seconds of continuous validated geometry and restarts on movement or focus loss', () => {
  const points = [[10, 10], [90, 10], [90, 40], [10, 40]];
  let state = {since: null, points: null};
  const tick = (now, eligible, difference = 0, moved = points) =>
    state = captureCountdown(state, {now, eligible, points: moved, difference, tolerance: 3});
  assert.equal(tick(0, false).since, null);
  assert.equal(tick(100, true).since, 100);
  assert.equal(tick(3099, true).ready, false);
  assert.equal(tick(3100, true).ready, true);
  assert.equal(tick(3200, true, 0, points.map(([x, y]) => [x + 8, y])).ready, false);
  assert.equal(tick(3300, true, 6).since, null);
  assert.equal(tick(3400, false).since, null);
  assert.equal(tick(3500, true).since, 3500);
  assert.deepEqual(assessFrame(new Float32Array(10000).fill(20), 100, 100, points), {light: 20, sharpness: 0});
});
