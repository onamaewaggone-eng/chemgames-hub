// ==================== ENGINE TOÁN HỌC 3D XOAY 360° (3 TRỤC X–Y–Z) & TRÌNH CHIẾU TỪNG BƯỚC ====================

export const MIN_3D_ZOOM = 0.45;
export const MAX_3D_ZOOM = 2.6;

export function clamp3DZoom(zoom = 1) {
  const z = Number(zoom);
  if (!Number.isFinite(z)) return 1;
  return Math.max(MIN_3D_ZOOM, Math.min(MAX_3D_ZOOM, Math.round(z * 1000) / 1000));
}

/**
 * Phép quay trực giao 3 trục Euler (Rx -> Ry -> Rz) bảo toàn độ dài liên kết & góc liên kết 3D.
 */
export function rotatePoint3D(pos = [0, 0, 0], { rotX = 0, rotY = 0, rotZ = 0 } = {}) {
  const x0 = Number(pos[0]) || 0;
  const y0 = Number(pos[1]) || 0;
  const z0 = Number(pos[2]) || 0;

  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cz = Math.cos(rotZ);
  const sz = Math.sin(rotZ);

  // Quay quanh Ox
  const y1 = y0 * cx - z0 * sx;
  const z1 = y0 * sx + z0 * cx;
  const x1 = x0;

  // Quay quanh Oy
  const x2 = x1 * cy + z1 * sy;
  const z2 = -x1 * sy + z1 * cy;
  const y2 = y1;

  // Quay quanh Oz
  const x3 = x2 * cz - y2 * sz;
  const y3 = x2 * sz + y2 * cz;
  const z3 = z2;

  return [x3, y3, z3];
}

/**
 * Phép chiếu phối cảnh 3D -> màn hình 2D kèm hệ số độ sâu (depth z-buffer) & tỉ lệ bán kính.
 */
export function projectPoint3D(
  pos = [0, 0, 0],
  { rotX = 0.38, rotY = -0.52, rotZ = 0, zoom = 1, width = 640, height = 420, fov = 6.2 } = {},
) {
  const safeW = Math.max(80, Number(width) || 640);
  const safeH = Math.max(80, Number(height) || 420);
  const safeZoom = clamp3DZoom(zoom);

  const [rx, ry, rz] = rotatePoint3D(pos, { rotX, rotY, rotZ });
  const denom = Math.max(1.4, fov - rz);
  const persp = fov / denom;
  const unitPx = Math.min(safeW, safeH) * 0.175 * safeZoom * persp;

  return {
    sx: safeW / 2 + rx * unitPx,
    sy: safeH / 2 - ry * unitPx,
    rx,
    ry,
    rz,
    depth: rz,
    scale: persp * safeZoom,
    unitPx,
  };
}

/**
 * Sắp xếp các phần tử 3D từ xa đến gần (Painter's Algorithm) để vật gần che khuất vật xa tự nhiên.
 */
export function sortPrimitivesByDepth(items = []) {
  return [...items].sort((a, b) => (a.depth || 0) - (b.depth || 0));
}

/**
 * Hit-test tìm nguyên tử gần vị trí click/chạm nhất (ưu tiên nguyên tử nằm phía trước camera).
 */
export function hitTestProjectedAtoms(projectedAtoms = [], localX = 0, localY = 0) {
  if (!Array.isArray(projectedAtoms) || projectedAtoms.length === 0) return null;
  const frontFirst = [...projectedAtoms].sort((a, b) => (b.depth || 0) - (a.depth || 0));
  for (const entry of frontFirst) {
    const hitR = Math.max(13, (entry.pixelRadius || 14) * 1.22);
    if (Math.hypot(localX - entry.sx, localY - entry.sy) <= hitR) {
      return entry;
    }
  }
  return null;
}

/**
 * Nội suy liên tục từ các AO thuần khiết (0%) sang các AO lai hóa sp / sp² / sp³ (100%).
 */
