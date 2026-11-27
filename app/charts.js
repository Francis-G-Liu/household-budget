// Small canvas charts drawn with the 2D context only, no library. Every chart
// reads its numbers from the ledger, so a chart can never disagree with the
// tables beside it. All charts respect devicePixelRatio so they stay crisp.

function setupCanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function font(size, weight) {
  return (weight || 400) + ' ' + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
}

// Donut of spending by category. slices: [{label, value, color}].
export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const size = Math.min(canvas.clientWidth || 260, 300);
  const ctx = setupCanvas(canvas, size, size);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 8;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e8e2d9';
    ctx.fill();
  } else {
    let start = -Math.PI / 2;
    for (const s of slices) {
      const sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += sweep;
    }
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#3d3428';
  ctx.font = font(13, 600);
  ctx.textAlign = 'center';
  ctx.fillText(centerLabel, cx, cy - 4);
  ctx.font = font(20, 700);
  ctx.fillText(centerValue, cx, cy + 20);
}

// Horizontal bars: rows of {label, value, max, color}, with the value printed.
export function drawBars(canvas, rows, width) {
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const ctx = setupCanvas(canvas, width, height);
  const labelW = 118;
  const valueW = 74;
  const trackX = labelW + 10;
  const trackW = width - trackX - valueW - 6;
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#3d3428';
    ctx.font = font(13);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, 0, y + rowH / 2 - 2);
    ctx.fillStyle = '#ece5da';
    ctx.beginPath();
    ctx.roundRect(trackX, y + 8, trackW, 14, 7);
    ctx.fill();
    const frac = Math.max(0, Math.min(1, r.max > 0 ? r.value / r.max : 0));
    if (frac > 0) {
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.roundRect(trackX, y + 8, Math.max(4, trackW * frac), 14, 7);
      ctx.fill();
    }
    ctx.fillStyle = r.over ? '#b3402a' : '#6b5f4f';
    ctx.font = font(12, r.over ? 700 : 400);
    ctx.textAlign = 'right';
    // A light pill behind the value keeps it readable where a full bar runs under it.
    const tw = ctx.measureText(r.valueText).width;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
    ctx.beginPath();
    ctx.roundRect(width - tw - 10, y + 4, tw + 10, 24, 6);
    ctx.fill();
    ctx.fillStyle = r.over ? '#b3402a' : '#6b5f4f';
    ctx.fillText(r.valueText, width - 4, y + rowH / 2 - 2);
  });
}

// Grouped vertical bars: one group per month, income bar + spent bar.
export function drawTrend(canvas, months, width) {
  const height = 210;
  const ctx = setupCanvas(canvas, width, height);
  const padL = 46;
  const padB = 28;
  const padT = 12;
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const maxV = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.1;
  ctx.font = font(11);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8a7d6b';
  for (let g = 0; g <= 4; g += 1) {
    const v = (maxV / 1.1 / 4) * g;
    const y = padT + plotH - (v / maxV) * plotH;
    ctx.fillText('$' + Math.round(v / 1000) + 'k', padL - 8, y);
    ctx.strokeStyle = '#efe9df';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - 12, y);
    ctx.stroke();
  }
  const groupW = plotW / months.length;
  const barW = Math.min(20, (groupW - 14) / 2);
  months.forEach((m, i) => {
    const gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
    const ih = (m.income / maxV) * plotH;
    const sh = (m.spent / maxV) * plotH;
    ctx.fillStyle = '#7a9b76';
    ctx.beginPath();
    ctx.roundRect(gx, padT + plotH - ih, barW, ih, 3);
    ctx.fill();
    ctx.fillStyle = '#c96f4a';
    ctx.beginPath();
    ctx.roundRect(gx + barW + 6, padT + plotH - sh, barW, sh, 3);
    ctx.fill();
    ctx.fillStyle = '#3d3428';
    ctx.font = font(12);
    ctx.textAlign = 'center';
    ctx.fillText(m.month, padL + i * groupW + groupW / 2, height - 10);
  });
  ctx.textAlign = 'left';
  ctx.font = font(12);
  ctx.fillStyle = '#7a9b76';
  ctx.fillText('■ Income', padL, 10);
  ctx.fillStyle = '#c96f4a';
  ctx.fillText('■ Spent', padL + 78, 10);
}
