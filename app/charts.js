// HomeLedger charts: small SVG helpers drawn by our own code. No chart library.
// One job: turn numbers into pictures.

const pointOnCircle = (cx, cy, r, deg) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

function arcPath(cx, cy, r, startDeg, endDeg) {
  const [sx, sy] = pointOnCircle(cx, cy, r, startDeg);
  const [ex, ey] = pointOnCircle(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// Donut of spending by category. slices: [{label, value, color}].
// Returns an SVG string, 220x220, with the total in the middle.
export function donutChart(slices, totalLabel) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = 110, cy = 110, r = 82, w = 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 220 220" role="img" aria-label="No spending yet"><circle cx="110" cy="110" r="82" fill="none" stroke="#e8e2d4" stroke-width="30"/><text x="110" y="106" text-anchor="middle" font-size="15" fill="#5c665f">No spending</text><text x="110" y="126" text-anchor="middle" font-size="13" fill="#8a8f98">yet this month</text></svg>`;
  }
  let angle = 0;
  const parts = slices.map((s) => {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * 360;
    angle = a1;
    const gap = frac >= 0.999 ? 0 : 1.5;
    const d = arcPath(cx, cy, r, a0 + gap / 2, a1 - gap / 2);
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${w}" stroke-linecap="butt"/>`;
  });
  return `<svg viewBox="0 0 220 220" role="img" aria-label="Spending by category">
    ${parts.join('')}
    <text x="110" y="104" text-anchor="middle" font-size="13" fill="#5c665f">Spent in total</text>
    <text x="110" y="128" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2a24">${totalLabel}</text>
  </svg>`;
}

// A horizontal budget bar. pct is spent/target (can exceed 1).
// Returns a div string: track + fill + state class.
export function budgetBar(pct) {
  const clamped = Math.min(pct, 1);
  const cls = pct > 1 ? 'over' : pct >= 0.85 ? 'near' : 'ok';
  return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(pct * 100)}" aria-valuemin="0" aria-valuemax="100">
    <div class="bar-fill ${cls}" style="width:${(clamped * 100).toFixed(1)}%"></div>
  </div>`;
}
