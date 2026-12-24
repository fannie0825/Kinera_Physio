const WRIST_REVIEW_CODES = new Set(['ELBW-02', 'ELBW-03', 'ELBW-04', 'ELBW-05']);

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function capsulePath(a, b, r1, r2) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 0.5) {
    const r = Math.max(r1, r2);
    return (
      `M${(a[0] - r).toFixed(1)},${a[1].toFixed(1)} ` +
      `A${r},${r} 0 1 0 ${(a[0] + r).toFixed(1)},${a[1].toFixed(1)} ` +
      `A${r},${r} 0 1 0 ${(a[0] - r).toFixed(1)},${a[1].toFixed(1)} Z`
    );
  }
  const nx = -dy / len;
  const ny = dx / len;
  const p1x = (a[0] + nx * r1).toFixed(1);
  const p1y = (a[1] + ny * r1).toFixed(1);
  const p2x = (b[0] + nx * r2).toFixed(1);
  const p2y = (b[1] + ny * r2).toFixed(1);
  const p3x = (b[0] - nx * r2).toFixed(1);
  const p3y = (b[1] - ny * r2).toFixed(1);
  const p4x = (a[0] - nx * r1).toFixed(1);
  const p4y = (a[1] - ny * r1).toFixed(1);
  return `M${p1x},${p1y} L${p2x},${p2y} A${r2},${r2} 0 0 0 ${p3x},${p3y} L${p4x},${p4y} A${r1},${r1} 0 0 0 ${p1x},${p1y} Z`;
}

function renderChairSvg() {
  return (
    '<g stroke="#94A3B8" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    '<line x1="57" y1="36" x2="57" y2="99"/><line x1="57" y1="73" x2="90" y2="73"/><line x1="88" y1="73" x2="88" y2="99"/>' +
    '<line x1="57" y1="39" x2="62" y2="39" stroke-width="3"/></g>'
  );
}

function renderProp(p, f) {
  if (p === 'chair') return renderChairSvg();
  if (p === 'chair-dumbbell') {
    return (
      renderChairSvg() +
      '<rect x="82" y="65" width="24" height="7" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>' +
      '<line x1="94" y1="72" x2="94" y2="99" stroke="#94A3B8" stroke-width="1.8"/>' +
      `<rect x="${f.armF[2][0] - 2}" y="${f.armF[2][1] - 4.5}" width="4" height="9" rx="1.5" fill="#0D9488"/>` +
      `<circle cx="${f.armF[2][0] + 3}" cy="${f.armF[2][1]}" r="4.2" fill="#0D9488"/>`
    );
  }
  if (p === 'wall') {
    return (
      '<g><line x1="118" y1="10" x2="118" y2="102" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/>' +
      '<line x1="119" y1="18" x2="124" y2="24" stroke="#CBD5E1" stroke-width="1.2"/>' +
      '<line x1="119" y1="38" x2="124" y2="44" stroke="#CBD5E1" stroke-width="1.2"/>' +
      '<line x1="119" y1="58" x2="124" y2="64" stroke="#CBD5E1" stroke-width="1.2"/>' +
      '<line x1="119" y1="78" x2="124" y2="84" stroke="#CBD5E1" stroke-width="1.2"/></g>'
    );
  }
  if (p === 'step') {
    return '<g><rect x="48" y="85" width="42" height="17" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.4"/><rect x="48" y="85" width="42" height="3.5" rx="1.2" fill="#94A3B8"/></g>';
  }
  if (p === 'roller') {
    return '<g><circle cx="80" cy="91" r="7.5" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/><circle cx="80" cy="91" r="2.2" fill="#0D9488"/></g>';
  }
  if (p === 'table') {
    return '<g stroke="#94A3B8" stroke-width="1.8" fill="#F1F5F9"><rect x="112" y="56" width="28" height="45" rx="2"/><line x1="112" y1="62" x2="140" y2="62" stroke="#CBD5E1" stroke-width="1.5"/></g>';
  }
  if (p === 'band-r') {
    return `<g><circle cx="150" cy="${f.armF[2][1] + 2}" r="2.5" fill="#0D9488"/><line x1="${f.armF[2][0]}" y1="${f.armF[2][1]}" x2="150" y2="${f.armF[2][1] + 2}" stroke="#0D9488" stroke-width="2.1" stroke-dasharray="3.2 2.6"/></g>`;
  }
  if (p === 'band-l') {
    return `<g><circle cx="24" cy="82" r="2.5" fill="#0D9488"/><line x1="24" y1="82" x2="${f.legF[1][0]}" y2="${f.legF[1][1]}" stroke="#0D9488" stroke-width="2.1" stroke-dasharray="3.2 2.6"/></g>`;
  }
  if (p === 'wand') {
    return `<line x1="${f.armF[2][0] - 8}" y1="${f.armF[2][1] + 6}" x2="${f.armF[2][0] + 10}" y2="${f.armF[2][1] - 8}" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  const TEAL_DASH = '" stroke="#0D9488" stroke-width="2.1" stroke-dasharray="3.2 2.6"/>';
  if (p === 'chair-ball') {
    const bh = f.armF[2];
    const be = f.armF[1];
    const bl = Math.hypot(bh[0] - be[0], bh[1] - be[1]) || 1;
    return (
      renderChairSvg() +
      `<circle cx="${bh[0] + ((bh[0] - be[0]) / bl) * 2.6}" cy="${bh[1] + ((bh[1] - be[1]) / bl) * 2.6}" r="4.6" fill="#CCFBF1" stroke="#0D9488" stroke-width="1.4"/>`
    );
  }
  if (p === 'chair-towel') {
    return (
      renderChairSvg() +
      '<rect x="92" y="99.4" width="38" height="2.8" rx="1.2" fill="#CCFBF1" stroke="#0D9488" stroke-width="0.8"/>'
    );
  }
  if (p === 'bench') {
    return '<g stroke="#94A3B8" stroke-linecap="round"><line x1="24" y1="75" x2="24" y2="101" stroke-width="2"/><line x1="112" y1="75" x2="112" y2="101" stroke-width="2"/><rect x="16" y="70" width="104" height="5" rx="1.5" fill="#E2E8F0" stroke-width="1.2"/></g>';
  }
  if (p === 'box') {
    return '<g><rect x="122" y="79" width="40" height="23" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.4"/><rect x="122" y="79" width="40" height="3.5" rx="1.2" fill="#94A3B8"/></g>';
  }
  if (p === 'slider') {
    const sf = (f.legB || f.legF)[2];
    return `<ellipse cx="${sf[0]}" cy="101.2" rx="6.5" ry="1.8" fill="#0D9488" opacity="0.8"/>`;
  }
  if (p === 'anchor') {
    const an = f.legF[2];
    return `<g><line x1="16" y1="99" x2="${an[0]}" y2="${an[1]}${TEAL_DASH}<rect x="12" y="94" width="7" height="8" rx="1.5" fill="#94A3B8"/><circle cx="${an[0]}" cy="${an[1]}" r="4" fill="none" stroke="#0D9488" stroke-width="1.8"/></g>`;
  }
  if (p === 'loop') {
    const lb = f.legB || f.legF;
    return `<line x1="${(lb[1][0] + lb[2][0]) / 2}" y1="${(lb[1][1] + lb[2][1]) / 2}" x2="${(f.legF[1][0] + f.legF[2][0]) / 2}" y2="${(f.legF[1][1] + f.legF[2][1]) / 2}" stroke="#0D9488" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  if (p === 'strap') {
    return `<g><line x1="150" y1="40" x2="150" y2="102" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/><line x1="${f.legF[1][0]}" y1="${f.legF[1][1]}" x2="150" y2="${f.legF[1][1]}${TEAL_DASH}</g>`;
  }
  if (p === 'band-foot') {
    const toe = f.legF[3] || f.legF[2];
    return `<g><circle cx="150" cy="90" r="2.5" fill="#0D9488"/><line x1="${toe[0]}" y1="${toe[1]}" x2="150" y2="90${TEAL_DASH}</g>`;
  }
  return '';
}

