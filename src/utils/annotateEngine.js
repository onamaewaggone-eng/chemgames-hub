// Máy vẽ cho Bút giảng bài: hai lớp canvas, vẽ theo khung hình, không đi qua state của React.
// base: các nét đã xong. live: nét dạ quang đang vẽ, đuôi bút, vệt laser, spotlight.
const LASER_TTL = 700;
const EMIT_MS = 35;
const HIGHLIGHT_ALPHA = 0.32;
const SPOT_FILL = 'rgba(15, 23, 42, 0.65)';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round5 = v => Math.round(clamp(v, 0, 1) * 1e5) / 1e5;
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: (a.w + b.w) / 2 });

// Bộ lọc One Euro: tay chậm thì khử rung mạnh, tay nhanh thì bám sát con trỏ.
function createFilter(minCutoff = 3, beta = 0.03) {
  let last = null;
  const alpha = (cutoff, dt) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));
  return (x, y, t) => {
    if (!last) { last = { x, y, rx: x, ry: y, t, speed: 0 }; return last; }
    const dt = clamp((t - last.t) / 1000, 0.001, 0.1);
    const raw = Math.hypot(x - last.rx, y - last.ry) / dt;
    const speed = last.speed + (raw - last.speed) * alpha(4, dt);
    const a = alpha(minCutoff + beta * speed, dt);
    last = { x: last.x + (x - last.x) * a, y: last.y + (y - last.y) * a, rx: x, ry: y, t, speed };
    return last;
  };
}

function strokeCurve(ctx, a, c, b) {
  const steps = clamp(Math.ceil((Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y)) / 3), 1, 40);
  let px = a.x, py = a.y;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps, u = 1 - t;
    const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y;
    ctx.lineWidth = Math.max(0.5, a.w + (b.w - a.w) * t);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    px = x; py = y;
  }
}

// Vẽ phần đường cong ứng với điểm thứ i. Gọi lần lượt từng i cho ra đúng nét như khi vẽ lại cả nét.
function curveAt(ctx, p, i) {
  if (i < 1) return;
  const end = mid(p[i - 1], p[i]);
  if (i === 1) strokeCurve(ctx, p[0], mid(p[0], end), end);
  else strokeCurve(ctx, mid(p[i - 2], p[i - 1]), p[i - 1], end);
}

function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

function prepare(ctx, color) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = 1;
}

function drawPen(ctx, p, color) {
  prepare(ctx, color);
  if (p.length === 1) { dot(ctx, p[0].x, p[0].y, Math.max(1.5, p[0].w / 2)); return; }
  for (let i = 1; i < p.length; i += 1) curveAt(ctx, p, i);
  const n = p.length - 1, m = mid(p[n - 1], p[n]);
  strokeCurve(ctx, m, mid(m, p[n]), p[n]);
}