export function interpolateHybridOrbitals(hybType = 'sp3', morphPct = 100) {
  const t = Math.max(0, Math.min(1, (Number(morphPct) || 0) / 100));

  const targetDirs =
    hybType === 'sp'
      ? [
          [-1, 0, 0],
          [1, 0, 0],
        ]
      : hybType === 'sp2'
        ? [
            [0, 1, 0],
            [-0.866, -0.5, 0],
            [0.866, -0.5, 0],
          ]
        : [
            [0, 1, 0],
            [0.943, -0.333, 0],
            [-0.471, -0.333, 0.816],
            [-0.471, -0.333, -0.816],
          ];

  const basePDirs = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];

  const hybridLobes = targetDirs.map((dir, i) => {
    const initDir = basePDirs[i % basePDirs.length];
    const ix = initDir[0] * (1 - t) + dir[0] * t;
    const iy = initDir[1] * (1 - t) + dir[1] * t;
    const iz = initDir[2] * (1 - t) + dir[2] * t;
    const norm = Math.hypot(ix, iy, iz) || 1;
    return {
      dir: [ix / norm, iy / norm, iz / norm],
      frontScale: 0.95 + 0.52 * t,
      backScale: 0.95 * (1 - 0.72 * t),
      color: t > 0.15 ? '#0B8F63' : '#3B78E7',
      strokeColor: t > 0.15 ? '#0B7A55' : '#1D4ED8',
      label: `${hybType === 'sp2' ? 'sp²' : hybType === 'sp3' ? 'sp³' : 'sp'} #${i + 1}`,
      isUnhybridizedP: false,
      piKind: null,
    };
  });

  const unhybridized = [];
  if (hybType === 'sp') {
    unhybridized.push(
      { dir: [0, 1, 0], frontScale: 1.08, backScale: 1.08, color: '#3B78E7', strokeColor: '#1D4ED8', label: 'AO p_y thuần (tạo π₁)', isUnhybridizedP: true, piKind: 'pi1' },
      { dir: [0, 0, 1], frontScale: 1.08, backScale: 1.08, color: '#E8743B', strokeColor: '#B4481A', label: 'AO p_z thuần (tạo π₂)', isUnhybridizedP: true, piKind: 'pi2' },
    );
  } else if (hybType === 'sp2') {
    unhybridized.push(
      { dir: [0, 1, 0], frontScale: 1.12, backScale: 1.12, color: '#3B78E7', strokeColor: '#1D4ED8', label: 'AO p_y thuần (tạo π₁)', isUnhybridizedP: true, piKind: 'pi1' },
    );
  }

  return {
    morphRatio: t,
    sSphereWeight: Math.max(0, 1 - t * 1.15),
    hybridLobes,
    unhybridized,
  };
}

/**
 * Tính tập điểm cung tròn góc liên kết trong không gian 3D giữa 2 nhánh liên kết xuất phát từ tâm center.
 */
