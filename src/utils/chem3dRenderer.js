// ==================== BỘ VẼ 3D CANVAS 2D ĐỒNG BỘ (NỀN SÁNG · AUTO-FIT · KHÔNG SHADOWBLUR) ====================
// Chuyển thể trực tiếp từ ve3D trong hinh-mau.html và mở rộng tương thích toàn bộ thư viện 3D lớp 8–12.
import {
  ATOM_PALETTE,
  CHEM_INK,
  HALOGEN_PALETTE,
  LUC,
  ORBITAL_LOBE_PALETTE,
  RAD,
  getAtomRadius3D,
  getAtomStyle,
} from '../config/chemVisualPalette';
import {
  clamp3DZoom,
  computeBondAngleArc3D,
  computeOverlapState,
  interpolateHybridOrbitals,
} from './chem3dEngine';

const FONT_FAMILY = '"Inter Variable", Inter, system-ui, sans-serif';

/**
 * Tính các mức năng lượng (tọa độ Y trên canvas, Y nhỏ = năng lượng cao hơn) cho giản đồ enthalpy.
 * Bảo đảm bất biến hóa học: peak(không xúc tác) > peak(có xúc tác) > max(chất đầu, sản phẩm).
 */
export function computeEnthalpyCurveProfile({ isExo = true, sliderVal, topY = 48, baseY = 260 } = {}) {
  const span = Math.max(120, baseY - topY);
  let effectiveExo = isExo;
  let reactY;
  let prodY;

  if (Number.isFinite(sliderVal)) {
    const s = Math.max(0, Math.min(100, Number(sliderVal)));
    if (s <= 50) {
      const t = s / 50;
      effectiveExo = true;
      reactY = topY + span * (0.42 + 0.05 * t);
      prodY = baseY - span * (0.14 + 0.10 * t);
    } else {
      const t = (s - 50) / 50;
      effectiveExo = false;
      reactY = baseY - span * (0.24 - 0.10 * t);
      prodY = topY + span * (0.48 - 0.06 * t);
    }
  } else {
    reactY = isExo ? topY + span * 0.44 : baseY - span * 0.18;
    prodY = isExo ? baseY - span * 0.18 : topY + span * 0.44;
  }

  const highestEndpointY = Math.min(reactY, prodY);
  const peakNoCatY = Math.min(highestEndpointY - span * 0.28, topY + span * 0.08);
  const peakCatY = peakNoCatY + (highestEndpointY - peakNoCatY) * 0.48;
  return {
    isExo: effectiveExo,
    reactY,
    prodY,
    peakNoCatY,
    peakCatY,
    // Giá trị năng lượng tương đối (dương đi lên) để kiểm thử dễ đọc
    energyReact: baseY - reactY,
    energyProd: baseY - prodY,
    energyPeakNoCat: baseY - peakNoCatY,
    energyPeakCat: baseY - peakCatY,
  };
}

/**
 * Xác định trạng thái bật mặc định của nút "Trục x, y, z" theo mục 2.1:
 * Mặc định bật ở mẫu orbital, lai hóa có mây π, sp, sp² và xen phủ; tắt ở các mẫu còn lại.
 */
export function shouldDefaultShowAxes(model) {
  if (!model || typeof model !== 'object') return false;
  if (typeof model.defaultShowAxes === 'boolean') return model.defaultShowAxes;
  if (model.truc) return true;
  if (model.renderKind === 'atomic_orbital' || model.renderKind === 'orbital_overlap') return true;
  if (model.renderKind === 'hybridization') {
    return Boolean(
      model.hybType === 'sp' ||
        model.hybType === 'sp2' ||
        model.hasPi1 ||
        model.hasPi2 ||
        model.hasAromaticPi,
    );
  }
  return false;
}

/**
 * Góc nhìn ban đầu tối ưu để phân tử thẳng nằm ngang (không nhìn dọc trục) và thấy rõ hình khối.
 */
export function getInitialCameraForModel(model) {
  if (model?.defaultCamera) {
    return {
      rotX: model.defaultCamera.rotX ?? 0.22,
      rotY: model.defaultCamera.rotY ?? 0.48,
      rotZ: model.defaultCamera.rotZ ?? 0,
      zoom: model.defaultCamera.zoom ?? 1,
    };
  }
  if (model?.id === 'hbond_h2o_network') {
    return { rotX: 0.4, rotY: 2.75, rotZ: 0, zoom: 1.2 };
  }
  const axesOn = shouldDefaultShowAxes(model);
  if (axesOn) return { rotX: 0.35, rotY: -0.6, rotZ: 0, zoom: 1 };
  if (model?.id === 'mol_nacl_lattice' || model?.renderKind === 'metallic_lattice') {
    return { rotX: 0.32, rotY: 0.55, rotZ: 0, zoom: 1 };
  }
  return { rotX: 0.22, rotY: 0.48, rotZ: 0, zoom: 1 };
}

/**
 * Vẽ chữ có chỉ số dưới thật trên canvas (vd: p_z -> p + z nhỏ hạ thấp, 3p_x, E_a, Δ_rH).
 */
export function drawCanvasSubscriptText(
  ctx,
  text,
  x,
  y,
  { fontSize = 14, fontWeight = 700, fill = CHEM_INK.navy, align = 'center', italic = false } = {},
) {
  const str = String(text || '');
  const tokenRe = /([1-7]?p)_([xyz])|([EΔ])_([afrb])/g;
  const parts = [];
  let last = 0;
  let m;
  while ((m = tokenRe.exec(str)) !== null) {
    if (m.index > last) parts.push({ t: str.slice(last, m.index), sub: false });
    if (m[1]) {
      parts.push({ t: m[1], sub: false });
      parts.push({ t: m[2], sub: true });
    } else if (m[3]) {
      parts.push({ t: m[3], sub: false });
      parts.push({ t: m[4], sub: true });
    }
    last = tokenRe.lastIndex;
  }
  if (last < str.length) parts.push({ t: str.slice(last), sub: false });

  const mainFont = `${italic ? 'italic ' : ''}${fontWeight} ${fontSize}px ${FONT_FAMILY}`;
  const subSize = Math.max(9, Math.round(fontSize * 0.72));
  const subFont = `${italic ? 'italic ' : ''}${fontWeight} ${subSize}px ${FONT_FAMILY}`;

  ctx.save();
  ctx.fillStyle = fill;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  let totalW = 0;
  const measured = parts.map((p) => {
    ctx.font = p.sub ? subFont : mainFont;
    const w = ctx.measureText(p.t).width;
    totalW += w;
    return { ...p, w };
  });

  let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
  for (const seg of measured) {
    ctx.font = seg.sub ? subFont : mainFont;
    ctx.fillText(seg.t, curX, seg.sub ? y + fontSize * 0.24 : y);
    curX += seg.w;
  }
  ctx.restore();
}

function getAtomPos(atom) {
  if (Array.isArray(atom)) return [atom[1] || 0, atom[2] || 0, atom[3] || 0];
  return atom?.pos || [0, 0, 0];
}

function getAtomEl(atom) {
  if (Array.isArray(atom)) return atom[0] || 'C';
  return atom?.el || 'C';
}

function getAtomRad(atom) {
  if (Array.isArray(atom)) return atom[4] || getAtomRadius3D(atom[0]);
  if (Number.isFinite(atom?.r)) return atom.r;
  return getAtomRadius3D(atom?.el);
}

function getAtomLabel(atom) {
  if (Array.isArray(atom)) return atom[5] !== undefined ? atom[5] : atom[0];
  if (atom?.label !== undefined) return atom.label;
  return atom?.el || '';
}

function rotateXYZ([x, y, z], rotX, rotY, rotZ = 0) {
  // Khớp với ve3D của hinh-mau.html (quay Y rồi X, thêm Z tùy chọn)
  const X1 = x * Math.cos(rotY) + z * Math.sin(rotY);
  const Z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
  const Y2 = y * Math.cos(rotX) - Z1 * Math.sin(rotX);
  const Z2 = y * Math.sin(rotX) + Z1 * Math.cos(rotX);
  if (!rotZ) return [X1, Y2, Z2];
  const cz = Math.cos(rotZ);
  const sz = Math.sin(rotZ);
  return [X1 * cz - Y2 * sz, X1 * sz + Y2 * cz, Z2];
}