// Dạ quang phải là MỘT đường duy nhất, nếu không chỗ nối sẽ đậm lốm đốm.
function drawHighlight(ctx, p, color, width) {
  prepare(ctx, color);
  ctx.globalAlpha = HIGHLIGHT_ALPHA; ctx.lineWidth = width;
  if (p.length === 1) dot(ctx, p[0].x, p[0].y, width / 2);
  else {
    ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i += 1) { const m = mid(p[i], p[i + 1]); ctx.quadraticCurveTo(p[i].x, p[i].y, m.x, m.y); }
    ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function createAnnotateEngine({ base, live, onLaser, onSpotlight }) {
  const bctx = base?.getContext?.('2d') || null;
  const lctx = live?.getContext?.('2d') || null;
  let W = 1, H = 1, left = 0, top = 0, strokes = [], frame = 0;
  let stroke = null, laser = null, spot = null;
  const remotes = new Map();
  let emitAt = 0, emitPending = null;

  const now = () => performance.now();
  const wake = () => { if (!frame && lctx) frame = requestAnimationFrame(tick); };
  const local = e => ({ x: e.clientX - left, y: e.clientY - top });
  const norm = p => [round5(p.x / W), round5(p.y / H)];
  const samples = e => { const s = e.getCoalescedEvents?.(); return s && s.length ? s : [e]; };

  function redrawBase() {
    if (!bctx) return;
    bctx.clearRect(0, 0, W, H);
    for (const s of strokes) {
      if (!s?.points?.length) continue;
      const width = Number(s.width) || 2.5;
      const w = Array.isArray(s.meta?.w) && s.meta.w.length === s.points.length ? s.meta.w : null;
      const p = s.points.map(([x, y], i) => ({ x: x * W, y: y * H, w: width * (w ? w[i] / 100 : 1) }));
      if (s.type === 'highlight') drawHighlight(bctx, p, s.color, width); else drawPen(bctx, p, s.color);
    }
    if (stroke?.type === 'pen') { prepare(bctx, stroke.color); for (let i = 1; i < stroke.p.length; i += 1) curveAt(bctx, stroke.p, i); }
  }

  function resize() {
    if (!base || !live) return;
    const r = base.getBoundingClientRect();
    left = r.left; top = r.top;
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    W = w; H = h;
    if (base.width === pw && base.height === ph) return;
    for (const [c, ctx] of [[base, bctx], [live, lctx]]) { c.width = pw; c.height = ph; ctx?.setTransform(pw / w, 0, 0, ph / h, 0, 0); }
    redrawBase(); wake();
  }

  function addPoint(s, e) {
    const q = local(e), f = s.filter(q.x, q.y, e.timeStamp);
    s.raw = q;
    const last = s.p[s.p.length - 1];
    if (last && Math.hypot(f.x - last.x, f.y - last.y) < 1.2) return;
    const k = e.pointerType === 'pen' && e.pressure > 0 ? 0.55 + e.pressure * 0.8 : clamp(1.12 - f.speed / 4500, 0.62, 1.12);
    s.k += (k - s.k) * 0.18;
    s.p.push({ x: f.x, y: f.y, w: s.width * (s.type === 'pen' ? s.k : 1) });
    if (s.type === 'pen' && bctx) { prepare(bctx, s.color); curveAt(bctx, s.p, s.p.length - 1); }
  }

  function drawTrail(ctx, tr, t) {
    const p = tr.p;
    while (p.length && t - p[0].t > LASER_TTL) p.shift();
    if (p.length > 1) {
      const width = q => tr.width * Math.pow(Math.max(0, 1 - (t - q.t) / LASER_TTL), 0.75);
      prepare(ctx, tr.color);
      p[0].w = width(p[0]);
      for (let i = 1; i < p.length; i += 1) { p[i].w = width(p[i]); curveAt(ctx, p, i); }
      const n = p.length - 1, m = mid(p[n - 1], p[n]);
      strokeCurve(ctx, m, mid(m, p[n]), p[n]);
    }
    if (tr.head && tr.alpha > 0) {
      prepare(ctx, tr.color);
      ctx.globalAlpha = tr.alpha * 0.28; dot(ctx, tr.head.x, tr.head.y, tr.radius * 1.55);
      ctx.globalAlpha = tr.alpha; dot(ctx, tr.head.x, tr.head.y, tr.radius);
      ctx.fillStyle = '#FFFFFF'; dot(ctx, tr.head.x, tr.head.y, Math.max(2, tr.radius * 0.36));
      ctx.globalAlpha = 1;
    }
  }

  function flush(t) {
    if (!emitPending || t - emitAt < EMIT_MS) return;
    emitAt = t; const f = emitPending; emitPending = null; f();
  }

  function tick() {
    frame = 0;
    const t = now();
    let again = false;
    lctx.clearRect(0, 0, W, H);
    if (spot) {
      if (spot.to) {
        const k = 1 - Math.exp(-Math.max(1, t - spot.at) / 45);
        spot.x += (spot.to.x - spot.x) * k; spot.y += (spot.to.y - spot.y) * k; spot.at = t;
        again = Math.hypot(spot.to.x - spot.x, spot.to.y - spot.y) > 0.3;
      }
      lctx.fillStyle = SPOT_FILL;
      lctx.beginPath(); lctx.rect(0, 0, W, H); lctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2); lctx.fill('evenodd');
      lctx.strokeStyle = 'rgba(245, 158, 11, 0.85)'; lctx.lineWidth = 2.5;
      lctx.beginPath(); lctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2); lctx.stroke();
    }
    if (stroke?.p.length) {
      const p = stroke.p, n = p.length - 1;
      if (stroke.type === 'highlight') drawHighlight(lctx, [...p, { ...stroke.raw, w: 0 }], stroke.color, stroke.width);
      else {
        prepare(lctx, stroke.color);
        const a = n ? mid(p[n - 1], p[n]) : p[0];
        strokeCurve(lctx, a, p[n], { ...stroke.raw, w: p[n].w });
      }
    }
    if (laser) { drawTrail(lctx, laser, t); if (laser.p.length) again = true; }
    for (const [id, r] of remotes) {
      const k = 1 - Math.exp(-Math.max(1, t - r.at) / 30);
      r.at = t;
      r.mid = { x: r.mid.x + (r.to.x - r.mid.x) * k, y: r.mid.y + (r.to.y - r.mid.y) * k };
      r.head = { x: r.head.x + (r.mid.x - r.head.x) * k, y: r.head.y + (r.mid.y - r.head.y) * k };
      const last = r.p[r.p.length - 1];
      if (!last || Math.hypot(last.x - r.head.x, last.y - r.head.y) > 1.2) r.p.push({ ...r.head, t });
      r.alpha = clamp((1600 - (t - r.seen)) / 400, 0, 1);
      drawTrail(lctx, r, t);
      if (r.alpha <= 0) remotes.delete(id); else again = true;
    }
    flush(t);
    if (emitPending) again = true;
    if (again) wake();
  }

  return {
    resize,
    // Gọi khi danh sách nét của câu hiện tại đổi. Không gọi trong lúc di chuột.
    setStrokes(list) { strokes = Array.isArray(list) ? list : []; redrawBase(); },
    start(type, { color, width }, e) {
      resize();
      stroke = { type, color, width, filter: createFilter(), p: [], k: 0.9, raw: null };
      addPoint(stroke, e); wake();
    },
    move(e) { if (!stroke) return; for (const s of samples(e)) addPoint(stroke, s); wake(); },
    // Trả về dữ liệu để đưa vào sự kiện nét vẽ. meta.w là bề dày từng điểm, tính theo phần trăm width.
    end() {
      const s = stroke; stroke = null; wake();
      if (!s?.p.length) return null;
      const last = s.p[s.p.length - 1];
      if (Math.hypot(s.raw.x - last.x, s.raw.y - last.y) > 0.8) s.p.push({ ...s.raw, w: last.w });
      return { points: s.p.map(norm), meta: { w: s.p.map(q => Math.round(q.w / s.width * 100)) } };
    },
    cancel() { stroke = null; redrawBase(); wake(); },
    laserMove(e, { color, width, radius }) {
      if (!laser) { resize(); laser = { p: [], filter: createFilter(6, 0.05) }; }
      Object.assign(laser, { color, width, radius, alpha: e.pointerType === 'mouse' ? 0 : 1 });
      const t0 = now(), evs = samples(e), end = evs[evs.length - 1].timeStamp;
      for (const s of evs) {
        const q = local(s), f = laser.filter(q.x, q.y, s.timeStamp), last = laser.p[laser.p.length - 1];
        laser.head = q;
        if (!last || Math.hypot(f.x - last.x, f.y - last.y) > 1.2) laser.p.push({ x: f.x, y: f.y, t: t0 - (end - s.timeStamp) });
      }
      const pts = [...laser.p.slice(-11).map(norm), norm(laser.head)];
      emitPending = () => onLaser?.(pts);
      wake();
    },
    // Nhấc tay hoặc chuột rời trang: đầu laser tắt ngay, vệt tự mờ nốt.
    laserEnd() { if (laser) { laser.alpha = 0; laser.filter = createFilter(6, 0.05); } wake(); },
    laserOff() { laser = null; emitPending = null; wake(); },
    // Laser từ máy khác: mỗi lần nhận chỉ đổi đích đến, đầu laser tự trượt tới đích.
    remoteLaser(ev, { width, radius } = {}) {
      const n = ev?.points?.[ev.points.length - 1] || (ev?.meta?.nx != null ? [ev.meta.nx, ev.meta.ny] : null);
      if (!n) return;
      const id = ev.senderId || ev.strokeId || 'x', to = { x: n[0] * W, y: n[1] * H }, t = now();
      const r = remotes.get(id) || { p: [], head: to, mid: to, at: t };
      Object.assign(r, { to, seen: t, color: ev.color || '#E84A27', width: width || ev.width || 6, radius: radius || ev.meta?.laserRadius || 11 });
      remotes.set(id, r); wake();
    },
    spotlight(e, radius = 96) {
      if (!e) { spot = null; emitPending = null; onSpotlight?.(null); wake(); return; }
      if (!spot) resize();
      spot = { ...local(e), r: radius, to: null, at: now() };
      const n = norm(spot);
      emitPending = () => onSpotlight?.(n);
      wake();
    },
    remoteSpotlight(pt, radius = 96) {
      if (!pt) { spot = null; wake(); return; }
      const to = { x: pt[0] * W, y: pt[1] * H };
      spot = spot ? { ...spot, to, r: radius } : { ...to, to, r: radius, at: now() };
      wake();
    },
    // Các điểm tẩy đi qua kể từ lần trước, cách nhau tối đa 6 px, để tẩy nhanh không lọt nét.
    erasePath(e, prev) {
      const out = []; let a = prev || local(e);
      for (const s of samples(e)) {
        const b = local(s), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
        for (let i = 1; i <= n; i += 1) out.push(norm({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }));
        a = b;
      }
      return { points: out, last: a };
    },
    destroy() { if (frame) cancelAnimationFrame(frame); frame = 0; remotes.clear(); stroke = laser = spot = null; }
  };
}

