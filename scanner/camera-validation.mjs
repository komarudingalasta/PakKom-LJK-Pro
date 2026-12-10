export function assessFrame(gray, width, height, corners) {
  const left = Math.max(1, Math.ceil(Math.min(...corners.map(p => p[0]))));
  const right = Math.min(width - 1, Math.floor(Math.max(...corners.map(p => p[0]))));
  const top = Math.max(1, Math.ceil(Math.min(...corners.map(p => p[1]))));
  const bottom = Math.min(height - 1, Math.floor(Math.max(...corners.map(p => p[1]))));
  let light = 0, sharpness = 0, count = 0;
  for (let y = top; y < bottom; y += 2) for (let x = left; x < right; x += 2) {
    const index = y * width + x, center = gray[index];
    light += center;
    sharpness += Math.abs(center * 4 - gray[index - 1] - gray[index + 1] -
      gray[index - width] - gray[index + width]);
    count++;
  }
  return {light: count ? light / count : 0, sharpness: count ? sharpness / count : 0};
}

export function captureCountdown(state, {now, eligible, points, difference, tolerance}) {
  if (!eligible || difference > 5) return {since: null, points: null, ready: false};
  const stable = state.points?.length === 4 && points.every(([x, y], i) =>
    Math.hypot(x - state.points[i][0], y - state.points[i][1]) <= tolerance);
  const since = stable && state.since !== null ? state.since : now;
  return {since, points, ready: now - since >= 3000};
}
