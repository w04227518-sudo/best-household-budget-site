// Hand-drawn SVG charts. No chart library: both charts are plain SVG built
// from the numbers passed in, so the site stays dependency-free.

function polar(cx, cy, r, deg) {
  const rad = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rInner, rOuter, a0, a1) {
  const [x0, y0] = polar(cx, cy, rOuter, a0);
  const [x1, y1] = polar(cx, cy, rOuter, a1);
  const [x2, y2] = polar(cx, cy, rInner, a1);
  const [x3, y3] = polar(cx, cy, rInner, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
}

// Donut of spending by category. slices: [{name, color, value}].
// Returns an SVG string with the total in the middle.
export function donutSVG(slices, total, money) {
  const W = 200, H = 200, cx = 100, cy = 100, rO = 88, rI = 56;
  let parts = '';
  let angle = 0;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const span = (s.value / total) * 360;
    // Leave a hairline gap between slices.
    const a0 = angle + 0.6, a1 = angle + span - 0.6;
    if (span > 1.2) parts += `<path d="${arcPath(cx, cy, rI, rO, a0, a1)}" fill="${s.color}"><title>${s.name} ${money(s.value)}</title></path>`;
    angle += span;
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Spending by category donut chart" width="200" height="200">${parts}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="19" font-weight="700" fill="#1d2b23">${money(total)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#5c6b60">spent</text></svg>`;
}

// Grouped bars: income (green) vs spending (coral) for each month in rows.
// rows: [{label, income, spent}]. Returns an SVG string.
export function historyBarsSVG(rows, money) {
  const W = 640, H = 240, padL = 44, padB = 30, padT = 22, padR = 8;
  const maxV = 7000;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const y = (v) => padT + plotH - (v / maxV) * plotH;
  let g = '';
  // Gridlines and y labels.
  for (const v of [0, 2000, 4000, 6000]) {
    g += `<line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="#e3dcc9" stroke-width="1"/><text x="${padL - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5c6b60">$${v / 1000}k</text>`;
  }
  const slot = plotW / rows.length;
  const bw = 26;
  rows.forEach((r, i) => {
    const cx = padL + slot * i + slot / 2;
    const ih = y(0) - y(r.income);
    const sh = y(0) - y(r.spent);
    g += `<rect x="${(cx - bw - 3).toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${bw}" height="${ih.toFixed(1)}" fill="#20503c" rx="2"><title>${r.label} income ${money(r.income)}</title></rect>`;
    g += `<rect x="${(cx + 3).toFixed(1)}" y="${y(r.spent).toFixed(1)}" width="${bw}" height="${sh.toFixed(1)}" fill="#d95f43" rx="2"><title>${r.label} spent ${money(r.spent)}</title></rect>`;
    g += `<text x="${cx.toFixed(1)}" y="${(y(r.income) - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1d2b23">${money(r.income)}</text>`;
    g += `<text x="${cx.toFixed(1)}" y="${(H - padB + 18).toFixed(1)}" text-anchor="middle" font-size="12" fill="#1d2b23">${r.label}</text>`;
  });
  g += `<rect x="${W - 150}" y="6" width="12" height="12" fill="#20503c"/><text x="${W - 134}" y="16" font-size="12" fill="#1d2b23">Income</text><rect x="${W - 82}" y="6" width="12" height="12" fill="#d95f43"/><text x="${W - 66}" y="16" font-size="12" fill="#1d2b23">Spending</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending bar chart, June to November" width="100%" style="max-width:640px;display:block">${g}</svg>`;
}