// Con trỏ do hệ điều hành vẽ nên luôn bám tay, kể cả khi trang đang bận.
export function annotateCursor(tool, { color = '#DC2626', width = 5, radius = 11 } = {}) {
  const css = (w, h, x, y, body, spare) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}") ${x} ${y}, ${spare}`;
  if (tool === 'laser') {
    const c = Math.ceil(radius * 1.55) + 1, d = c * 2;
    return css(d, d, c, c, `<circle cx="${c}" cy="${c}" r="${radius * 1.55}" fill="${color}" opacity=".28"/><circle cx="${c}" cy="${c}" r="${radius}" fill="${color}"/><circle cx="${c}" cy="${c}" r="${Math.max(2, radius * 0.36)}" fill="#fff"/>`, 'pointer');
  }
  if (tool === 'pen') {
    return css(32, 32, 3, 29, `<g stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M3 29 6 20 22 4l6 6L12 26Z"/></g><path d="M6 20 22 4l6 6L12 26Z" fill="${color}" stroke="#1B263B" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 29 6 20l6 6Z" fill="#FDE7C7" stroke="#1B263B" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 29 4.3 25.2 6.8 27.7Z" fill="#1B263B"/>`, 'default');
  }
  if (tool === 'highlight') {
    const w = clamp(width, 12, 40), h = w + 4, c = h / 2;
    return css(h, h, c, c, `<circle cx="${c}" cy="${c}" r="${w / 2}" fill="${color}" fill-opacity=".45" stroke="#fff" stroke-width="3"/><circle cx="${c}" cy="${c}" r="${w / 2}" fill="none" stroke="${color}" stroke-width="1.5"/>`, 'default');
  }
  if (tool === 'erase') {
    return css(32, 32, 8, 25, `<path d="M4 20 18 6l9 9-13 13H9L4 23Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M4 21.5 18 6l9 9-13 13H9Z" fill="#F9A8D4" stroke="#1B263B" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 21.5 10.5 14.5l9 8.5L14 28H9Z" fill="#fff" stroke="#1B263B" stroke-width="1.5" stroke-linejoin="round"/>`, 'default');
  }
  return 'none';
}
