const rays = Array.from({length: 12}, (_, i) => {
  const angle = i * Math.PI / 6;
  return [Math.cos(angle), Math.sin(angle)];
});

function ringEvidence(sample, x, y) {
  let total = 0, sides = 0;
  for (const [dx, dy] of rays) {
    const edge = sample(x + 8.8 * dx, y + 8.8 * dy);
    const outside = sample(x + 13 * dx, y + 13 * dy);
    const contrast = outside - edge;
    if (contrast >= 5) sides++;
    total += Math.max(-18, Math.min(45, contrast));
  }
  return {contrast: total / rays.length, sides};
}

export function calibrateGroups(template, sample) {
  if (template.length !== 50 || template.some(row => row.length !== 4)) {
    throw new TypeError('Template harus memiliki 50 × 4 posisi.');
  }
  const groups = [];
  const centers = [];
  for (let group = 0; group < 5; group++) {
    const rows = template.slice(group * 10, group * 10 + 10);
    let best;
    for (const scale of [.985, 1, 1.015]) for (const dy of [-4, -2, 0, 2, 4]) for (const dx of [-4, -2, 0, 2, 4]) {
      const [ox, oy] = rows[0][0];
      const points = rows.map(row => row.map(([x, y]) => [ox + (x - ox) * scale + dx, oy + (y - oy) * scale + dy]));
      const evidence = points.flat().map(([x, y]) => ringEvidence(sample, x, y));
      const supported = evidence.filter(e => e.contrast > 4 && e.sides >= 5).length;
      const score = evidence.reduce((sum, e) => sum + Math.max(-8, Math.min(22, e.contrast)), 0) +
        supported * 6 - Math.hypot(dx, dy) - Math.abs(scale - 1) * 35;
      if (!best || score > best.score) best = {points, evidence, score, supported, dx, dy, scale};
    }
    let refined = 0;
    const points = best.points.map((row, ri) => row.map(([x, y], bi) => {
      const initial = best.evidence[ri * 4 + bi];
      // Filled or damaged rings stay on the group fit.
      if (initial.sides < 5 || initial.contrast <= 4) return [x, y];
      let position = [x, y], score = initial.contrast;
      for (const dy of [-1.5, 0, 1.5]) for (const dx of [-1.5, 0, 1.5]) {
        const evidence = ringEvidence(sample, x + dx, y + dy);
        if (evidence.sides < 6 || evidence.contrast <= score + 1) continue;
        position = [x + dx, y + dy];
        score = evidence.contrast;
      }
      if (position[0] !== x || position[1] !== y) refined++;
      return position;
    }));
    centers.push(...points);
    groups.push({group: group + 1, rings: best.supported, confidence: best.supported / 40,
      translation: [best.dx, best.dy], scale: best.scale, refined});
  }
  const rings = groups.reduce((sum, group) => sum + group.rings, 0);
  return {centers, groups, rings, valid: rings >= 95 && groups.every(group => group.rings >= 12)};
}

export function hasVerifiedAnswers(answers, count) {
  return Number.isInteger(count) && count >= 1 && count <= 50 && Array.isArray(answers) &&
    answers.length === count && answers.every(a => a?.verified === true &&
      ['', '?', 'A', 'B', 'C', 'D'].includes(a.value) && (a.value !== '' || Boolean(a.reason)));
}