function renderHand(f, color) {
  if (!f.hand) return '';
  const hx = f.armF[2][0];
  const hy = f.armF[2][1];
  const ex = f.armF[1][0];
  const ey = f.armF[1][1];
  const l = Math.hypot(hx - ex, hy - ey) || 1;
  const ux = (hx - ex) / l;
  const uy = (hy - ey) / l;
  const rot = (deg, len) => {
    const r = (deg * Math.PI) / 180;
    return [hx + (ux * Math.cos(r) - uy * Math.sin(r)) * len, hy + (ux * Math.sin(r) + uy * Math.cos(r)) * len];
  };
  if (f.hand === 'fist') {
    return `<circle cx="${hx + ux * 1.8}" cy="${hy + uy * 1.8}" r="3.9" fill="${color}" stroke="#FFFFFF" stroke-width="0.8"/>`;
  }
  if (f.hand === 'pinch') {
    const tip = rot(0, 6);
    const th = rot(70, 3.2);
    return `<g stroke="${color}" stroke-width="1.5" stroke-linecap="round" fill="none"><line x1="${hx}" y1="${hy}" x2="${tip[0]}" y2="${tip[1]}"/><line x1="${th[0]}" y1="${th[1]}" x2="${tip[0]}" y2="${tip[1]}"/><circle cx="${tip[0]}" cy="${tip[1]}" r="1.3" fill="${color}" stroke="none"/></g>`;
  }
  let g = `<g stroke="${color}" stroke-width="1.4" stroke-linecap="round">`;
  for (const deg of [-24, -8, 8, 24]) {
    const pt = rot(deg, 6);
    g += `<line x1="${hx}" y1="${hy}" x2="${pt[0]}" y2="${pt[1]}"/>`;
  }
  const t = rot(68, 4.6);
  return `${g}<line x1="${hx}" y1="${hy}" x2="${t[0]}" y2="${t[1]}"/></g>`;
}