function drawArrow2D(ctx, x1, y1, x2, y2, color, lineWidth = 2.2) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - 8 * Math.cos(ang), y2 - 8 * Math.sin(ang));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(ang + 0.45), y2 - 10 * Math.sin(ang + 0.45));
  ctx.lineTo(x2 - 10 * Math.cos(ang - 0.45), y2 - 10 * Math.sin(ang - 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLightBackground(ctx, w, h) {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.38, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.72);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.55, '#F3F7FC');
  g.addColorStop(1, '#D5E0EE');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawShadedBall2D(ctx, x, y, r, el, labelText = el, highlighted = false) {
  const safeR = Math.max(4, r);
  const A = getAtomStyle(el);

  if (highlighted) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, safeR + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(201, 60, 27, 0.16)';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = CHEM_INK.cam;
    ctx.stroke();
    ctx.restore();
  }

  const grad = ctx.createRadialGradient(
    x - safeR * 0.36,
    y - safeR * 0.4,
    safeR * 0.05,
    x,
    y,
    safeR * 1.05,
  );
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.18, A.lt);
  grad.addColorStop(0.58, A.c);
  grad.addColorStop(1, A.dk);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, safeR, 0, Math.PI * 2);
  ctx.fill();

  if (labelText && safeR > 10.5) {
    ctx.fillStyle = A.tx;
    ctx.font = `700 ${Math.max(12, Math.min(24, Math.round(safeR * 0.68)))}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x, y + 0.8);
  }
}

/**
 * Chuyển đổi mô hình trong catalog sang các phần tử dựng cảnh đồng bộ (atoms, bonds, lp, o, may, v, truc, q).
 */
function buildUnifiedScenePrimitives(model, { sliderVal = 100, layers = {}, phase = 0 } = {}) {
  const showSigma = layers.showSigma !== false;
  const showPi1 = layers.showPi1 !== false;
  const showPi2 = layers.showPi2 !== false;
  const showLonePairs = layers.showLonePairs !== false;

  const kind = model?.renderKind || 'molecule';

  if (kind === 'bohr_atom') {
    const z = model.atomicZ || 6;
    const sym = (model.formula || 'C').match(/^([A-Z][a-z]?)/)?.[1] || 'C';
    const shells = model.shells || [2, 4];
    return {
      atoms: [{ el: sym, pos: [0, 0, 0], r: 0.42, label: `+${z}`, note: model.desc }],
      bonds: [],
      lp: [],
      lobes: [],
      clouds: [],
      shells: shells.map((count, i) => [0.85 + i * 0.55, count, phase * (0.9 - i * 0.16)]),
      truc: model.truc || 0,
      charge: null,
    };
  }

  if (kind === 'atomic_orbital') {
    const aoType = model.aoType || 's';
    let lobes = [];
    if (aoType === 's') {
      lobes = [[[0, 0, 0], [0, 0, 0], 1.05, 'x']];
    } else if (aoType === 'px') {
      lobes = [
        [[0, 0, 0], [1.55, 0, 0], 0.46, 'x'],
        [[0, 0, 0], [-1.55, 0, 0], 0.46, 'c'],
      ];
    } else if (aoType === 'py') {
      lobes = [
        [[0, 0, 0], [0, 1.55, 0], 0.46, 'x'],
        [[0, 0, 0], [0, -1.55, 0], 0.46, 'c'],
      ];
    } else if (aoType === 'pz') {
      lobes = [
        [[0, 0, 0], [0, 0, 1.55], 0.46, 'x'],
        [[0, 0, 0], [0, 0, -1.55], 0.46, 'c'],
      ];
    } else if (aoType === 'd') {
      lobes = [45, 135, 225, 315].map((deg, idx) => [
        [0, 0, 0],
        [1.65 * Math.sin(deg * RAD), 1.65 * Math.cos(deg * RAD), 0],
        0.42,
        idx % 2 ? 'c' : 'x',
      ]);
    }
    return {
      atoms: [],
      bonds: [],
      lp: [],
      lobes,
      clouds: [],
      shells: [],
      truc: model.truc || 2.05,
      charge: null,
    };
  }

  if (kind === 'orbital_overlap') {
    const ovl = computeOverlapState(model.overlapKind || 'ss', sliderVal);
    // Ở 100% khớp hoàn toàn tọa độ hinh-mau.html; kéo về 0% tách dần hai hạt nhân dọc trục x
    const extraSep = (1 - ovl.approachRatio) * 0.95;
    const ok = model.overlapKind || 'ss';
    let atoms = [];
    let bonds = [];
    let lobes = [];
    let clouds = [];
    let truc = model.truc || 2.0;

    if (ok === 'ss') {
      const dx = 0.5 + extraSep;
      atoms = [
        { el: 'H', pos: [-dx, 0, 0], r: 0.16, label: '', note: 'Hạt nhân H₁' },
        { el: 'H', pos: [dx, 0, 0], r: 0.16, label: '', note: 'Hạt nhân H₂' },
      ];
      if (showSigma) {
        lobes = [
          [[-dx, 0, 0], [0, 0, 0], 0.8, 'x'],
          [[dx, 0, 0], [0, 0, 0], 0.8, 'c'],
        ];
      }
      truc = 1.9 + extraSep;
    } else if (ok === 'sp') {
      const lx = -0.95 - extraSep;
      const rx = 0.45 + extraSep;
      atoms = [
        { el: 'H', pos: [lx, 0, 0], r: 0.16, label: '', note: 'Hạt nhân H (AO 1s)' },
        { el: 'Cl', pos: [rx, 0, 0], r: 0.2, label: '', note: 'Hạt nhân Cl (AO 3pₓ)' },
      ];
      if (showSigma) {
        lobes = [
          [[lx, 0, 0], [0, 0, 0], 0.72, 'x'],
          [[rx, 0, 0], [-1.4, 0, 0], 0.42, 'c'],
          [[rx, 0, 0], [1.2, 0, 0], 0.36, 'c'],
        ];
      }
      truc = 2.2 + extraSep;
    } else if (ok === 'pp') {
      const dx = 0.95 + extraSep;
      atoms = [
        { el: 'Cl', pos: [-dx, 0, 0], r: 0.2, label: '', note: 'Hạt nhân Cl₁ (AO 3pₓ)' },
        { el: 'Cl', pos: [dx, 0, 0], r: 0.2, label: '', note: 'Hạt nhân Cl₂ (AO 3pₓ)' },
      ];
      if (showSigma) {
        lobes = [
          [[-dx, 0, 0], [1.4, 0, 0], 0.42, 'x'],
          [[-dx, 0, 0], [-1.1, 0, 0], 0.33, 'x'],
          [[dx, 0, 0], [-1.4, 0, 0], 0.42, 'c'],
          [[dx, 0, 0], [1.1, 0, 0], 0.33, 'c'],
        ];
      }
      truc = 2.5 + extraSep;
    } else if (ok === 'double') {
      const dx = 0.65 + extraSep * 0.75;
      atoms = [
        { el: 'C', pos: [-dx, 0, 0], r: 0.28, label: 'C', note: 'Carbon 1 (AO p_y)' },
        { el: 'C', pos: [dx, 0, 0], r: 0.28, label: 'C', note: 'Carbon 2 (AO p_y)' },
      ];
      if (showSigma) bonds = [{ a: 0, b: 1, order: 'single' }];
      if (showPi1) {
        lobes = [
          [[-dx, 0, 0], [0, 1.5, 0], 0.5, 'x'],
          [[-dx, 0, 0], [0, -1.5, 0], 0.5, 'x'],
          [[dx, 0, 0], [0, 1.5, 0], 0.5, 'c'],
          [[dx, 0, 0], [0, -1.5, 0], 0.5, 'c'],
        ];
        if (ovl.piStrength > 0.35) {
          clouds = [
            [[[-dx, 0.85, 0], [dx, 0.85, 0]], 0.22 * ovl.piStrength, 'x', false, 'pi1'],
            [[[-dx, -0.85, 0], [dx, -0.85, 0]], 0.22 * ovl.piStrength, 'x', false, 'pi1'],
          ];
        }
      }
      truc = 2.0 + extraSep * 0.7;
    } else {
      // triple: 1σ + 2π
      const dx = 0.65 + extraSep * 0.75;
      atoms = [
        { el: 'N', pos: [-dx, 0, 0], r: 0.28, label: 'N', note: 'Nguyên tử 1 (N / C)' },
        { el: 'N', pos: [dx, 0, 0], r: 0.28, label: 'N', note: 'Nguyên tử 2 (N / C)' },
      ];
      if (showSigma) bonds = [{ a: 0, b: 1, order: 'single' }];
      if (showPi1) {
        if (ovl.piStrength > 0.2) {
          clouds.push(
            [[[-dx, 0.9, 0], [dx, 0.9, 0]], 0.24 * Math.max(0.5, ovl.piStrength), 'x', false, 'pi1'],
            [[[-dx, -0.9, 0], [dx, -0.9, 0]], 0.24 * Math.max(0.5, ovl.piStrength), 'x', false, 'pi1'],
          );
        } else {
          lobes.push(
            [[-dx, 0, 0], [0, 1.4, 0], 0.4, 'x'],
            [[-dx, 0, 0], [0, -1.4, 0], 0.4, 'x'],
            [[dx, 0, 0], [0, 1.4, 0], 0.4, 'x'],
            [[dx, 0, 0], [0, -1.4, 0], 0.4, 'x'],
          );
        }
      }
      if (showPi2) {
        if (ovl.piStrength > 0.2) {
          clouds.push(
            [[[-dx, 0, 0.9], [dx, 0, 0.9]], 0.24 * Math.max(0.5, ovl.piStrength), 'c', false, 'pi2'],
            [[[-dx, 0, -0.9], [dx, 0, -0.9]], 0.24 * Math.max(0.5, ovl.piStrength), 'c', false, 'pi2'],
          );
        } else {
          lobes.push(
            [[-dx, 0, 0], [0, 0, 1.4], 0.4, 'c'],
            [[-dx, 0, 0], [0, 0, -1.4], 0.4, 'c'],
            [[dx, 0, 0], [0, 0, 1.4], 0.4, 'c'],
            [[dx, 0, 0], [0, 0, -1.4], 0.4, 'c'],
          );
        }
      }
      truc = 1.9 + extraSep * 0.7;
    }

    return { atoms, bonds, lp: [], lobes, clouds, shells: [], truc, charge: null };
  }

  if (kind === 'hybridization') {
    const t = Math.max(0, Math.min(1, sliderVal / 100));
    const atoms = (model.atoms || []).map((a, idx) => ({
      ...a,
      alpha: idx === 0 ? 1 : 0.25 + 0.75 * t,
    }));
    const bonds = showSigma && t > 0.15 ? (model.bonds || []) : [];
    const lobes = [];
    const clouds = [];
    const lp = [];

    if (showSigma) {
      if (t >= 0.95 && Array.isArray(model.sceneLobes) && model.sceneLobes.length > 0) {
        lobes.push(...model.sceneLobes);
      } else if (Array.isArray(model.sceneLobes) && model.sceneLobes.length > 0) {
        const interp = interpolateHybridOrbitals(model.hybType || 'sp3', sliderVal);
        if (interp.sSphereWeight > 0.08) {
          lobes.push([[0, 0, 0], [0, 0, 0], 0.78 * interp.sSphereWeight, 'x']);
        }
        for (const lb of interp.hybridLobes) {
          const L = 1.35 * (0.7 + 0.3 * t);
          lobes.push([[0, 0, 0], lb.dir.map((u) => u * L), 0.31, t > 0.2 ? 'l' : 'c']);
        }
      } else if (t < 0.85) {
        const interp = interpolateHybridOrbitals(model.hybType || 'sp3', sliderVal);
        const c0 = atoms[0]?.pos || [0, 0, 0];
        if (interp.sSphereWeight > 0.08) {
          lobes.push([c0, [0, 0, 0], 0.7 * interp.sSphereWeight, 'x']);
        }
        for (const lb of interp.hybridLobes) {
          lobes.push([c0, lb.dir.map((u) => u * 1.15), 0.28, t > 0.2 ? 'l' : 'c']);
        }
      }
    }

    if (Array.isArray(model.sceneClouds) && model.sceneClouds.length > 0 && t >= 0.25) {
      for (const cl of model.sceneClouds) {
        const mau = cl[2];
        const isPi2 = mau === 'c';
        if (isPi2 && !showPi2) continue;
        if (!isPi2 && !showPi1) continue;
        clouds.push(cl);
      }
    }

    if (showLonePairs && Array.isArray(model.lonePairDirs)) {
      const lpScale = 0.55 + 0.45 * t;
      for (const vec of model.lonePairDirs) {
        lp.push([0, vec.map((u) => u * lpScale)]);
      }
    }

    return {
      atoms,
      bonds,
      lp,
      lobes,
      clouds,
      shells: [],
      truc: model.truc || 0,
      charge: model.chargeLabel || null,
    };
  }

  // Phân tử, ion, mạng tinh thể, van der Waals, phức chất
  const rawAtoms = model?.atoms || [];
  const rawBonds = model?.bonds || [];
  const lp = [];
  const lpAtomIndices = new Set();

  if (Array.isArray(model?.lonePairDirs)) {
    for (const vec of model.lonePairDirs) {
      lp.push([0, vec]);
    }
  }
  if (Array.isArray(model?.lp)) {
    for (const pair of model.lp) {
      lp.push(pair);
    }
  }

  // Tương thích các mẫu lớp 11–12 cũ biểu diễn LP như atom { el: 'LP' } nối bằng bond order 'lp'
  for (const bd of rawBonds) {
    if (bd.order === 'lp') {
      const aAtom = rawAtoms[bd.a];
      const bAtom = rawAtoms[bd.b];
      if (aAtom && bAtom && bAtom.el === 'LP') {
        lpAtomIndices.add(bd.b);
        const pA = getAtomPos(aAtom);
        const pB = getAtomPos(bAtom);
        lp.push([bd.a, [pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]]]);
      }
    }
  }

  const bonds = rawBonds.filter((b) => b.order !== 'lp');
  const lobes = Array.isArray(model?.sceneLobes) ? [...model.sceneLobes] : [];
  const clouds = Array.isArray(model?.sceneClouds) ? [...model.sceneClouds] : [];

  // Vòng thơm lớp 11–12 (org_benzene, org_toluene, org_phenol, org_styrene, org_aniline)
  if (model?.hasAromaticRing && rawAtoms.length >= 6 && clouds.length === 0) {
    const ringPts = rawAtoms.slice(0, 6).map((a) => getAtomPos(a));
    clouds.push([ringPts.map(([x, y, z]) => [x * 0.72, y * 0.72, z + 0.35]), 0.14, 'x', true]);
    clouds.push([ringPts.map(([x, y, z]) => [x * 0.72, y * 0.72, z - 0.35]), 0.14, 'x', true]);
  }

  return {
    atoms: rawAtoms,
    lpAtomIndices,
    bonds,
    lp,
    lobes,
    clouds,
    shells: [],
    truc: model?.truc || 0,
    charge: model?.chargeLabel || null,
  };
}

/**
 * Tính bán kính bao `bao` để tự canh mô hình chiếm 70–85% khung nhìn bất kể kích thước thật (H₂ hay C₆H₆).
 */
export function computeModelBoundingRadius(model, { showAxes = false, sliderVal = 100, layers = {} } = {}) {
  const scene = buildUnifiedScenePrimitives(model, { sliderVal, layers });
  const vals = [0.6];

  scene.atoms.forEach((a, idx) => {
    if (scene.lpAtomIndices?.has(idx)) return;
    const p = getAtomPos(a);
    vals.push(Math.hypot(p[0], p[1], p[2]) + getAtomRad(a));
  });
  scene.lp.forEach(([idx]) => {
    const p = scene.atoms[idx] ? getAtomPos(scene.atoms[idx]) : [0, 0, 0];
    vals.push(Math.hypot(p[0], p[1], p[2]) + 1.25);
  });
  scene.lobes.forEach(([p0, v, R]) => {
    vals.push(Math.hypot(p0[0] + v[0] * 0.62, p0[1] + v[1] * 0.62, p0[2] + v[2] * 0.62) + R);
  });
  scene.clouds.forEach(([pts, R]) => {
    for (const p of pts) vals.push(Math.hypot(p[0], p[1], p[2]) + R);
  });
  scene.shells.forEach(([R]) => vals.push(R + 0.18));

  const maxDataR = Math.max(...vals);
  const axisLen = showAxes ? (scene.truc || maxDataR + 0.45) : 0;
  return {
    bao: Math.max(maxDataR, axisLen ? axisLen + 0.12 : 0),
    axisLen,
    scene,
  };
}

/**
 * Vẽ các mô phỏng thí nghiệm (sim_*) trên nền sáng, màu đồng bộ ATOM_PALETTE & ChemTestTube.
 */
function renderSimulation2D(ctx, w, h, model, { sliderVal = 50, secondSliderVal = 55, phase = 0 } = {}) {
  drawLightBackground(ctx, w, h);
  const kind = model.renderKind;

  if (kind === 'sim_enthalpy') {
    const isNarrow = w < 440;
    const padL = isNarrow ? 38 : Math.max(46, Math.round(w * 0.09));
    const padR = isNarrow ? 14 : Math.max(24, Math.round(w * 0.06));
    const topY = 50;
    const baseY = h - 46;
    const isAdjustable = model.simSubtype !== 'exo_combustion';
    const prof = computeEnthalpyCurveProfile({
      isExo: isAdjustable ? sliderVal <= 50 : true,
      sliderVal: isAdjustable ? sliderVal : undefined,
      topY,
      baseY,
    });
    const isExo = prof.isExo;
    const plotW = w - padL - padR;

    const x0 = padL + plotW * 0.02;
    const x1 = padL + plotW * 0.16;
    const xPeak = padL + plotW * (isNarrow ? 0.37 : 0.39);
    const x2 = padL + plotW * (isNarrow ? 0.57 : 0.61);
    const x3 = padL + plotW * (isNarrow ? 0.97 : 0.96);

    // Chú giải 2 đường đặt gọn trên dải trống trên cùng (cách đỉnh đường cong >= 24px, không bao giờ đè đường)
    ctx.save();
    const legY = 20;
    const midX = padL + plotW * 0.5;
    ctx.font = `700 ${isNarrow ? 12.5 : 13}px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    // Mục 1: Không xúc tác (bên trái)
    const leftLegX = Math.max(padL + 6, midX - (isNarrow ? 132 : 162));
    ctx.strokeStyle = CHEM_INK.navy;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftLegX, legY);
    ctx.lineTo(leftLegX + 20, legY);
    ctx.stroke();
    ctx.fillStyle = CHEM_INK.navy;
    ctx.textAlign = 'left';
    ctx.fillText('Không xúc tác', leftLegX + 26, legY);

    // Mục 2: Có xúc tác (bên phải)
    const rightLegX = midX + (isNarrow ? 8 : 16);
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = CHEM_INK.la;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(rightLegX, legY);
    ctx.lineTo(rightLegX + 20, legY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = CHEM_INK.la;
    ctx.fillText('Có xúc tác', rightLegX + 26, legY);
    ctx.restore();

    // Trục tọa độ
    drawArrow2D(ctx, padL, baseY, padL, topY - 12, CHEM_INK.phu, 2);
    drawArrow2D(ctx, padL, baseY, w - padR + 6, baseY, CHEM_INK.phu, 2);

    ctx.save();
    ctx.fillStyle = CHEM_INK.phu;
    ctx.font = `600 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('Tiến trình phản ứng', padL + plotW * 0.5, baseY + 26);
    ctx.save();
    ctx.translate(16, (topY + baseY) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Năng lượng', 0, 0);
    ctx.restore();

    // Đường gióng ngang từ mức chất đầu và từ 2 đỉnh sang phải (giống hinhXucTac)
    const eaCatX = x2 + (x3 - x2) * (isNarrow ? 0.12 : 0.14);
    const eaNoCatX = x2 + (x3 - x2) * (isNarrow ? 0.34 : 0.42);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, prof.reactY);
    ctx.lineTo(x3 - 4, prof.reactY);
    ctx.moveTo(xPeak, prof.peakNoCatY);
    ctx.lineTo(eaNoCatX + 4, prof.peakNoCatY);
    ctx.moveTo(xPeak, prof.peakCatY);
    ctx.lineTo(eaCatX + 4, prof.peakCatY);
    ctx.stroke();
    ctx.setLineDash([]);

    const traceBarrier = (peakY) => {
      ctx.beginPath();
      ctx.moveTo(x0, prof.reactY);
      ctx.lineTo(x1, prof.reactY);
      ctx.bezierCurveTo(x1 + (xPeak - x1) * 0.55, prof.reactY, xPeak - (xPeak - x1) * 0.45, peakY, xPeak, peakY);
      ctx.bezierCurveTo(xPeak + (x2 - xPeak) * 0.45, peakY, x2 - (x2 - xPeak) * 0.55, prof.prodY, x2, prof.prodY);
      ctx.lineTo(x3, prof.prodY);
    };

    // Đường không xúc tác (nét liền xanh đen)
    ctx.strokeStyle = CHEM_INK.navy;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    traceBarrier(prof.peakNoCatY);
    ctx.stroke();

    // Đường có xúc tác (nét đứt xanh lá — đỉnh thấp hơn không xúc tác nhưng CAO HƠN cả CĐ và SP)
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = CHEM_INK.la;
    ctx.lineWidth = 2.8;
    traceBarrier(prof.peakCatY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lót nền sáng dưới nhãn để chữ luôn tách bạch, không bị đường cong hay đường gióng cắt ngang
    const drawPilledLabel = (text, lx, ly, { fontSize = 13, fill = CHEM_INK.navy, align = 'left' } = {}) => {
      const approxW = Math.max(26, text.replace(/_/g, '').length * (fontSize * 0.62) + 12);
      const pillH = fontSize + 8;
      const rx = align === 'right' ? lx - approxW + 4 : align === 'center' ? lx - approxW / 2 : lx - 4;
      const ry = ly - pillH / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(rx, ry, approxW, pillH, 6);
      else ctx.rect(rx, ry, approxW, pillH);
      ctx.fill();
      ctx.restore();
      drawCanvasSubscriptText(ctx, text, lx, ly, { fontSize, fontWeight: 700, fill, align });
    };

    // Mũi tên E_a' (có xúc tác), E_a (không xúc tác) đi từ mức chất đầu tới đúng đỉnh đường cong & Δ_rH
    drawArrow2D(ctx, eaCatX, prof.reactY - 2, eaCatX, prof.peakCatY + 2, CHEM_INK.la, 2.2);
    drawArrow2D(ctx, eaNoCatX, prof.reactY - 2, eaNoCatX, prof.peakNoCatY + 2, CHEM_INK.cam, 2.2);
    drawArrow2D(ctx, eaNoCatX, prof.reactY + (isExo ? 2 : -2), eaNoCatX, prof.prodY + (isExo ? -2 : 2), CHEM_INK.xanh, 2.2);

    // Đặt E_a' ở khoảng trống phía trên-phải đỉnh xúc tác (nằm sau x2 nên không bị đường cong cắt qua)
    drawPilledLabel("E_a′", eaCatX, prof.peakCatY - 13, {
      fontSize: 13.5,
      fill: CHEM_INK.la,
      align: 'center',
    });
    drawPilledLabel('E_a', eaNoCatX + 8, (prof.peakNoCatY + prof.peakCatY) / 2, {
      fontSize: 13.5,
      fill: CHEM_INK.cam,
      align: 'left',
    });

    // Nhãn ΔrH đặt ở khoảng trống BÊN PHẢI mũi tên xanh (lót nền sáng); ở thu nhiệt đặt thấp hơn dòng "Sản phẩm" để không bao giờ chạm nhau
    const dhText = isNarrow
      ? isExo
        ? 'Δ_rH < 0'
        : 'Δ_rH > 0'
      : isExo
        ? 'Δ_rH < 0 (Tỏa)'
        : 'Δ_rH > 0 (Thu)';
    const dhMidY = (prof.reactY + prof.prodY) / 2;
    const dhY = isExo
      ? dhMidY
      : Math.min(
          prof.reactY - (isNarrow ? 14 : 16),
          Math.max(dhMidY + 10, prof.prodY + (isNarrow ? 38 : 40)),
        );
    drawPilledLabel(dhText, eaNoCatX + 8, dhY, {
      fontSize: isNarrow ? 12 : 13,
      fill: CHEM_INK.xanh,
      align: 'left',
    });

    ctx.fillStyle = CHEM_INK.navy;
    ctx.font = `700 ${isNarrow ? 12.5 : 13}px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText('Chất đầu', x0, prof.reactY + 18);
    ctx.textAlign = 'right';
    ctx.fillText('Sản phẩm', x3 - 2, isExo ? prof.prodY + 18 : prof.prodY + (isNarrow ? 15 : 17));
    ctx.restore();
    return;
  }

  if (kind === 'sim_kinetics') {
    const speedFactor = 0.5 + (sliderVal / 100) * 2.2;
    const boxM = 28;
    const boxW = w - boxM * 2;
    const boxH = h - boxM * 2 - 26;

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(boxM, boxM, boxW, boxH, 14);
    else ctx.rect(boxM, boxM, boxW, boxH);
    ctx.fill();
    ctx.stroke();

    const count = 10 + Math.floor(sliderVal / 12);
    for (let i = 0; i < count; i += 1) {
      const px =
        boxM + 20 + ((Math.sin(phase * speedFactor * (0.8 + (i % 4) * 0.25) + i * 1.7) + 1) * 0.5) * (boxW - 40);
      const py =
        boxM + 20 + ((Math.cos(phase * speedFactor * (0.7 + (i % 3) * 0.3) + i * 2.3) + 1) * 0.5) * (boxH - 40);
      const isA = i % 2 === 0;
      const isActive = sliderVal > 60 && i % 4 === 0;
      drawShadedBall2D(ctx, px, py, 11, isA ? 'N' : 'P', isA ? 'A' : 'B', isActive);
    }

    ctx.fillStyle = CHEM_INK.navy;
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Tốc độ va chạm minh họa: ×${speedFactor.toFixed(1).replace('.', ',')}`, w / 2, h - 16);
    ctx.restore();
    return;
  }

  if (kind === 'sim_redox_transfer') {
    const leftX = w * 0.27;
    const rightX = w * 0.73;
    const midY = h * 0.52;
    const r = Math.min(34, Math.max(24, w * 0.065));

    drawShadedBall2D(ctx, leftX, midY, r, 'Zn', 'Khử');
    drawShadedBall2D(ctx, rightX, midY, r, 'Cu', 'OXH');

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = CHEM_INK.cam;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftX + r * 0.4, midY - r * 0.8);
    ctx.quadraticCurveTo(w / 2, midY - r * 2.8, rightX - r * 0.4, midY - r * 0.8);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 3; k += 1) {
      const t = (phase * 0.22 + k * 0.33) % 1;
      const ex = leftX + (rightX - leftX) * t;
      const ey = midY - r * 0.6 - Math.sin(t * Math.PI) * (r * 1.65);
      ctx.beginPath();
      ctx.arc(ex, ey, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = CHEM_INK.cam;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('e', ex, ey + 0.5);
    }

    ctx.fillStyle = CHEM_INK.navy;
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText('Chất khử nhường electron → Chất oxi hóa nhận electron', w / 2, h - 20);
    ctx.restore();
    return;
  }

  if (kind === 'sim_lab_tubes') {
    ctx.save();
    // Khung nền xám xanh chung #DDE6F0 cho cả 3 ống nghiệm
    const pad = 16;
    ctx.fillStyle = CHEM_INK.tubeRackBg;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 16);
    else ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.fill();

    const tubeXs = [w * 0.24, w * 0.5, w * 0.76];
    const labels =
      model.simSubtype === 'ester_layer'
        ? ['Ester tách lớp', 'Dung dịch NaCl', 'Xúc tác H₂SO₄']
        : ['Khí bay lên ↑', 'Kết tủa trắng ↓', 'Đổi màu dung dịch'];
    const topT = Math.max(42, h * 0.16);
    const botT = h - 54;
    const tw = Math.min(48, Math.max(36, w * 0.1));
    const rad = tw / 2;

    tubeXs.forEach((tx, idx) => {
      const tubePath = () => {
        ctx.beginPath();
        ctx.moveTo(tx - rad, topT);
        ctx.lineTo(tx - rad, botT - rad);
        ctx.arc(tx, botT - rad, rad, Math.PI, 0, true);
        ctx.lineTo(tx + rad, topT);
        ctx.closePath();
      };

      ctx.save();
      tubePath();
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fill();
      ctx.clip();

      const liqH = (botT - topT) * 0.6;
      const liqTop = botT - liqH;
      if (model.simSubtype === 'ester_layer' && idx === 0) {
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(tx - rad - 2, liqTop, tw + 4, liqH * 0.36);
        ctx.fillStyle = HALOGEN_PALETTE.nuoc;
        ctx.fillRect(tx - rad - 2, liqTop + liqH * 0.36, tw + 4, liqH * 0.65);
      } else {
        ctx.fillStyle = idx === 2 ? '#93C5FD' : HALOGEN_PALETTE.nuoc;
        ctx.fillRect(tx - rad - 2, liqTop, tw + 4, liqH + 4);
      }

      // Mặt thoáng cong meniscus
      ctx.beginPath();
      ctx.ellipse(tx, liqTop, rad, 4.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = idx === 2 ? '#BFDBFE' : '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = 'rgba(100,116,139,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (idx === 0 && model.simSubtype !== 'ester_layer') {
        for (let b = 0; b < 4; b += 1) {
          const by = botT - 14 - ((phase * 24 + b * 18) % Math.max(30, liqH - 12));
          ctx.beginPath();
          ctx.arc(tx - 7 + b * 4.5, by, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = '#64748B';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      if (idx === 1 && model.simSubtype !== 'ester_layer') {
        ctx.beginPath();
        ctx.moveTo(tx - rad - 2, botT - 26);
        ctx.quadraticCurveTo(tx, botT - 32, tx + rad + 2, botT - 24);
        ctx.lineTo(tx + rad + 2, botT + 4);
        ctx.lineTo(tx - rad - 2, botT + 4);
        ctx.closePath();
        ctx.fillStyle = HALOGEN_PALETTE.AgCl;
        ctx.fill();
        ctx.strokeStyle = 'rgba(100,116,139,0.45)';
        ctx.stroke();
      }
      ctx.restore();

      // Viền ống nghiệm + miệng + vệt sáng thủy tinh
      tubePath();
      ctx.strokeStyle = CHEM_INK.kinh;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(tx, topT, rad + 4, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
      ctx.strokeStyle = CHEM_INK.kinh;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - rad + 7, topT + 14);
      ctx.lineTo(tx - rad + 7, botT - rad - 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.fillStyle = CHEM_INK.navy;
      ctx.font = `700 13px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(labels[idx], tx, h - 26);
    });
    ctx.restore();
    return;
  }

  if (kind === 'sim_lechatelier') {
    const isNo2 = model.eqSubtype === 'no2_n2o4';
    const tempPct = sliderVal;
    const pressPct = secondSliderVal;
    const no2Fraction = Math.max(0.08, Math.min(0.95, 0.5 + (tempPct - 50) * 0.007 - (pressPct - 50) * 0.005));

    const cylW = Math.min(260, w * 0.56);
    const cylX = (w - cylW) / 2;
    const pistonTop = 36 + (pressPct / 100) * 60;
    const cylBot = h - 46;

    ctx.save();
    ctx.fillStyle = isNo2
      ? `rgba(180, 52, 18, ${0.1 + no2Fraction * 0.62})`
      : `rgba(59, 130, 246, ${0.12 + (1 - no2Fraction) * 0.35})`;
    ctx.fillRect(cylX, pistonTop, cylW, cylBot - pistonTop);
    ctx.strokeStyle = CHEM_INK.kinh;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(cylX, 32, cylW, cylBot - 32);

    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(cylX + 3, pistonTop - 10, cylW - 6, 10);
    ctx.fillRect(cylX + cylW / 2 - 6, 14, 12, pistonTop - 24);

    for (let i = 0; i < 10; i += 1) {
      const gx = cylX + 20 + ((Math.sin(phase + i * 2.1) + 1) * 0.5) * (cylW - 40);
      const gy = pistonTop + 18 + ((Math.cos(phase * 0.9 + i * 1.4) + 1) * 0.5) * Math.max(24, cylBot - pistonTop - 36);
      const isProduct = i / 10 > no2Fraction;
      drawShadedBall2D(
        ctx,
        gx,
        gy,
        isProduct ? 11 : 8,
        isNo2 ? (isProduct ? 'H' : 'Br') : isProduct ? 'N' : 'H',
        isNo2 ? (isProduct ? 'N₂O₄' : 'NO₂') : isProduct ? 'NH₃' : 'N₂',
      );
    }

    ctx.fillStyle = CHEM_INK.navy;
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      isNo2
        ? `NO₂ nâu đỏ: ${Math.round(no2Fraction * 100)}% · N₂O₄ không màu: ${Math.round((1 - no2Fraction) * 100)}%`
        : `Hiệu suất tạo NH₃ tương đối: ${Math.round((1 - no2Fraction) * 100)}%`,
      w / 2,
      h - 16,
    );
    ctx.restore();
    return;
  }

  if (kind === 'sim_electrochem') {
    const isGalv = model.cellSubtype === 'galvanic';
    const midX = w / 2;
    const topWireY = 38;
    const beakerTop = 92;
    const beakerBot = h - 42;

    ctx.save();
    ctx.strokeStyle = CHEM_INK.kinh;
    ctx.lineWidth = 2;
    if (isGalv) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(42, beakerTop + 20, midX - 66, beakerBot - beakerTop - 20);
      ctx.strokeRect(42, beakerTop, midX - 66, beakerBot - beakerTop);

      ctx.fillStyle = 'rgba(59, 130, 246, 0.26)';
      ctx.fillRect(midX + 24, beakerTop + 20, midX - 66, beakerBot - beakerTop - 20);
      ctx.strokeRect(midX + 24, beakerTop, midX - 66, beakerBot - beakerTop);

      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(midX - 42, beakerTop + 44);
      ctx.lineTo(midX - 42, beakerTop - 8);
      ctx.lineTo(midX + 42, beakerTop - 8);
      ctx.lineTo(midX + 42, beakerTop + 44);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(59, 130, 246, 0.22)';
      ctx.fillRect(64, beakerTop + 20, w - 128, beakerBot - beakerTop - 20);
      ctx.strokeRect(64, beakerTop, w - 128, beakerBot - beakerTop);
    }

    const leftElecX = isGalv ? 86 : 122;
    const rightElecX = isGalv ? w - 98 : w - 134;

    ctx.fillStyle = isGalv ? ATOM_PALETTE.Zn.c : ATOM_PALETTE.Cu.c;
    ctx.fillRect(leftElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);
    ctx.fillStyle = isGalv ? ATOM_PALETTE.Cu.c : ATOM_PALETTE.C.c;
    ctx.fillRect(rightElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);

    ctx.strokeStyle = CHEM_INK.navy;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(leftElecX, beakerTop - 16);
    ctx.lineTo(leftElecX, topWireY);
    ctx.lineTo(rightElecX, topWireY);
    ctx.lineTo(rightElecX, beakerTop - 16);
    ctx.stroke();

    for (let k = 0; k < 5; k += 1) {
      const t = (phase * 0.24 + k * 0.2) % 1;
      const dirT = isGalv ? t : 1 - t;
      const ex = leftElecX + dirT * (rightElecX - leftElecX);
      ctx.beginPath();
      ctx.arc(ex, topWireY, 6, 0, Math.PI * 2);
      ctx.fillStyle = CHEM_INK.cam;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    if (!isGalv) {
      for (let b = 0; b < 5; b += 1) {
        const by = beakerBot - 24 - ((phase * 24 + b * 24) % Math.max(40, beakerBot - beakerTop - 40));
        drawShadedBall2D(ctx, rightElecX + 16 + (b % 2) * 7, by, 5, 'Cl', '');
      }
    }

    ctx.fillStyle = CHEM_INK.navy;
    ctx.font = `700 12px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(isGalv ? 'Anode (−): Zn → Zn²⁺ + 2e' : 'Cathode (−): Cu²⁺ + 2e → Cu', w * 0.27, h - 16);
    ctx.fillText(isGalv ? 'Cathode (+): Cu²⁺ + 2e → Cu' : 'Anode (+): 2Cl⁻ → Cl₂↑ + 2e', w * 0.73, h - 16);
    ctx.fillStyle = CHEM_INK.cam;
    ctx.fillText(isGalv ? 'Dòng e⁻ (E°pin = 1,10 V) →' : '← Nguồn điện DC một chiều', midX, topWireY - 12);
    ctx.restore();
  }
}

/**
 * Hàm vẽ 3D thống nhất (chuyển thể từ ve3D trong hinh-mau.html).
 * Trả về danh sách nguyên tử đã chiếu 2D để hit-test khi bấm vào nguyên tử.
 */
export function renderChem3DScene(
  canvas,
  model,
  {
    rotX = 0.22,
    rotY = 0.48,
    rotZ = 0,
    zoom = 1,
    showAxes = false,
    sliderVal = 100,
    secondSliderVal = 55,
    layers = {},
    activeGroupId = null,
    selectedAtomIdx = null,
    phase = 0,
    compact = false,
  } = {},
) {
  const ctx = canvas?.getContext?.('2d');
  if (!canvas || !ctx || !model) return [];

  const w = canvas.clientWidth || (compact ? 180 : 600);
  const h = canvas.clientHeight || (compact ? 150 : 380);
  const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const kind = model.renderKind || 'molecule';
  if (kind.startsWith('sim_')) {
    renderSimulation2D(ctx, w, h, model, { sliderVal, secondSliderVal, phase });
    ctx.restore();
    return [];
  }

  // Nền sáng có gradient mềm, bỏ lưới sàn
  drawLightBackground(ctx, w, h);

  const safeZoom = clamp3DZoom(zoom);
  const { bao, axisLen, scene } = computeModelBoundingRadius(model, {
    showAxes,
    sliderVal,
    layers,
  });

  const padEdge = showAxes ? (compact ? 12 : 20) : compact ? 6 : 12;
  // Chừa khoảng trống cho hàng nút "Xoay 360° / Trục x, y, z" phía trên khung 3D để nguyên tử đỉnh (như H của CH4) không chui dưới nút
  const topToolbarInset = compact ? 38 : 48;
  const bottomInset = compact ? 16 : 22;
  const usableH = Math.max(80, h - topToolbarInset - bottomInset);
  const S = ((Math.min(w / 2, usableH / 2) - padEdge) * 0.9 / bao) * safeZoom;
  const centerY = topToolbarInset + usableH / 2;

  const P = (p) => {
    const [x, y, z] = rotateXYZ(p, rotX, rotY, rotZ);
    const f = 7 / Math.max(1.8, 7 - (z / bao) * 1.4);
    return { x: w / 2 + x * S * f, y: centerY - y * S * f, z, f: S * f };
  };

  // Bóng đổ mềm dưới mô hình
  const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  sh.addColorStop(0, 'rgba(27, 38, 59, 0.18)');
  sh.addColorStop(1, 'rgba(27, 38, 59, 0)');
  ctx.save();
  ctx.translate(w / 2, h - (compact ? 10 : 18));
  ctx.scale(Math.min(w * 0.44, S * bao * 0.8), compact ? 7 : 11);
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const highlightedIndices = new Set(
    model.groups?.find((g) => g.id === activeGroupId)?.atomIndices || [],
  );

  const pt = scene.atoms.map((a) => P(getAtomPos(a)));
  const projectedAtoms = [];
  const tasks = [];

  // 1. Quả cầu nguyên tử + chữ (vẽ chữ sau cặp electron tự do để không bị che)
  scene.atoms.forEach((a, i) => {
    if (scene.lpAtomIndices?.has(i)) return;
    const q = pt[i];
    const r = getAtomRad(a) * q.f;
    const el = getAtomEl(a);
    const label = getAtomLabel(a);
    const alpha = a.alpha ?? 1;
    const isHi = highlightedIndices.has(i) || selectedAtomIdx === i;

    projectedAtoms.push({
      atomIndex: i,
      sx: q.x,
      sy: q.y,
      depth: q.z,
      pixelRadius: r,
      atom: a,
    });

    tasks.push([
      q.z,
      () => {
        ctx.save();
        ctx.globalAlpha = alpha;
        const A = getAtomStyle(el);
        if (isHi) {
          ctx.beginPath();
          ctx.arc(q.x, q.y, r + 5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(201, 60, 27, 0.16)';
          ctx.fill();
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = CHEM_INK.cam;
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(q.x - r * 0.36, q.y - r * 0.4, r * 0.05, q.x, q.y, r * 1.05);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.18, A.lt);
        g.addColorStop(0.58, A.c);
        g.addColorStop(1, A.dk);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (el === 'so') {
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#E07A7A';
          ctx.stroke();
        }
        ctx.restore();
      },
    ]);

    if (label && (el === 'so' || r > (compact ? 8.5 : 11))) {
      const hasLp = scene.lp.some((l) => l[0] === i);
      const hasLobes = scene.lobes.length > 0 || scene.clouds.length > 0;
      const isCentralWithLobes = hasLobes && (i === 0 || scene.atoms.length <= 7);
      const isNumberBadge = el === 'so';
      tasks.push([
        isNumberBadge
          ? 90 + q.z * 0.01
          : isCentralWithLobes
            ? 85 + q.z * 0.01
            : hasLp
              ? 80 + q.z * 0.01
              : q.z + 0.001,
        () => {
          ctx.save();
          ctx.globalAlpha = alpha;
          const A = getAtomStyle(el);
          ctx.fillStyle = A.tx;
          const fs = isNumberBadge
            ? Math.max(13, Math.min(22, Math.round(r * 0.92)))
            : Math.max(compact ? 10 : 13, Math.min(24, Math.round(r * 0.68)));
          ctx.font = `${isNumberBadge ? 800 : 700} ${fs}px ${FONT_FAMILY}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, q.x, q.y + 1);
          ctx.restore();
        },
      ]);
    }
  });

  // 2. Thanh liên kết bắt đầu từ mặt quả cầu (không đè lên ký hiệu nguyên tố), liên kết đôi/ba đồng nhất màu xám
  const surfacePoint = (i, j) => {
    const pA = getAtomPos(scene.atoms[i]);
    const pB = getAtomPos(scene.atoms[j]);
    const vx = pB[0] - pA[0];
    const vy = pB[1] - pA[1];
    const vz = pB[2] - pA[2];
    const dist = Math.hypot(vx, vy, vz) || 1;
    const t = Math.min(0.45, (getAtomRad(scene.atoms[i]) * 0.9) / dist);
    return P([pA[0] + vx * t, pA[1] + vy * t, pA[2] + vz * t]);
  };

  scene.bonds.forEach((bd) => {
    const i = Array.isArray(bd) ? bd[0] : bd.a;
    const j = Array.isArray(bd) ? bd[1] : bd.b;
    if (!scene.atoms[i] || !scene.atoms[j]) return;
    const p = surfacePoint(i, j);
    const q = surfacePoint(j, i);
    const ord = Array.isArray(bd) ? bd[2] : bd.order;

    if (ord === 'hbond' || ord === -1 || ord === 'vdw' || ord === -2 || ord === 'khung' || ord === -3) {
      const k = ord === 'hbond' || ord === -1 ? 'hb' : ord === 'vdw' || ord === -2 ? 'vdw' : 'khung';
      const [day, tl, gach, ho] = {
        hb: [3.5, 0.085, 0.13, 0.1],
        vdw: [1.8, 0.045, 0.1, 0.1],
        khung: [1.8, 0.04, 0.13, 0.12],
      }[k];
      tasks.push([
        (p.z + q.z) / 2,
        () => {
          ctx.save();
          ctx.strokeStyle = LUC[k].mau;
          ctx.lineWidth = Math.max(day, tl * p.f);
          ctx.lineCap = 'butt';
          ctx.setLineDash([Math.max(4, gach * p.f), Math.max(4, ho * p.f)]);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        },
      ]);
      return;
    }

    const isGuide = ord === 'ionic' || ord === 'metallic' || ord === 0;
    const count =
      ord === 'triple' || ord === 3 ? 3 : ord === 'double' || ord === 2 ? 2 : 1;
    const isCoord = ord === 'coord' || ord === 'dative';
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const d = (isGuide ? 0.035 : count > 2 ? 0.055 : count > 1 ? 0.07 : 0.105) * p.f;

    tasks.push([
      (p.z + q.z) / 2,
      () => {
        ctx.save();
        for (let k = 0; k < count; k += 1) {
          const off = (k - (count - 1) / 2) * d * 3.5;
          const X = p.x + nx * off;
          const Y = p.y + ny * off;
          if (isGuide) {
            ctx.strokeStyle = '#94A3B8';
            ctx.lineWidth = Math.max(1.5, d * 2);
          } else {
            const g = ctx.createLinearGradient(X - nx * d, Y - ny * d, X + nx * d, Y + ny * d);
            g.addColorStop(0, '#6B7A90');
            g.addColorStop(0.4, '#F1F5FA');
            g.addColorStop(1, '#5B6980');
            ctx.strokeStyle = g;
            ctx.lineWidth = Math.max(2, d * 2);
          }
          ctx.lineCap = 'butt';
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.lineTo(X + dx, Y + dy);
          ctx.stroke();
        }
        if (isCoord && L > 18) {
          const mx = (p.x + q.x) / 2;
          const my = (p.y + q.y) / 2;
          const ang = Math.atan2(dy, dx);
          ctx.fillStyle = CHEM_INK.xanh;
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(ang) * 7, my + Math.sin(ang) * 7);
          ctx.lineTo(mx - Math.cos(ang - 0.55) * 6.5, my - Math.sin(ang - 0.55) * 6.5);
          ctx.lineTo(mx - Math.cos(ang + 0.55) * 6.5, my - Math.sin(ang + 0.55) * 6.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      },
    ]);
  });

  // 3. Thùy orbital & cặp electron tự do (hình nón nối hình cầu, dùng MAUTHUY chuẩn nền sáng)
  const addLobe = (p0, v, R, mau, isLonePair = false) => {
    const p = P(p0);
    const k = P([p0[0] + v[0] * 0.62, p0[1] + v[1] * 0.62, p0[2] + v[2] * 0.62]);
    const r = R * k.f;
    const dx = k.x - p.x;
    const dy = k.y - p.y;
    const D = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const [m1, m2, border] = ORBITAL_LOBE_PALETTE[mau] || ORBITAL_LOBE_PALETTE.l;

    tasks.push([
      p.z * 0.4 + k.z * 0.6,
      () => {
        ctx.save();
        const g = ctx.createRadialGradient(k.x - r * 0.3, k.y - r * 0.35, r * 0.1, k.x, k.y, r * 1.1);
        g.addColorStop(0, m1);
        g.addColorStop(1, m2);
        ctx.fillStyle = g;
        ctx.strokeStyle = border;
        ctx.lineWidth = 1.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (D > r) {
          const t = Math.acos(Math.max(-1, Math.min(1, r / D)));
          ctx.moveTo(p.x, p.y);
          ctx.arc(k.x, k.y, r, ang + Math.PI + t, ang + Math.PI - t);
          ctx.closePath();
        } else {
          ctx.arc(k.x, k.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        if (isLonePair) {
          const nx = -Math.sin(ang) * r * 0.42;
          const ny = Math.cos(ang) * r * 0.42;
          ctx.fillStyle = '#6B4E05';
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(k.x + nx * s, k.y + ny * s, Math.max(2.4, 0.055 * k.f), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      },
    ]);
  };

  scene.lp.forEach(([idx, v]) => {
    const base = scene.atoms[idx] ? getAtomPos(scene.atoms[idx]) : [0, 0, 0];
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    const scale = 1.3 / len;
    addLobe(base, [v[0] * scale, v[1] * scale, v[2] * scale], 0.31, 'v', true);
  });

  scene.lobes.forEach(([p0, v, R, mau]) => addLobe(p0, v, R, mau, false));

  // 4. Mây π & đám mây electron van der Waals
  scene.clouds.forEach(([pts, R, mau, closed]) => {
    const q = pts.map(P);
    const z = q.reduce((sum, item) => sum + item.z, 0) / q.length;
    const f = q.reduce((sum, item) => sum + item.f, 0) / q.length;
    const pal = ORBITAL_LOBE_PALETTE[mau] || ORBITAL_LOBE_PALETTE.x;
    const borderHex = pal[2];
    const borderAlpha = 'nm'.includes(mau) ? '22' : '66';

    tasks.push([
      z + (z > 0 ? 0.5 : -0.5),
      () => {
        ctx.save();
        const strokeCloud = (width, color) => {
          if (width <= 0.5) return;
          ctx.beginPath();
          q.forEach((item, idx) => (idx ? ctx.lineTo(item.x, item.y) : ctx.moveTo(item.x, item.y)));
          if (closed) ctx.closePath();
          ctx.lineWidth = width;
          ctx.strokeStyle = color;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        };
        strokeCloud(2 * R * f, `${borderHex}${borderAlpha}`);
        strokeCloud(Math.max(1, 2 * R * f - 5), pal[1]);
        ctx.restore();
      },
    ]);
  });

  // 5. Lớp electron (atom_bohr_*)
  scene.shells.forEach(([R, count, spin], k, all) => {
    const ring = Array.from({ length: 73 }, (_, i) => P([R * Math.cos(i * 5 * RAD), R * Math.sin(i * 5 * RAD), 0]));
    tasks.push([
      -9,
      () => {
        ctx.save();
        ctx.beginPath();
        ring.forEach((p, idx) => (idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.strokeStyle = '#7C8AA0';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      },
    ]);
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + 0.5 + spin;
      const ep = P([R * Math.cos(ang), R * Math.sin(ang), 0]);
      tasks.push([
        ep.z,
        () => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, compact ? 4.5 : 6, 0, Math.PI * 2);
          ctx.fillStyle = k === all.length - 1 ? CHEM_INK.e : '#5B6980';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        },
      ]);
    }
  });

  // 6. Biển electron tự do cho mạng tinh thể kim loại (lớp 8–9–12)
  if (kind === 'metallic_lattice') {
    for (let eIdx = 0; eIdx < 12; eIdx += 1) {
      const ep = P([
        Math.sin(phase * 1.05 + eIdx * 1.7) * 1.4,
        Math.cos(phase * 0.85 + eIdx * 2.3) * 1.4,
        Math.sin(phase * 0.75 + eIdx * 0.9) * 1.4,
      ]);
      tasks.push([
        ep.z,
        () => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = CHEM_INK.cam;
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        },
      ]);
    }
  }

  // 7. Cung góc liên kết 3D (chỉ vẽ khi bật showAngles ở mẫu lai hóa & không ở chế độ thu nhỏ)
  if (
    !compact &&
    kind === 'hybridization' &&
    layers.showAngles !== false &&
    sliderVal >= 25 &&
    model.angleArcSpec
  ) {
    const spec = model.angleArcSpec;
    const arcData = computeBondAngleArc3D(spec.vecA, spec.vecB, {
      center: spec.center || [0, 0, 0],
      radius: 0.72,
      segments: 20,
    });
    const cProj = P(spec.center || [0, 0, 0]);
    const arcPts = arcData.arcPoints3D.map(P);
    const arcMidProj = P(arcData.midPoint3D);
    // Đẩy nhãn góc ra NGOÀI cung theo tia phân giác để không đè liên kết hay ký hiệu nguyên tử (vd: C₂H₄ 120°)
    const outDx = arcMidProj.x - cProj.x;
    const outDy = arcMidProj.y - cProj.y;
    const outLen = Math.hypot(outDx, outDy) || 1;
    const pushPx = 28;
    const lblProj = {
      x: Math.max(36, Math.min(w - 36, arcMidProj.x + (outDx / outLen) * pushPx)),
      y: Math.max(24, Math.min(h - 24, arcMidProj.y + (outDy / outLen) * pushPx)),
    };
    const labelText = spec.label || `${arcData.degrees}°`;

    tasks.push([
      95,
      () => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cProj.x, cProj.y);
        arcPts.forEach((item) => ctx.lineTo(item.x, item.y));
        ctx.closePath();
        ctx.fillStyle = 'rgba(29, 78, 216, 0.10)';
        ctx.fill();

        ctx.beginPath();
        arcPts.forEach((item, idx) => (idx ? ctx.lineTo(item.x, item.y) : ctx.moveTo(item.x, item.y)));
        ctx.strokeStyle = CHEM_INK.xanh;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = `700 12px ${FONT_FAMILY}`;
        const tw = ctx.measureText(labelText).width + 12;
        const th = 20;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.strokeStyle = CHEM_INK.xanh;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(lblProj.x - tw / 2, lblProj.y - th / 2, tw, th, 8);
        } else {
          ctx.rect(lblProj.x - tw / 2, lblProj.y - th / 2, tw, th);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = CHEM_INK.navy;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, lblProj.x, lblProj.y + 0.5);
        ctx.restore();
      },
    ]);
  }

  // 8. Trục tọa độ x, y, z (x sang phải, y lên trên, z hướng người xem; nửa âm nét đứt, nửa dương nét liền có mũi tên)
  if (showAxes && axisLen > 0) {
    [
      ['x', [1, 0, 0]],
      ['y', [0, 1, 0]],
      ['z', [0, 0, 1]],
    ].forEach(([axisName, vec]) => {
      const Q = (k) => P([vec[0] * axisLen * k, vec[1] * axisLen * k, vec[2] * axisLen * k]);
      const o = P([0, 0, 0]);
      const neg = Q(-0.92);
      const pos = Q(0.93);
      const tipStart = Q(0.8);
      const ang = Math.atan2(pos.y - o.y, pos.x - o.x);

      const drawSeg = (a, b, dash) => {
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = compact ? 1.4 : 1.8;
        ctx.lineCap = 'butt';
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      };

      tasks.push([
        -9,
        () => {
          drawSeg(neg, o, [5, 4]);
          drawSeg(o, pos, []);
        },
      ]);

      tasks.push([
        99,
        () => {
          drawSeg(tipStart, pos, []);
          ctx.save();
          ctx.fillStyle = '#475569';
          const headLen = compact ? 7 : 9;
          ctx.beginPath();
          ctx.moveTo(pos.x + headLen * Math.cos(ang), pos.y + headLen * Math.sin(ang));
          [2.6, -2.6].forEach((aOff) =>
            ctx.lineTo(pos.x + (headLen - 2) * Math.cos(ang + aOff), pos.y + (headLen - 2) * Math.sin(ang + aOff)),
          );
          ctx.closePath();
          ctx.fill();

          const labelOffset = compact ? 14 : 20;
          const X = Math.max(10, Math.min(w - 10, pos.x + labelOffset * Math.cos(ang)));
          const Y = Math.max(10, Math.min(h - 10, pos.y + labelOffset * Math.sin(ang)));
          ctx.font = `italic 700 ${compact ? 14 : 18}px ${FONT_FAMILY}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#FFFFFF';
          ctx.strokeText(axisName, X, Y);
          ctx.fillStyle = CHEM_INK.navy;
          ctx.fillText(axisName, X, Y);
          ctx.restore();
        },
      ]);
    });
  }

  // 9. Dấu điện tích tổng của ion đa nguyên tử (NH₄⁺, H₃O⁺)
  if (scene.charge) {
    tasks.push([
      99,
      () => {
        ctx.save();
        ctx.fillStyle = CHEM_INK.navy;
        ctx.font = `800 ${compact ? 18 : 24}px ${FONT_FAMILY}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(scene.charge, Math.min(w - 24, w / 2 + S * bao * 0.78), Math.max(22, centerY - S * bao * 0.78));
        ctx.restore();
      },
    ]);
  }

  tasks.sort((a, b) => a[0] - b[0]).forEach((item) => item[1]());
  ctx.restore();
  return projectedAtoms;
}