export function computeBondAngleArc3D(
  vecA = [-1, 0, 0],
  vecB = [1, 0, 0],
  { center = [0, 0, 0], radius = 0.72, segments = 18 } = {},
) {
  const ax = (Number(vecA[0]) || 0) - (Number(center[0]) || 0);
  const ay = (Number(vecA[1]) || 0) - (Number(center[1]) || 0);
  const az = (Number(vecA[2]) || 0) - (Number(center[2]) || 0);
  const bx = (Number(vecB[0]) || 0) - (Number(center[0]) || 0);
  const by = (Number(vecB[1]) || 0) - (Number(center[1]) || 0);
  const bz = (Number(vecB[2]) || 0) - (Number(center[2]) || 0);

  const lenA = Math.hypot(ax, ay, az) || 1;
  const lenB = Math.hypot(bx, by, bz) || 1;
  const uA = [ax / lenA, ay / lenA, az / lenA];
  const uB = [bx / lenB, by / lenB, bz / lenB];

  const dot = Math.max(-1, Math.min(1, uA[0] * uB[0] + uA[1] * uB[1] + uA[2] * uB[2]));
  const theta = Math.acos(dot);
  const degrees = Math.round((theta * 1800) / Math.PI) / 10;

  // Nếu góc ~180° (2 vectơ ngược chiều thẳng hàng), chọn vectơ vuông góc ổn định để dựng cung bán nguyệt
  let perp = null;
  if (Math.sin(theta) < 1e-3) {
    perp = Math.abs(uA[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
  } else {
    const rawPerp = [
      uB[0] - dot * uA[0],
      uB[1] - dot * uA[1],
      uB[2] - dot * uA[2],
    ];
    const pLen = Math.hypot(...rawPerp) || 1;
    perp = [rawPerp[0] / pLen, rawPerp[1] / pLen, rawPerp[2] / pLen];
  }

  const steps = Math.max(4, segments);
  const arcPoints3D = [];
  for (let i = 0; i <= steps; i += 1) {
    const ang = (i / steps) * theta;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    arcPoints3D.push([
      center[0] + (uA[0] * ca + perp[0] * sa) * radius,
      center[1] + (uA[1] * ca + perp[1] * sa) * radius,
      center[2] + (uA[2] * ca + perp[2] * sa) * radius,
    ]);
  }

  const midAng = theta / 2;
  const midPoint3D = [
    center[0] + (uA[0] * Math.cos(midAng) + perp[0] * Math.sin(midAng)) * (radius * 1.32),
    center[1] + (uA[1] * Math.cos(midAng) + perp[1] * Math.sin(midAng)) * (radius * 1.32),
    center[2] + (uA[2] * Math.cos(midAng) + perp[2] * Math.sin(midAng)) * (radius * 1.32),
  ];

  return {
    arcPoints3D,
    midPoint3D,
    degrees,
  };
}

/**
 * Tính khoảng cách liên nhân và mức độ xen phủ σ / π theo thanh trượt tiến lại gần (0% -> 100%).
 */
export function computeOverlapState(overlapKind = 'ss', approachPct = 85) {
  const t = Math.max(0, Math.min(1, (Number(approachPct) || 0) / 100));
  const halfDist = 1.95 - t * 1.18; // thu hẹp từ 3.9 Å về 1.54 Å
  const sigmaStrength = t <= 0.3 ? 0 : Math.min(1, (t - 0.3) / 0.7);
  const piCount = overlapKind === 'triple' ? 2 : overlapKind === 'double' ? 1 : 0;
  const piStrength = piCount > 0 ? Math.pow(sigmaStrength, 1.25) : 0;

  return {
    approachRatio: t,
    halfDist: Math.round(halfDist * 1000) / 1000,
    separation: Math.round(halfDist * 2 * 1000) / 1000,
    sigmaStrength: Math.round(sigmaStrength * 1000) / 1000,
    piStrength: Math.round(piStrength * 1000) / 1000,
    piCount,
  };
}

function getFormulaLabel(entry) {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    return String(entry.f || entry.formula || entry.text || entry.name || '');
  }
  return entry == null ? '' : String(entry);
}

function formatReactionEquationFromItem(item) {
  if (item?.equation) return String(item.equation);
  if (Array.isArray(item?.reactants) && Array.isArray(item?.products)) {
    const coeffs = Array.isArray(item.answerCoeffs) ? item.answerCoeffs : [];
    const rLen = item.reactants.length;
    const left = item.reactants
      .map((f, i) => `${coeffs[i] && coeffs[i] > 1 ? coeffs[i] : ''}${getFormulaLabel(f)}`)
      .join(' + ');
    const right = item.products
      .map((f, j) => `${coeffs[rLen + j] && coeffs[rLen + j] > 1 ? coeffs[rLen + j] : ''}${getFormulaLabel(f)}`)
      .join(' + ');
    return `${left} → ${right}`;
  }
  return '';
}

function resolveReadableAnswer(item) {
  if (!item || typeof item !== 'object') return '';

  if (Array.isArray(item.options) && Number.isInteger(item.ans) && item.options[item.ans] !== undefined) {
    return String(item.options[item.ans]);
  }
  if (Array.isArray(item.options) && Number.isInteger(item.correctIndex) && item.options[item.correctIndex] !== undefined) {
    return String(item.options[item.correctIndex]);
  }
  if (Array.isArray(item.statements) && item.statements.length > 0) {
    return item.statements.map((st) => `${String(st.id || '').toUpperCase()}: ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' · ');
  }
  if (Array.isArray(item.answerCoeffs) && Array.isArray(item.reactants) && Array.isArray(item.products)) {
    return `${formatReactionEquationFromItem(item)} (Hệ số: ${item.answerCoeffs.join(' : ')})`;
  }
  if (item.correctReagent) {
    return `Thuốc thử chuẩn: ${item.correctReagent}`;
  }
  if (item.correctShift) {
    const mapShift = { forward: 'Chiều thuận (→)', reverse: 'Chiều nghịch (←)', none: 'Không chuyển dịch' };
    return mapShift[item.correctShift] || String(item.correctShift);
  }
  if (item.configText) {
    return `Cấu hình e: ${item.configText}${item.unpairedE !== undefined ? ` (${item.unpairedE} e độc thân)` : ''}`;
  }
  if (Array.isArray(item.answer)) {
    return item.answer.join(' → ');
  }
  if (item.answer !== undefined && item.answer !== null && String(item.answer).trim() !== '') {
    return `${item.answer}${item.unit ? ` ${item.unit}` : ''}`;
  }
  if (item.substanceName && item.formula) {
    return `${item.substanceName} (${item.formula})`;
  }
  if (item.name && item.formula) {
    return `${item.name} (${item.formula})`;
  }
  if (item.name) {
    return String(item.name);
  }
  if (item.formula) {
    return String(item.formula);
  }
  return String(item.title || 'Xem chi tiết bản chất bên dưới');
}

/**
 * Chuẩn hóa nội dung 3 bước trình chiếu bài giảng 1-1 cho toàn bộ 1.079 học liệu (0 LaTeX, 100% Unicode KNTT).
 */
export function extractStepByStepReveal(item) {
  if (!item || typeof item !== 'object') {
    return {
      step1Prompt: '',
      step2Hints: [],
      step2Equation: '',
      step3Answer: '',
      step3Core: '',
    };
  }

  const step1Prompt = String(
    item.question ||
      item.q ||
      item.prompt ||
      (Array.isArray(item.reactants)
        ? `Cân bằng phương trình: ${item.reactants.map(getFormulaLabel).join(' + ')} → ${(item.products || []).map(getFormulaLabel).join(' + ')}`
        : '') ||
      item.equation ||
      item.desc ||
      item.title ||
      '',
  );

  const rawHints = Array.isArray(item.stepByStepHint)
    ? item.stepByStepHint
    : item.stepByStepHint
      ? [String(item.stepByStepHint)]
      : Array.isArray(item.steps)
        ? item.steps.map((s) => (typeof s === 'string' ? s : s?.label || s?.text || '')).filter(Boolean)
        : [];

  const step2Equation = item.equation ? String(item.equation) : '';

  return {
    step1Prompt,
    step2Hints: rawHints.map(String),
    step2Equation,
    step3Answer: resolveReadableAnswer(item),
    step3Core: String(item.coreExplanation || ''),
    knttStandardNote: 'Chuẩn SGK KNTT: Danh pháp IUPAC tiếng Anh · đkc 25 °C, 1 bar (24,79 L/mol) · ΔᵣH°₂₉₈',
  };
}