function renderMannequinSvg(f, isEnd, uid) {
  const cTorso = '#1E40AF';
  const cDistal = '#0D9488';
  const cBack = '#94A3B8';
  const [hx, hy] = f.head;
  const [sx, sy] = f.sh;
  const [px, py] = f.hip;
  const spineD = f.spineCtrl
    ? `M${sx},${sy} Q${f.spineCtrl[0]},${f.spineCtrl[1]} ${px},${py}`
    : `M${sx},${sy} L${px},${py}`;
  const nx = sx + (hx - sx) * 0.36;
  const ny = sy + (hy - sy) * 0.36;
  const midX = Math.round((sx + px) / 2);
  const fdx = f.face === 'r' ? 7.8 : f.face === 'l' ? -7.8 : 0;
  const fdy = f.face === 'u' ? -7.8 : f.face === 'd' ? 7.8 : 0;
  const needsPillow = (f.prop === 'mat' || f.prop === 'wand') && hy >= 72 && hy <= 90 && f.face !== 'd';
  const pillowTop = hy + 7.2;
  const pillowH = Math.max(3.5, 100 - pillowTop);

  let out =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 112" style="width:100%;height:100%;display:block;" aria-hidden="true">' +
    `<defs><marker id="${uid}" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0,0.5 L5,3 L0,5.5 Z" fill="${cDistal}"/></marker></defs>` +
    `<line x1="${midX}" y1="10" x2="${midX}" y2="101" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="2 3"/>` +
    '<rect x="14" y="102" width="152" height="5" rx="2.5" fill="#E8EEFF" opacity="0.65"/>' +
    (f.prop === 'mat'
      ? '<rect x="16" y="100" width="148" height="3.5" rx="1.75" fill="#CBD5E1" stroke="#94A3B8" stroke-width="0.8"/>'
      : '<line x1="14" y1="102" x2="166" y2="102" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="3 3"/>') +
    (needsPillow
      ? `<rect x="${hx - 11}" y="${pillowTop}" width="22" height="${pillowH}" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="0.8"/>`
      : '') +
    renderProp(f.prop, f);

  if (f.legB) {
    out +=
      `<g fill="${cBack}"><path d="${capsulePath(f.legB[0], f.legB[1], 3.5, 2.5)}"/><path d="${capsulePath(f.legB[1], f.legB[2], 2.5, 1.8)}"/>` +
      (f.legB[3] ? `<path d="${capsulePath(f.legB[2], f.legB[3], 1.9, 1.2)}"/>` : '') +
      '</g>';
  }
  if (f.armB) {
    out +=
      `<g fill="${cBack}"><path d="${capsulePath(f.armB[0], f.armB[1], 2.8, 2.1)}"/><path d="${capsulePath(f.armB[1], f.armB[2], 2.1, 1.5)}"/>` +
      `<circle cx="${f.armB[2][0]}" cy="${f.armB[2][1]}" r="2.2"/></g>`;
  }

  out +=
    `<path d="${capsulePath([sx, sy], [nx, ny], 3.0, 2.4)}" fill="${cTorso}"/>` +
    (f.spineCtrl
      ? `<path d="${spineD}" fill="none" stroke="${cTorso}" stroke-width="10.2" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="5.1" fill="${cTorso}"/><path d="${spineD}" fill="none" stroke="#93C5FD" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>`
      : `<path d="${capsulePath([sx, sy], [px, py], 6.0, 4.7)}" fill="${cTorso}"/><line x1="${sx}" y1="${sy}" x2="${px}" y2="${py}" stroke="#93C5FD" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>`) +
    `<circle cx="${hx}" cy="${hy}" r="8" fill="#EEF2FF" stroke="${cTorso}" stroke-width="2.4"/>` +
    `<circle cx="${hx}" cy="${hy}" r="1.2" fill="${cTorso}" opacity="0.45"/>`;
  if (fdx || fdy) {
    out += `<line x1="${hx + fdx * 0.72}" y1="${hy + fdy * 0.72}" x2="${hx + fdx * 1.15}" y2="${hy + fdy * 1.15}" stroke="${cTorso}" stroke-width="2.1" stroke-linecap="round"/>`;
  }

  out +=
    `<path d="${capsulePath(f.legF[0], f.legF[1], 4.2, 3.0)}" fill="${cTorso}"/>` +
    `<path d="${capsulePath(f.legF[1], f.legF[2], 3.1, 2.1)}" fill="${cDistal}"/>` +
    (f.legF[3] ? `<path d="${capsulePath(f.legF[2], f.legF[3], 2.3, 1.4)}" fill="${cDistal}"/>` : '') +
    `<circle cx="${f.legF[0][0]}" cy="${f.legF[0][1]}" r="1.9" fill="#93C5FD" opacity="0.55"/>` +
    `<circle cx="${f.legF[1][0]}" cy="${f.legF[1][1]}" r="2.4" fill="#fff" stroke="${cTorso}" stroke-width="1.4"/>` +
    `<path d="${capsulePath(f.armF[0], f.armF[1], 3.4, 2.4)}" fill="${cTorso}"/>` +
    `<path d="${capsulePath(f.armF[1], f.armF[2], 2.5, 1.8)}" fill="${cDistal}"/>` +
    `<circle cx="${f.armF[0][0]}" cy="${f.armF[0][1]}" r="1.8" fill="#93C5FD" opacity="0.65"/>` +
    `<circle cx="${f.armF[1][0]}" cy="${f.armF[1][1]}" r="2.2" fill="#fff" stroke="${cTorso}" stroke-width="1.3"/>` +
    `<circle cx="${f.armF[2][0]}" cy="${f.armF[2][1]}" r="2.7" fill="${cDistal}"/>` +
    renderHand(f, cDistal);

  if (isEnd && f.arrow) {
    out +=
      `<path d="${f.arrow}" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" opacity="0.85"/>` +
      `<path d="${f.arrow}" fill="none" stroke="${cDistal}" stroke-width="2.2" stroke-linecap="round" marker-end="url(#${uid})"/>`;
  }
  return `${out}</svg>`;
}

