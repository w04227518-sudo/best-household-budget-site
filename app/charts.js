// HomeLedger — hand-drawn charts, no library.
// The donut is plain SVG: one stroked circle per category, each arc sized by
// its share of the month's spending.

export function donutSVG(slices, total, moneyFn) {
  const size = 220;
  const center = size / 2;
  const radius = 84;
  const thick = 34;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  let arcs = '';
  for (const s of slices) {
    if (s.amount <= 0 || total <= 0) continue;
    const share = s.amount / total;
    const len = share * circ;
    arcs +=
      '<circle cx="' + center + '" cy="' + center + '" r="' + radius +
      '" fill="none" stroke="' + s.color + '" stroke-width="' + thick +
      '" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '" />\n';
    offset += len;
  }
  return (
    '<svg class="donut" viewBox="0 0 ' + size + ' ' + size + '" role="img" ' +
    'aria-label="Spending by category, total ' + moneyFn(total) + '">' +
    '<circle cx="' + center + '" cy="' + center + '" r="' + radius +
    '" fill="none" stroke="#ece5d3" stroke-width="' + thick + '" />\n' +
    arcs +
    '<text x="' + center + '" y="' + (center - 8) + '" class="donut-total">' +
    moneyFn(total) + '</text>' +
    '<text x="' + center + '" y="' + (center + 16) + '" class="donut-caption">spent</text>' +
    '</svg>'
  );
}

// A thin horizontal bar: filled fraction of a target, coloured by state.
export function barSVG(fraction, tone) {
  const width = 100;
  const filled = Math.max(0, Math.min(1, fraction)) * width;
  return (
    '<svg class="bar" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">' +
    '<rect x="0" y="0" width="100" height="8" rx="4" fill="#e9e2cf" />' +
    '<rect x="0" y="0" width="' + filled.toFixed(1) + '" height="8" rx="4" fill="' + tone + '" />' +
    '</svg>'
  );
}
