/* ==========================================================================
   MedCare HMS — Lightweight Interactive Pure SVG Charts (Zero Dependencies)
   ========================================================================== */

window.Charts = (function () {
  function showTooltip(evt, html) {
    const tip = document.getElementById('chartTooltip');
    if (!tip) return;
    tip.innerHTML = html;
    tip.hidden = false;
    tip.style.left = evt.clientX + 'px';
    tip.style.top = evt.clientY + 'px';
  }

  function hideTooltip() {
    const tip = document.getElementById('chartTooltip');
    if (tip) tip.hidden = true;
  }

  function bindTooltips(container) {
    if (!container) return;
    container.querySelectorAll('[data-tip]').forEach(el => {
      el.addEventListener('mousemove', e => showTooltip(e, el.getAttribute('data-tip')));
      el.addEventListener('mouseenter', e => showTooltip(e, el.getAttribute('data-tip')));
      el.addEventListener('mouseleave', hideTooltip);
    });
  }

  // Grouped vertical bar chart
  function renderBarChart(container, { labels, series, height }) {
    if (!container) return;
    const w = 640;
    const h = height || 240;
    const pad = { top: 20, right: 16, bottom: 34, left: 42 };
    const innerW = w - pad.left - pad.right;
    const innerH = h - pad.top - pad.bottom;

    const maxVal = Math.max(
      4,
      ...series.flatMap(s => s.values.map(v => Number(v) || 0))
    );
    const niceMax = Math.ceil(maxVal / 4) * 4;

    const gridLines = [];
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + innerH - (innerH * i) / 4;
      const val = Math.round((niceMax * i) / 4);
      gridLines.push(`
        <line x1="${pad.left}" y1="${y}" x2="${w - pad.right}" y2="${y}" stroke="#E6EFF7" stroke-width="1" ${i > 0 ? 'stroke-dasharray="4 4"' : ''} />
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94A3B8" font-weight="600">${val}</text>
      `);
    }

    const groupCount = labels.length || 1;
    const groupW = innerW / groupCount;
    const barGap = 4;
    const sCount = series.length || 1;
    const barW = Math.min(26, Math.max(10, (groupW * 0.62 - barGap * (sCount - 1)) / sCount));
    const clusterW = barW * sCount + barGap * (sCount - 1);

    const bars = labels.map((label, gi) => {
      const gx = pad.left + gi * groupW + (groupW - clusterW) / 2;
      const rects = series.map((s, si) => {
        const val = Number(s.values[gi]) || 0;
        const bh = Math.max(val > 0 ? 4 : 0, (val / niceMax) * innerH);
        const x = gx + si * (barW + barGap);
        const y = pad.top + innerH - bh;
        const tip = UI.escapeHtml(`${label} • ${s.name}: ${val}`);
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${s.color}" data-tip="${tip}" style="cursor:pointer;transition:opacity 150ms;" onmouseover="this.style.opacity=0.82" onmouseout="this.style.opacity=1" />`;
      }).join('');
      const lx = pad.left + gi * groupW + groupW / 2;
      return `${rects}<text x="${lx.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="11.5" fill="#64748B" font-weight="600">${UI.escapeHtml(label)}</text>`;
    }).join('');

    const legend = series.map(s => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${s.color}"></span>
        ${UI.escapeHtml(s.name)}
      </span>
    `).join('');

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Bar chart">
        ${gridLines.join('')}
        ${bars}
      </svg>
      <div class="chart-legend">${legend}</div>
    `;
    bindTooltips(container);
  }

  // Donut chart with side legend
  function renderDonutChart(container, { items, centerValue, centerLabel, size }) {
    if (!container) return;
    const sz = size || 176;
    const cx = sz / 2;
    const cy = sz / 2;
    const r = sz * 0.37;
    const stroke = sz * 0.135;
    const circ = 2 * Math.PI * r;
    const total = items.reduce((s, it) => s + (Number(it.value) || 0), 0);

    let offset = 0;
    const arcs = total > 0
      ? items.map(it => {
          const val = Number(it.value) || 0;
          if (val <= 0) return '';
          const frac = val / total;
          const dash = Math.max(2, frac * circ);
          const tip = UI.escapeHtml(`${it.label}: ${it.display || val} (${Math.round(frac * 100)}%)`);
          const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" data-tip="${tip}" style="cursor:pointer;transition:opacity 150ms;" onmouseover="this.style.opacity=0.8" onmouseout="this.style.opacity=1" />`;
          offset += dash;
          return arc;
        }).join('')
      : '';

    const listHtml = items.map(it => {
      const pct = total > 0 ? Math.round(((Number(it.value) || 0) / total) * 100) : 0;
      return `
        <div class="donut-row">
          <div class="donut-row-label">
            <span class="legend-dot" style="background:${it.color}"></span>
            <span>${UI.escapeHtml(it.label)}</span>
          </div>
          <div class="donut-row-val">${UI.escapeHtml(it.display ?? it.value)} <span class="text-muted" style="font-weight:500;font-size:11.5px;">(${pct}%)</span></div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="donut-layout">
        <svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" style="flex-shrink:0;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EAF2FA" stroke-width="${stroke}" />
          ${arcs}
          <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="22" font-weight="800" fill="#0F172A">${UI.escapeHtml(centerValue ?? total)}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">${UI.escapeHtml(centerLabel || 'Total')}</text>
        </svg>
        <div class="donut-list">${listHtml}</div>
      </div>
    `;
    bindTooltips(container);
  }

  // Horizontal progress bars chart
  function renderHorizontalBars(container, items) {
    if (!container) return;
    const max = Math.max(1, ...items.map(i => Number(i.value) || 0));
    container.innerHTML = `
      <div class="bar-row-list">
        ${items.map(it => {
          const pct = Math.min(100, Math.round(((Number(it.pctValue ?? it.value) || 0) / (it.max || max)) * 100));
          const tip = UI.escapeHtml(`${it.label}: ${it.display ?? it.value}`);
          return `
            <div data-tip="${tip}">
              <div class="bar-row-top">
                <span class="bar-row-name">${UI.escapeHtml(it.label)}</span>
                <span class="bar-row-val">${UI.escapeHtml(it.display ?? it.value)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;background:${it.color || 'linear-gradient(90deg, #0EA5E9, #0284C7)'};"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    bindTooltips(container);
  }

  return {
    renderBarChart,
    renderDonutChart,
    renderHorizontalBars,
    hideTooltip
  };
})();