export function generateClinicalReviewHtml(db, poses) {
  const catMap = Object.fromEntries(db.categories.map((c) => [c.id, c]));
  const regMap = Object.fromEntries(db.regions.map((r) => [r.id, r]));
  const goalMap = Object.fromEntries(db.goals.map((g) => [g.id, g]));
  const protoById = new Map(db.protocols.map((p) => [p.id, p]));
  const exById = new Map(db.exercises.map((e) => [e.id, e]));

  const protocolRows = db.protocols
    .map((p) => {
      const cat = catMap[p.category];
      const reg = regMap[p.region];
      const codes = p.exerciseIds.map((eid) => exById.get(eid)?.code ?? eid).join(', ');
      return (
        '<tr>' +
        `<td class="mono bold primary">${escapeHtml(p.code)}</td>` +
        `<td><div class="bold">${escapeHtml(p.nameZh)}</div><div class="sub">${escapeHtml(p.nameEn)}</div></td>` +
        `<td>${escapeHtml(cat ? `${cat.zh} / ${cat.en}` : p.category)}</td>` +
        `<td>${escapeHtml(reg ? `${reg.zh} / ${reg.en}` : p.region)}</td>` +
        `<td class="mono tabular-nums">${escapeHtml(codes)} (${p.exerciseIds.length})</td>` +
        '</tr>'
      );
    })
    .join('');

  let seq = 0;
  const regionSections = db.regions
    .filter((r) => r.id !== 'all')
    .map((reg) => {
      const list = db.exercises.filter((e) => e.region === reg.id);
      const cardsHtml = list
        .map((ex) => {
          seq += 1;
          const pose = poses[ex.pose];
          const cat = catMap[ex.category];
          const goal = goalMap[ex.goal];
          const freq = db.frequencies[ex.freqKey];
          const side = db.sides[ex.sideKey];
          const isWrist = WRIST_REVIEW_CODES.has(ex.code);
          const protoCodes = ex.protocolIds
            .map((pid) => protoById.get(pid)?.code ?? pid)
            .join(', ');
          const searchBlob = `${ex.code} ${ex.id} ${ex.nameZh} ${ex.nameEn} ${ex.pose} ${protoCodes}`.toLowerCase();
          const startSvg = renderMannequinSvg(pose.start, false, `arr-rev-${seq}-s`);
          const endSvg = renderMannequinSvg(pose.end, true, `arr-rev-${seq}-e`);
          return (
            `<article class="rv-card print-avoid-break" data-id="${escapeHtml(ex.id)}" data-code="${escapeHtml(ex.code)}" ` +
            `data-region="${escapeHtml(ex.region)}" data-category="${escapeHtml(ex.category)}" ` +
            `data-wrist="${isWrist ? '1' : '0'}" data-search="${escapeHtml(searchBlob)}">` +
            '<div class="rv-card-top">' +
            '<div class="rv-meta">' +
            `<span class="rv-code tabular-nums">${escapeHtml(ex.code)}</span>` +
            `<span class="rv-chip">${escapeHtml(cat ? cat.zh : ex.category)}</span>` +
            `<span class="rv-chip rv-chip-teal">${escapeHtml(goal ? goal.zh : ex.goal)}</span>` +
            (isWrist ? '<span class="rv-chip rv-chip-warn">新腕部姿勢 · Wrist pose</span>' : '') +
            '</div>' +
            `<span class="rv-pose mono">${escapeHtml(ex.pose)}</span>` +
            '</div>' +
            '<div class="rv-titles">' +
            `<h3 class="rv-zh">${escapeHtml(ex.nameZh)}</h3>` +
            `<p class="rv-en">${escapeHtml(ex.nameEn)}</p>` +
            '</div>' +
            '<div class="kp-diagram">' +
            '<div class="kp-diagram-col">' +
            '<div class="kp-diagram-head head-start"><span>起始 START</span><span class="arrow-glyph" aria-hidden="true">→</span></div>' +
            `<div class="kp-svg-box">${startSvg}</div>` +
            '</div>' +
            '<div class="kp-diagram-col">' +
            '<div class="kp-diagram-head head-end"><span>終點 END</span></div>' +
            `<div class="kp-svg-box">${endSvg}</div>` +
            '</div>' +
            '</div>' +
            '<div class="rv-dosage tabular-nums">' +
            `<span class="kp-badge kp-b-blue">${ex.sets} 組 × ${ex.reps} 次 (${ex.sets}×${ex.reps})</span>` +
            (ex.holdSec > 0 ? `<span class="kp-badge kp-b-teal">維持 ${ex.holdSec}s</span>` : '<span class="kp-badge kp-b-gray">動態 Dynamic</span>') +
            `<span class="kp-badge kp-b-gray">${escapeHtml(freq ? `${freq.zh} · ${freq.en}` : ex.freqKey)}</span>` +
            `<span class="kp-badge kp-b-gray">${escapeHtml(side ? `${side.zh} · ${side.en}` : ex.sideKey)}</span>` +
            '</div>' +
            `<p class="rv-protos"><strong class="mono">${protoCodes ? escapeHtml(protoCodes) : '—'}</strong> · ID: <span class="mono">${escapeHtml(ex.id)}</span></p>` +
            '<div class="rv-controls no-print">' +
            '<div class="rv-status-group" role="group" aria-label="Review status">' +
            '<button type="button" class="rv-pill" data-set-status="pending">待審核 Pending</button>' +
            '<button type="button" class="rv-pill" data-set-status="approved">✓ 通過 Approved</button>' +
            '<button type="button" class="rv-pill" data-set-status="flagged">⚑ 需修改 Needs edit</button>' +
            '</div>' +
            '<input type="text" class="rv-note" placeholder="審核備註 / Review note (e.g. 中文用詞、次數、姿勢調整)…" aria-label="Review note" />' +
            '</div>' +
            '<div class="rv-print-signoff print-only">' +
            '<span>☐ 中文名稱 OK</span><span>☐ 預設劑量 OK</span><span>☐ 圖示姿勢 OK</span>' +
            '<span class="rv-write-line">備註：</span>' +
            '</div>' +
            '</article>'
          );
        })
        .join('');

      return (
        `<section class="rv-region" data-region-sec="${escapeHtml(reg.id)}">` +
        `<h2 class="rv-region-title"><span>${escapeHtml(reg.zh)} — ${escapeHtml(reg.en)}</span><span class="mono tabular-nums rv-region-count">${list.length}</span></h2>` +
        `<div class="rv-grid">${cardsHtml}</div>` +
        '</section>'
      );
    })
    .join('');

  const regionOptions = db.regions
    .map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(`${r.zh} / ${r.en}`)}</option>`)
    .join('');
  const categoryOptions = db.categories
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(`${c.zh} / ${c.en}`)}</option>`)
    .join('');

  const metaIndex = db.exercises.map((e) => ({
    id: e.id,
    code: e.code,
    region: e.region,
    category: e.category,
    pose: e.pose,
    nameZh: e.nameZh,
    nameEn: e.nameEn,
    sets: e.sets,
    reps: e.reps,
    holdSec: e.holdSec,
    freqKey: e.freqKey,
    sideKey: e.sideKey,
  }));

  const faviconHref =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128' fill='none'%3E%3Crect width='128' height='128' rx='28' fill='%2300288E'/%3E%3Ccircle cx='64' cy='36' r='10' fill='%23FFFFFF'/%3E%3Cpath d='M36 56C46 52 56 50 64 50C72 50 82 52 92 56' stroke='%2386F2E4' stroke-width='8' stroke-linecap='round'/%3E%3Cpath d='M64 50V76M64 76L46 98M64 76L82 98' stroke='%23FFFFFF' stroke-width='9' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='94' cy='92' r='9' fill='%230D9488'/%3E%3Cpath d='M90 92H98M94 88V96' stroke='%23FFFFFF' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E";

  const encodedMeta = JSON.stringify(metaIndex).replace(/<\//g, '<\\/');

  return `<!DOCTYPE html>
<html lang="zh-HK">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kinera 臨床內容審核表 — Clinical Review Sheet (v${escapeHtml(db.version)})</title>
  <link rel="icon" type="image/svg+xml" href="${faviconHref}" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; background: #f6f8fc; color: #1a1b22; caret-color: #00288e;
      font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Noto Sans HK", "PingFang HK", "Microsoft JhengHei", "Segoe UI", sans-serif;
      line-height: 1.45; -webkit-font-smoothing: antialiased;
    }
    .mono { font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .bold { font-weight: 700; }
    .primary { color: #00288e; }
    .sub { font-size: 12px; color: #2e303c; }
    .print-only { display: none; }
    .rv-topbar {
      position: sticky; top: 0; z-index: 30;
      background: rgba(255,255,255,0.96); backdrop-filter: blur(8px);
      border-bottom: 1px solid #c4c5d5;
    }
    .rv-topbar-inner {
      max-width: 1280px; margin: 0 auto; padding: 12px 16px;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    }
    .rv-brand { display: flex; align-items: center; gap: 10px; }
    .rv-mark {
      width: 36px; height: 36px; border-radius: 10px; background: #00288e; color: #fff;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .rv-brand h1 { margin: 0; font-size: 18px; line-height: 1.25; font-weight: 700; color: #1a1b22; }
    .rv-brand p { margin: 2px 0 0; font-size: 12px; color: #444653; }
    .rv-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .rv-btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px;
      border-radius: 8px; border: 1px solid #c4c5d5; background: #fff; color: #1a1b22;
      font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit;
    }
    .rv-btn:hover { border-color: #00288e; background: #f4f2fc; }
    .rv-btn-primary { background: #00288e; border-color: #00288e; color: #fff; }
    .rv-btn-primary:hover { background: #1e40af; border-color: #1e40af; }
    .rv-btn-teal { background: #006a61; border-color: #006a61; color: #fff; }
    .rv-btn-teal:hover { background: #00524b; border-color: #00524b; }
    .rv-shell { max-width: 1280px; margin: 0 auto; padding: 16px; }
    .rv-panel {
      background: #fff; border: 1px solid #c4c5d5; border-radius: 16px;
      padding: 16px; margin-bottom: 16px;
    }
    .rv-filters {
      display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
    }
    .rv-input, .rv-select {
      border: 1px solid #c4c5d5; border-radius: 8px; background: #f4f2fc; color: #1a1b22;
      padding: 7px 10px; font-size: 12px; font-family: inherit;
    }
    .rv-input::placeholder { color: #4f5262; opacity: 1; }
    .rv-input:focus, .rv-select:focus { outline: 2px solid rgba(0,40,142,0.3); background: #fff; border-color: #00288e; }
    .rv-stats {
      margin-top: 12px; padding-top: 12px; border-top: 1px solid #e6e9f4;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      font-size: 12px; color: #444653;
    }
    .rv-stat-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .rv-stat-pill {
      padding: 4px 10px; border-radius: 6px; background: #f4f2fc; color: #1a1b22; font-weight: 600;
    }
    .rv-stat-pill.good { background: #d6f6f0; color: #004e47; }
    .rv-stat-pill.flag { background: #fde6e6; color: #8b1111; }
    .rv-guide-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; margin-top: 10px;
    }
    .rv-guide-item {
      background: #f4f2fc; border-radius: 10px; padding: 10px 12px; font-size: 12px; color: #2e303c;
    }
    .rv-guide-item strong { display: block; color: #00288e; margin-bottom: 3px; }
    .rv-table-wrap { overflow-x: auto; margin-top: 10px; }
    table.rv-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    table.rv-table th, table.rv-table td {
      padding: 8px 10px; text-align: left; border-bottom: 1px solid #e6e9f4; vertical-align: top;
    }
    table.rv-table th { background: #f4f2fc; color: #00288e; font-weight: 700; white-space: nowrap; }
    .rv-region { margin-top: 22px; }
    .rv-region-title {
      margin: 0 0 12px; padding-bottom: 6px; border-bottom: 2px solid #00288e;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 18px; font-weight: 700; color: #00288e;
    }
    .rv-region-count {
      font-size: 13px; background: #e8eeff; color: #00288e; padding: 2px 9px; border-radius: 6px;
    }
    .rv-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
    @media (min-width: 760px) { .rv-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .rv-card {
      background: #fff; border: 1px solid #c4c5d5; border-radius: 16px; padding: 14px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .rv-card.status-approved { border-color: #006a61; box-shadow: 0 0 0 1px rgba(0,106,97,0.2); }
    .rv-card.status-flagged { border-color: #ba1a1a; box-shadow: 0 0 0 1px rgba(186,26,26,0.2); }
    .rv-card-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
    .rv-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
    .rv-code { font-family: "IBM Plex Mono", ui-monospace, monospace; font-size: 12px; font-weight: 700; color: #00288e; }
    .rv-chip { font-size: 12px; font-weight: 600; padding: 2px 7px; border-radius: 6px; background: #f4f2fc; color: #2e303c; }
    .rv-chip-teal { background: #d6f6f0; color: #004e47; }
    .rv-chip-warn { background: #fef3c7; color: #78350f; }
    .rv-pose { font-size: 12px; color: #444653; }
    .rv-titles { margin: 0; }
    .rv-zh { margin: 0; font-size: 15px; font-weight: 700; color: #1a1b22; }
    .rv-en { margin: 2px 0 0; font-size: 13px; font-weight: 600; color: #2e303c; }
    .kp-diagram {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
      border-radius: 12px; overflow: hidden;
    }
    .kp-diagram-col + .kp-diagram-col { border-left: 1px solid #dce1f0; }
    .kp-diagram-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 4px 10px; font-size: 12px; font-weight: 700; line-height: 1.25;
      border-bottom: 1px solid #e6e9f4;
    }
    .head-start { background: #f3f5fc; color: #444653; }
    .head-end { background: #e9f8f5; color: #004e47; }
    .arrow-glyph { color: #006a61; }
    .kp-svg-box { height: 112px; background: #f8faff; }
    .rv-dosage { display: flex; flex-wrap: wrap; gap: 6px; }
    .kp-badge { display: inline-flex; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 700; }
    .kp-b-blue { background: #e8eeff; color: #00288e; font-family: "IBM Plex Mono", ui-monospace, monospace; }
    .kp-b-teal { background: #d6f6f0; color: #004e47; font-family: "IBM Plex Mono", ui-monospace, monospace; }
    .kp-b-gray { background: #eeedf7; color: #2e303c; }
    .rv-protos { margin: 0; font-size: 12px; color: #444653; }
    .rv-controls {
      background: #f4f2fc; border-radius: 10px; padding: 10px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .rv-status-group { display: flex; flex-wrap: wrap; gap: 6px; }
    .rv-pill {
      padding: 5px 10px; border-radius: 6px; border: 1px solid transparent;
      background: #fff; color: #2e303c; font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit;
    }
    .rv-pill:hover { color: #00288e; }
    .rv-pill.active-pending { background: #e8eeff; color: #00288e; }
    .rv-pill.active-approved { background: #006a61; color: #fff; }
    .rv-pill.active-flagged { background: #ba1a1a; color: #fff; }
    .rv-note {
      width: 100%; border: 1px solid #c4c5d5; border-radius: 8px; background: #fff; color: #1a1b22;
      padding: 6px 10px; font-size: 12px; font-family: inherit;
    }
    .rv-note::placeholder { color: #4f5262; opacity: 1; }
    .rv-print-signoff {
      margin-top: 2px; padding-top: 6px; border-top: 1px dashed #c4c5d5;
      font-size: 12px; color: #1a1b22; gap: 12px; flex-wrap: wrap; align-items: baseline;
    }
    .rv-write-line { flex: 1; min-width: 120px; border-bottom: 1px solid #94a3b8; }
    .rv-signoff-sheet {
      margin-top: 20px; background: #fff; border: 1px solid #c4c5d5; border-radius: 16px; padding: 16px;
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; font-size: 12px;
    }
    .rv-sign-line { margin-top: 24px; border-bottom: 1px solid #444653; }
    .hidden { display: none !important; }
    .print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
    @media print {
      @page { size: A4 portrait; margin: 10mm; }
      body { background: #fff !important; }
      .no-print { display: none !important; }
      .print-only { display: flex !important; }
      .rv-shell { max-width: 100% !important; padding: 0 !important; }
      .rv-panel, .rv-signoff-sheet { border: none !important; padding: 0 0 10px !important; }
      .rv-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
      .rv-card { padding: 10px !important; gap: 6px !important; }
      .kp-svg-box { height: 96px !important; }
    }
  </style>
</head>
<body>
  <header class="rv-topbar no-print">
    <div class="rv-topbar-inner">
      <div class="rv-brand">
        <span class="rv-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
        </span>
        <div>
          <h1>Kinera 臨床內容審核表 · Clinical Review Sheet</h1>
          <p class="tabular-nums">v${escapeHtml(db.version)} · Updated ${escapeHtml(db.updatedAt)} · ${db.categories.length - 1} Specialties · ${db.protocols.length} Protocols · ${db.exercises.length} Exercises · ${Object.keys(poses).length} Poses</p>
        </div>
      </div>
      <div class="rv-actions">
        <button type="button" class="rv-btn rv-btn-primary" id="btn-print">列印 A4 審核表 / Print A4</button>
        <button type="button" class="rv-btn rv-btn-teal" id="btn-export-json">匯出審核意見 JSON</button>
        <button type="button" class="rv-btn" id="btn-export-md">匯出 Markdown 摘要</button>
        <button type="button" class="rv-btn" id="btn-reset-review">重設審核進度</button>
      </div>
    </div>
  </header>

  <main class="rv-shell">
    <section class="rv-panel no-print" aria-label="Review filters and progress">
      <div class="rv-filters">
        <input type="search" id="rv-search" class="rv-input" style="flex:1;min-width:220px;" placeholder="搜尋編號、中英文名稱、姿勢鍵 / Search code, HK, EN, pose…" aria-label="Search exercises" />
        <select id="rv-region" class="rv-select" aria-label="Filter by body region">${regionOptions}</select>
        <select id="rv-category" class="rv-select" aria-label="Filter by specialty">${categoryOptions}</select>
        <select id="rv-status" class="rv-select" aria-label="Filter by review status">
          <option value="all">全部 92 項 / All 92</option>
          <option value="wrist">4 項新腕部姿勢 / 4 Wrist poses</option>
          <option value="pending">待審核 / Pending</option>
          <option value="flagged">需修改 / Needs edit</option>
          <option value="approved">已通過 / Approved</option>
        </select>
      </div>
      <div class="rv-stats tabular-nums">
        <div class="rv-stat-pills">
          <span class="rv-stat-pill" id="stat-visible">顯示 / Showing: ${db.exercises.length} / ${db.exercises.length}</span>
          <span class="rv-stat-pill good" id="stat-reviewed">已審核 / Reviewed: 0 / ${db.exercises.length}</span>
          <span class="rv-stat-pill flag" id="stat-flagged">需修改 / Flagged: 0</span>
        </div>
        <span>審核進度自動儲存於本機瀏覽器 / Review progress saved locally</span>
      </div>
    </section>

    <section class="rv-panel print-avoid-break">
      <h2 class="rv-region-title" style="font-size:15px;">
        <span>1. 劑量與痛楚指標 · Dosage &amp; Pain Guidelines</span>
      </h2>
      <div class="rv-guide-grid">
        <div class="rv-guide-item"><strong>痛楚指標 · Pain Rule</strong>${escapeHtml(db.dosageGuidelines.painRuleZh)}<div class="sub" style="margin-top:3px;">${escapeHtml(db.dosageGuidelines.painRuleEn)}</div></div>
        <div class="rv-guide-item"><strong>伸展原則 · Stretching</strong>${escapeHtml(db.dosageGuidelines.stretchingZh)}<div class="sub" style="margin-top:3px;">${escapeHtml(db.dosageGuidelines.stretchingEn)}</div></div>
        <div class="rv-guide-item"><strong>肌力漸進 · Strengthening</strong>${escapeHtml(db.dosageGuidelines.strengtheningZh)}<div class="sub" style="margin-top:3px;">${escapeHtml(db.dosageGuidelines.strengtheningEn)}</div></div>
        <div class="rv-guide-item"><strong>早期活動 · Early 24–48h</strong>${escapeHtml(db.dosageGuidelines.earlyMobilityZh)}<div class="sub" style="margin-top:3px;">${escapeHtml(db.dosageGuidelines.earlyMobilityEn)}</div></div>
      </div>
    </section>

    <section class="rv-panel print-avoid-break">
      <h2 class="rv-region-title" style="font-size:15px;">
        <span>2. 臨床及運動方案總表 · Protocols Summary (KP-01 – KP-24)</span>
        <span class="mono tabular-nums rv-region-count">${db.protocols.length}</span>
      </h2>
      <div class="rv-table-wrap">
        <table class="rv-table">
          <thead>
            <tr><th>Code</th><th>方案名稱 / Protocol</th><th>專科 / Specialty</th><th>部位 / Region</th><th>包含運動 / Exercises</th></tr>
          </thead>
          <tbody>${protocolRows}</tbody>
        </table>
      </div>
    </section>

    ${regionSections}

    <section class="rv-signoff-sheet print-avoid-break">
      <div><strong>審核物理治療師簽署 · Reviewing PT Signature</strong><div class="rv-sign-line"></div></div>
      <div><strong>註冊編號 · Registration No.</strong><div class="rv-sign-line"></div></div>
      <div><strong>審核日期 · Review Date</strong><div class="rv-sign-line"></div></div>
    </section>
  </main>

  <script id="rv-meta-db" type="application/json">${encodedMeta}</script>
  <script>
    (function () {
      'use strict';
      var STORAGE_KEY = 'kinera-clinical-review-v1';
      var META = JSON.parse(document.getElementById('rv-meta-db').textContent || '[]');
      var cards = Array.prototype.slice.call(document.querySelectorAll('.rv-card'));
      var sections = Array.prototype.slice.call(document.querySelectorAll('.rv-region[data-region-sec]'));
      var reviews = {};

      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') reviews = parsed;
        }
      } catch (e) {}

      function saveReviews() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); } catch (e) {}
      }

      function entryFor(id) {
        var cur = reviews[id];
        return cur && typeof cur === 'object' ? { status: cur.status || 'pending', note: cur.note || '' } : { status: 'pending', note: '' };
      }

      function updateCardUi(card) {
        var id = card.getAttribute('data-id');
        var item = entryFor(id);
        card.classList.toggle('status-approved', item.status === 'approved');
        card.classList.toggle('status-flagged', item.status === 'flagged');
        Array.prototype.forEach.call(card.querySelectorAll('[data-set-status]'), function (btn) {
          var st = btn.getAttribute('data-set-status');
          btn.className = 'rv-pill' + (item.status === st ? ' active-' + st : '');
          btn.setAttribute('aria-pressed', item.status === st ? 'true' : 'false');
        });
        var noteEl = card.querySelector('.rv-note');
        if (noteEl && noteEl.value !== item.note) noteEl.value = item.note;
      }

      function applyFilters() {
        var q = document.getElementById('rv-search').value.trim().toLowerCase();
        var reg = document.getElementById('rv-region').value;
        var cat = document.getElementById('rv-category').value;
        var stFilter = document.getElementById('rv-status').value;

        var visible = 0, reviewed = 0, flagged = 0;
        var regionCounts = {};

        cards.forEach(function (card) {
          var id = card.getAttribute('data-id');
          var item = entryFor(id);
          if (item.status === 'approved' || item.status === 'flagged') reviewed += 1;
          if (item.status === 'flagged') flagged += 1;

          var ok = true;
          if (reg !== 'all' && card.getAttribute('data-region') !== reg) ok = false;
          if (cat !== 'all' && card.getAttribute('data-category') !== cat) ok = false;
          if (stFilter === 'wrist' && card.getAttribute('data-wrist') !== '1') ok = false;
          if ((stFilter === 'pending' || stFilter === 'approved' || stFilter === 'flagged') && item.status !== stFilter) ok = false;
          if (q && (card.getAttribute('data-search') || '').indexOf(q) === -1) ok = false;

          card.classList.toggle('hidden', !ok);
          if (ok) {
            visible += 1;
            var r = card.getAttribute('data-region');
            regionCounts[r] = (regionCounts[r] || 0) + 1;
          }
        });

        sections.forEach(function (sec) {
          var r = sec.getAttribute('data-region-sec');
          var cnt = regionCounts[r] || 0;
          sec.classList.toggle('hidden', cnt === 0);
          var badge = sec.querySelector('.rv-region-count');
          if (badge) badge.textContent = String(cnt);
        });

        document.getElementById('stat-visible').textContent = '顯示 / Showing: ' + visible + ' / ' + cards.length;
        document.getElementById('stat-reviewed').textContent = '已審核 / Reviewed: ' + reviewed + ' / ' + cards.length;
        document.getElementById('stat-flagged').textContent = '需修改 / Flagged: ' + flagged;
      }

      function download(filename, content, mime) {
        var blob = new Blob([content], { type: mime });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      cards.forEach(function (card) {
        updateCardUi(card);
        card.addEventListener('click', function (ev) {
          var btn = ev.target.closest('[data-set-status]');
          if (!btn) return;
          var id = card.getAttribute('data-id');
          var item = entryFor(id);
          item.status = btn.getAttribute('data-set-status');
          reviews[id] = item;
          saveReviews();
          updateCardUi(card);
          applyFilters();
        });
        var noteEl = card.querySelector('.rv-note');
        if (noteEl) {
          noteEl.addEventListener('input', function () {
            var id = card.getAttribute('data-id');
            var item = entryFor(id);
            item.note = noteEl.value;
            reviews[id] = item;
            saveReviews();
          });
        }
      });

      ['rv-search', 'rv-region', 'rv-category', 'rv-status'].forEach(function (id) {
        var el = document.getElementById(id);
        el.addEventListener('input', applyFilters);
        el.addEventListener('change', applyFilters);
      });

      document.getElementById('btn-print').addEventListener('click', function () { window.print(); });

      document.getElementById('btn-export-json').addEventListener('click', function () {
        var payload = {
          version: '${escapeHtml(db.version)}',
          exportedAt: new Date().toISOString(),
          summary: {
            total: META.length,
            approved: META.filter(function (m) { return entryFor(m.id).status === 'approved'; }).length,
            flagged: META.filter(function (m) { return entryFor(m.id).status === 'flagged'; }).length
          },
          items: META.map(function (m) {
            var r = entryFor(m.id);
            return Object.assign({}, m, { status: r.status, note: r.note });
          })
        };
        download('kinera_clinical_review_feedback.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
      });

      document.getElementById('btn-export-md').addEventListener('click', function () {
        var flaggedList = META.filter(function (m) { return entryFor(m.id).status === 'flagged' || entryFor(m.id).note.trim(); });
        var lines = [
          '# Kinera Clinical Review Summary (v${escapeHtml(db.version)})',
          '',
          '- Total exercises: ' + META.length,
          '- Approved: ' + META.filter(function (m) { return entryFor(m.id).status === 'approved'; }).length,
          '- Flagged: ' + META.filter(function (m) { return entryFor(m.id).status === 'flagged'; }).length,
          '',
          '| Code | Exercise (HK / EN) | Status | Note |',
          '| :--- | :--- | :--- | :--- |'
        ];
        (flaggedList.length ? flaggedList : META).forEach(function (m) {
          var r = entryFor(m.id);
          lines.push('| \`' + m.code + '\` | ' + m.nameZh + ' / ' + m.nameEn + ' | ' + r.status + ' | ' + (r.note || '').replace(/\\|/g, '/') + ' |');
        });
        download('kinera_clinical_review_summary.md', lines.join('\\n') + '\\n', 'text/markdown;charset=utf-8');
      });

      document.getElementById('btn-reset-review').addEventListener('click', function () {
        reviews = {};
        saveReviews();
        cards.forEach(updateCardUi);
        applyFilters();
      });

      applyFilters();
    })();
  </script>
</body>
</html>
`;
}
