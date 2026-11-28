// Hand-drawn SVG charts: a spending donut and an income-vs-spending bar chart.
// No chart library, no network — plain SVG strings built from numbers.

function svgEl(tag, attrs, inner = '') {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ');
  return `<${tag} ${a}>${inner}</${tag}>`;
}

// Donut: one ring segment per category with spending above zero.
// segments: [{ name, color, amount }]. Returns an SVG string.
export function donutChart(segments, total, size = 230) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 30;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  let rings = '';
  for (const s of segments) {
    if (s.amount <= 0 || total <= 0) continue;
    const frac = s.amount / total;
    const len = frac * circ;
    rings += svgEl('circle', {
      cx, cy, r,
      fill: 'none',
      stroke: s.color,
      'stroke-width': 30,
      'stroke-dasharray': `${Math.max(len - 2, 0.5)} ${circ - Math.max(len - 2, 0.5)}`,
      'stroke-dashoffset': -offset,
      transform: `rotate(-90 ${cx} ${cy})`,
    });
    offset += len;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#fffdf6"/>`;
  const label = `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money(total)}</text>`
    + `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">spent</text>`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">${hole}${rings}${label}</svg>`;
}

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Paired bar chart: income vs spending for each month.
// months: [{ label, income, spent }]. Returns an SVG string.
export function historyBars(months, width = 640, height = 260) {
  const padL = 44, padB = 28, padT = 26;
  const plotW = width - padL - 8;
  const plotH = height - padT - padB;
  const maxV = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;
  const groupW = plotW / months.length;
  const barW = Math.min(30, groupW * 0.28);
  let out = '';
  // Gridlines at 0, 2k, 4k, 6k.
  for (let v = 0; v <= 6000; v += 2000) {
    const y = padT + plotH - (v / maxV) * plotH;
    out += `<line x1="${padL}" y1="${y}" x2="${width - 8}" y2="${y}" class="gridline"/>`;
    out += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" class="axis-label">$${Math.round(v / 1000)}k</text>`;
  }
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = (m.income / maxV) * plotH;
    const sh = (m.spent / maxV) * plotH;
    out += `<rect x="${gx - barW - 3}" y="${padT + plotH - ih}" width="${barW}" height="${ih}" fill="#20503c" rx="3"/>`;
    out += `<rect x="${gx + 3}" y="${padT + plotH - sh}" width="${barW}" height="${sh}" fill="#d95f43" rx="3"/>`;
    out += `<text x="${gx - barW / 2 - 3}" y="${padT + plotH - ih - 6}" text-anchor="middle" class="bar-label">${money(m.income)}</text>`;
    out += `<text x="${gx + barW / 2 + 3}" y="${padT + plotH - sh - 6}" text-anchor="middle" class="bar-label">${money(m.spent)}</text>`;
    out += `<text x="${gx}" y="${height - 8}" text-anchor="middle" class="axis-label">${m.label}</text>`;
  });
  out += `<g class="legend"><rect x="${width - 150}" y="6" width="12" height="12" fill="#20503c"/><text x="${width - 134}" y="16">Income</text>`
    + `<rect x="${width - 78}" y="6" width="12" height="12" fill="#d95f43"/><text x="${width - 62}" y="16">Spending</text></g>`;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income versus spending by month">${out}</svg>`;
}
