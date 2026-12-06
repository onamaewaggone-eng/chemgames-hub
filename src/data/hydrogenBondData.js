// ==================== DỮ LIỆU & LOGIC LIÊN KẾT HYDROGEN (HÓA HỌC 10 KNTT - BÀI 11) ====================
// Tuân thủ ARCHITECTURE.md:
// - 100% ký tự Unicode (H₂O, C₂H₅OH, CH₃COOH, NH₃, CH₄, H₂S, t°s, δ⁺, δ⁻, ···), không dùng LaTeX.
// - Dữ liệu Hóa học thuần túy, tuyệt đối không chứa mã màu HEX hay class CSS/Tailwind.

import { getBondOrder } from '../utils/helpers';
import { buildOptimalLewisSolution } from '../utils/chemEngine';
import { DATA_LEWIS } from './lewisData';

export const HBOND_ACTIVE_ELEMENTS = ['F', 'O', 'N'];
const HBOND_SET = new Set(HBOND_ACTIVE_ELEMENTS);

export const PAULING_ELECTRONEGATIVITY = {
  F: 3.98,
  O: 3.44,
  Cl: 3.16,
  N: 3.04,
  Br: 2.96,
  I: 2.66,
  S: 2.58,
  C: 2.55,
  H: 2.20,
  P: 2.19,
};

export const VALENCE_ELECTRONS = {
  H: 1,
  C: 4,
  N: 5,
  O: 6,
  F: 7,
  P: 5,
  S: 6,
  Cl: 7,
  Br: 7,
  I: 7,
};

export const HBOND_GROUPS = [
  {
    id: 'intermolecular',
    shortLabel: '1. Liên phân tử',
    label: 'Nhóm 1 — Liên kết Hydrogen liên phân tử',
    subtitle: 'Giữa các phân tử cùng loại hoặc khác loại (H₂O, C₂H₅OH, CH₃COOH)',
  },
  {
    id: 'intramolecular',
    shortLabel: '2. Nội phân tử',
    label: 'Nhóm 2 — Liên kết Hydrogen nội phân tử',
    subtitle: 'Khép vòng 6 cạnh ngay trong 1 phân tử (o-nitrophenol, salicylic acid)',
  },
  {
    id: 'exceptions',
    shortLabel: '3. Ngoại lệ & Đối chứng',
    label: 'Nhóm 3 — Ngoại lệ & Chất đối chứng (Chống học rập khuôn)',
    subtitle: 'NH₃, HF và các chất không tạo liên kết hydrogen (CH₄, H₂S, HCl)',
  },
];

// ==================== 1. HÌNH HỌC THAO TÁC CỤM PHÂN TỬ (CHỌN VÙNG, NHÂN BẢN, XOAY, LẬT) ====================

export function isCovalentEdge(edge) {
  return Boolean(edge && edge.type !== 'hbond' && edge.type !== 'ionic');
}

/**
 * Tìm toàn bộ nguyên tử thuộc cùng 1 phân tử cộng hóa trị với startNodeId (BFS qua các cạnh cộng hóa trị).
 */
export function findConnectedMoleculeIds(startNodeId, edges) {
  const visited = new Set();
  if (!startNodeId) return visited;
  const queue = [startNodeId];
  visited.add(startNodeId);

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const e of edges || []) {
      if (!isCovalentEdge(e)) continue;
      const next = e.from === cur ? e.to : e.to === cur ? e.from : null;
      if (next && !visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

/**
 * Tìm khoảng cách số liên kết cộng hóa trị ngắn nhất giữa 2 nguyên tử (Infinity nếu khác phân tử).
 */
export function getCovalentBondDistance(fromId, toId, edges) {
  if (!fromId || !toId) return Infinity;
  if (fromId === toId) return 0;
  const visited = new Set([fromId]);
  const queue = [{ id: fromId, dist: 0 }];

  while (queue.length > 0) {
    const { id, dist } = queue.shift();
    for (const e of edges || []) {
      if (!isCovalentEdge(e)) continue;
      const next = e.from === id ? e.to : e.to === id ? e.from : null;
      if (!next || visited.has(next)) continue;
      if (next === toId) return dist + 1;
      visited.add(next);
      queue.push({ id: next, dist: dist + 1 });
    }
  }
  return Infinity;
}

/**
 * Tính khung bao Bounding Box quanh danh sách nguyên tử đang được chọn.
 */
export function getClusterBoundingBox(selectedNodes, padding = 28) {
  if (!Array.isArray(selectedNodes) || selectedNodes.length === 0) return null;
  const xs = selectedNodes.map((n) => n.x);
  const ys = selectedNodes.map((n) => n.y);
  const rawMinX = Math.min(...xs);
  const rawMaxX = Math.max(...xs);
  const rawMinY = Math.min(...ys);
  const rawMaxY = Math.max(...ys);

  const minX = rawMinX - padding;
  const maxX = rawMaxX + padding;
  const minY = rawMinY - padding;
  const maxY = rawMaxY + padding;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(48, maxX - minX),
    height: Math.max(48, maxY - minY),
    cx: (rawMinX + rawMaxX) / 2,
    cy: (rawMinY + rawMaxY) / 2,
  };
}

/**
 * Lọc danh sách ID nguyên tử nằm trong hình chữ nhật kéo chọn (Marquee).
 */
export function getNodesInMarquee(nodes, rect) {
  if (!rect || !Array.isArray(nodes)) return [];
  const x1 = Math.min(rect.x1, rect.x2);
  const x2 = Math.max(rect.x1, rect.x2);
  const y1 = Math.min(rect.y1, rect.y2);
  const y2 = Math.max(rect.y1, rect.y2);

  return nodes
    .filter((n) => n.x >= x1 - 12 && n.x <= x2 + 12 && n.y >= y1 - 12 && n.y <= y2 + 12)
    .map((n) => n.id);
}

/**
 * Xoay tọa độ (x, y) của các nguyên tử trong selectedIdSet quanh tâm center một góc angleDeg (độ).
 * Ký hiệu nguyên tố (el) giữ nguyên thuộc tính chuỗi nên khi render luôn đứng thẳng chuẩn, không bị lật ngược chữ.
 */
export function rotateNodesAroundCenter(nodes, selectedIdSet, angleDeg, customCenter = null) {
  const idSet = selectedIdSet instanceof Set ? selectedIdSet : new Set(selectedIdSet || []);
  const targets = nodes.filter((n) => idSet.has(n.id));
  if (targets.length === 0) return nodes;

  const box = customCenter || getClusterBoundingBox(targets, 0);
  const { cx, cy } = box;
  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  return nodes.map((n) => {
    if (!idSet.has(n.id)) return n;
    const dx = n.x - cx;
    const dy = n.y - cy;
    return {
      ...n,
      x: Math.round((cx + dx * cosA - dy * sinA) * 10) / 10,
      y: Math.round((cy + dx * sinA + dy * cosA) * 10) / 10,
    };
  });
}

/**
 * Lật ngang ('horizontal') hoặc lật dọc ('vertical') cụm nguyên tử quanh tâm vùng chọn.
 * Chỉ đổi tọa độ (x, y), giữ nguyên chiều đọc chuẩn của ký hiệu hóa học.
 */
export function flipNodesAcrossAxis(nodes, selectedIdSet, axis = 'horizontal', customCenter = null) {
  const idSet = selectedIdSet instanceof Set ? selectedIdSet : new Set(selectedIdSet || []);
  const targets = nodes.filter((n) => idSet.has(n.id));
  if (targets.length === 0) return nodes;

  const box = customCenter || getClusterBoundingBox(targets, 0);
  const { cx, cy } = box;

  return nodes.map((n) => {
    if (!idSet.has(n.id)) return n;
    return {
      ...n,
      x: axis === 'horizontal' ? Math.round((2 * cx - n.x) * 10) / 10 : n.x,
      y: axis === 'vertical' ? Math.round((2 * cy - n.y) * 10) / 10 : n.y,
    };
  });
}

/**
 * Tạo bản sao (Clipboard / Nhân bản) của cụm nguyên tử và các liên kết nội bộ bên trong cụm.
 */
export function extractClusterSnapshot(nodes, edges, selectedIdSet) {
  const idSet = selectedIdSet instanceof Set ? selectedIdSet : new Set(selectedIdSet || []);
  const pickedNodes = (nodes || []).filter((n) => idSet.has(n.id)).map((n) => ({ ...n }));
  const pickedEdges = (edges || [])
    .filter((e) => idSet.has(e.from) && idSet.has(e.to))
    .map((e) => ({ ...e }));
  return { nodes: pickedNodes, edges: pickedEdges };
}

/**
 * Dán / Nhân bản một snapshot cụm phân tử vào danh sách hiện có với độ lệch (dx, dy) và ID mới.
 */
export function instantiateClusterSnapshot(snapshot, offset = { dx: 110, dy: 42 }, uidPrefix = null) {
  if (!snapshot || !Array.isArray(snapshot.nodes) || snapshot.nodes.length === 0) {
    return { addedNodes: [], addedEdges: [], newSelectedIds: [] };
  }
  const stamp = uidPrefix || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const idMap = new Map();

  const addedNodes = snapshot.nodes.map((n, idx) => {
    const newId = `n_${stamp}_${idx}`;
    idMap.set(n.id, newId);
    return {
      ...n,
      id: newId,
      x: Math.round((n.x + (offset.dx ?? 110)) * 10) / 10,
      y: Math.round((n.y + (offset.dy ?? 42)) * 10) / 10,
    };
  });

  const addedEdges = (snapshot.edges || [])
    .filter((e) => idMap.has(e.from) && idMap.has(e.to))
    .map((e, idx) => ({
      ...e,
      id: `e_${stamp}_${idx}`,
      from: idMap.get(e.from),
      to: idMap.get(e.to),
    }));

  return {
    addedNodes,
    addedEdges,
    newSelectedIds: addedNodes.map((n) => n.id),
  };
}

export function duplicateCluster(nodes, edges, selectedIdSet, offset = { dx: 110, dy: 42 }, uidPrefix = null) {
  const snap = extractClusterSnapshot(nodes, edges, selectedIdSet);
  const { addedNodes, addedEdges, newSelectedIds } = instantiateClusterSnapshot(snap, offset, uidPrefix);
  return {
    nodes: [...nodes, ...addedNodes],
    edges: [...edges, ...addedEdges],
    newSelectedIds,
  };
}

// ==================== 2. KIỂM TRA HỢP LỆ & BẮT DÍNH THÔNG MINH LIÊN KẾT HYDROGEN ====================

/**
 * Tính số electron tự do hiệu dụng của nguyên tử (nếu loneE chưa gán thủ công và autoFallback=true thì tính từ hóa trị).
 */
export function getEffectiveLoneElectrons(node, edges, autoFallback = false) {
  if (!node) return 0;
  if (typeof node.loneE === 'number' && (!autoFallback || node.loneE > 0)) {
    return node.loneE;
  }
  if (!autoFallback) return node.loneE || 0;

  const baseV = VALENCE_ELECTRONS[node.el] || 0;
  const chargeNum = parseInt(node.charge || '0', 10) || 0;
  const covEdges = (edges || []).filter((e) => isCovalentEdge(e) && (e.from === node.id || e.to === node.id));
  let usedE = 0;
  for (const e of covEdges) {
    if (e.type === 'dative') {
      if (e.from === node.id) usedE += 2;
    } else if (e.type === 'double_dative') {
      usedE += 2;
      if (e.from === node.id) usedE += 2;
    } else {
      usedE += getBondOrder(e.type);
    }
  }
  return Math.max(0, baseV - chargeNum - usedE);
}

/**
 * Tính góc đặt các cặp electron tự do (chỉ xét các liên kết cộng hóa trị để cặp e riêng không bị xô lệch khi nối ···).
 */
export function computeCovalentLoneAngles(node, allNodes, edges, slotCount) {
  if (!node || slotCount <= 0) return [];
  const bondAngles = (edges || [])
    .filter((e) => isCovalentEdge(e) && (e.from === node.id || e.to === node.id))
    .map((e) => {
      const other = (allNodes || []).find((n) => n.id === (e.from === node.id ? e.to : e.from));
      if (!other) return null;
      return Math.atan2(other.y - node.y, other.x - node.x);
    })
    .filter((a) => a !== null)
    .sort((a, b) => a - b);

  if (bondAngles.length === 0) {
    return [-Math.PI / 2, Math.PI / 2, Math.PI, 0].slice(0, slotCount);
  }

  const gaps = [];
  for (let i = 0; i < bondAngles.length; i++) {
    const start = bondAngles[i];
    const end = i < bondAngles.length - 1 ? bondAngles[i + 1] : bondAngles[0] + Math.PI * 2;
    const size = end - start;
    if (size > 0.05) gaps.push({ start, size, count: 0 });
  }
  if (gaps.length === 0) {
    return [-Math.PI / 2, Math.PI / 2, Math.PI, 0].slice(0, slotCount);
  }

  for (let s = 0; s < slotCount; s++) {
    let bestGap = gaps[0];
    let bestScore = -1;
    for (const g of gaps) {
      const score = g.size / (g.count + 1);
      if (score > bestScore) {
        bestScore = score;
        bestGap = g;
      }
    }
    if (bestGap) bestGap.count += 1;
  }

  const angles = [];
  for (const g of gaps) {
    for (let j = 0; j < g.count; j++) {
      angles.push(g.start + (g.size * (j + 1)) / (g.count + 1));
    }
  }
  return angles;
}

/**
 * Tọa độ thực trên SVG của từng cặp electron tự do (••) trên 1 nguyên tử.
 */
export function computeLonePairWorldSlots(node, allNodes, edges, radius = 29.5) {
  if (!node) return [];
  const pairCount = Math.floor((node.loneE || 0) / 2);
  if (pairCount <= 0) return [];
  const angles = computeCovalentLoneAngles(node, allNodes, edges, pairCount);
  return angles.map((angle, slotIndex) => ({
    nodeId: node.id,
    el: node.el,
    slotIndex,
    angle,
    x: node.x + Math.cos(angle) * radius,
    y: node.y + Math.sin(angle) * radius,
  }));
}

/**
 * Phân tích điều kiện H linh động (đang liên kết cộng hóa trị trực tiếp với F, O, hoặc N).
 */
export function getHydrogenDonorInfo(hNode, nodes, edges) {
  if (!hNode || hNode.el !== 'H') {
    return { isPolarDonor: false, donorHeavy: null, reason: 'Nguyên tử này không phải là nguyên tử H.' };
  }

  const covNeighbors = (edges || [])
    .filter((e) => isCovalentEdge(e) && (e.from === hNode.id || e.to === hNode.id))
    .map((e) => (nodes || []).find((n) => n.id === (e.from === hNode.id ? e.to : e.from)))
    .filter(Boolean);

  if (covNeighbors.length === 0) {
    return {
      isPolarDonor: false,
      donorHeavy: null,
      reason: 'Nguyên tử H này chưa nối liên kết cộng hóa trị trực tiếp với F, O hoặc N nên chưa mang điện tích dương từng phần δ⁺ đủ lớn.',
    };
  }

  const fonNeighbor = covNeighbors.find((n) => HBOND_SET.has(n.el));
  if (fonNeighbor) {
    return {
      isPolarDonor: true,
      donorHeavy: fonNeighbor,
      reason: `H liên kết trực tiếp với ${fonNeighbor.el} (độ âm điện lớn) nên mang δ⁺ linh động.`,
    };
  }

  const other = covNeighbors[0];
  if (other.el === 'C') {
    return {
      isPolarDonor: false,
      donorHeavy: other,
      reason: 'Không tạo được liên kết hydrogen! Nguyên tử H đang liên kết với C (χ = 2,55 gần bằng H = 2,20): liên kết C–H hầu như không phân cực nên H không đủ δ⁺ linh động.',
    };
  }
  if (other.el === 'S') {
    return {
      isPolarDonor: false,
      donorHeavy: other,
      reason: 'Không tạo được liên kết hydrogen! Trong H₂S, nguyên tử S có độ âm điện nhỏ (χ = 2,58) và bán kính lớn (chu kì 3) nên liên kết S–H phân cực yếu, không tạo được liên kết hydrogen.',
    };
  }
  if (other.el === 'Cl' || other.el === 'Br' || other.el === 'I') {
    return {
      isPolarDonor: false,
      donorHeavy: other,
      reason: `Không tạo được liên kết hydrogen! Trong H${other.el}, nguyên tử ${other.el} có bán kính nguyên tử lớn làm mật độ điện tích âm phân tán, lực hút tĩnh điện không đủ tạo liên kết hydrogen.`,
    };
  }

  return {
    isPolarDonor: false,
    donorHeavy: other,
    reason: `Không tạo được liên kết hydrogen! Nguyên tử H phải liên kết cộng hóa trị trực tiếp với F, O hoặc N (hiện đang nối với ${other.el}).`,
  };
}

/**
 * Kiểm tra khả năng nhận liên kết hydrogen của nguyên tử F, O, N (dựa trên cặp electron tự do còn trống).
 */
export function getAcceptorLonePairInfo(yNode, edges) {
  if (!yNode || !HBOND_SET.has(yNode.el)) {
    return {
      canAccept: false,
      totalPairs: 0,
      usedHBonds: 0,
      freePairs: 0,
      reason: yNode
        ? `Không tạo được liên kết hydrogen! Nguyên tử ${yNode.el} không thuộc nhóm {F, O, N} có độ âm điện lớn và bán kính nhỏ.`
        : 'Thiếu nguyên tử nhận liên kết hydrogen.',
    };
  }

  const totalPairs = Math.floor((yNode.loneE || 0) / 2);
  const usedHBonds = (edges || []).filter(
    (e) => e.type === 'hbond' && (e.from === yNode.id || e.to === yNode.id),
  ).length;
  const freePairs = Math.max(0, totalPairs - usedHBonds);

  if (totalPairs === 0) {
    return {
      canAccept: false,
      totalPairs: 0,
      usedHBonds,
      freePairs: 0,
      reason: `Không tạo được liên kết hydrogen! Nguyên tử ${yNode.el} hiện không còn cặp electron tự do (••) nào chưa liên kết (hoặc chưa chấm cặp e tự do).`,
    };
  }

  if (freePairs <= 0) {
    return {
      canAccept: false,
      totalPairs,
      usedHBonds,
      freePairs: 0,
      reason: `Nguyên tử ${yNode.el} chỉ có ${totalPairs} cặp electron tự do (••) và đã nhận tối đa ${usedHBonds}/${totalPairs} liên kết hydrogen — không còn cặp e riêng trống!`,
    };
  }

  return {
    canAccept: true,
    totalPairs,
    usedHBonds,
    freePairs,
    reason: `Nguyên tử ${yNode.el} còn ${freePairs}/${totalPairs} cặp electron tự do (••) sẵn sàng nhận liên kết hydrogen.`,
  };
}

export const SP3_RING_STRAIN_MSG =
  'Hai phân tử có nguyên tử O/N lai hóa sp³ không thể tự khép vòng 2 liên kết hydrogen với nhau do sức căng góc liên kết lớn — hãy nối sang một phân tử thứ 3 để mở rộng mạng lưới!';

/**
 * Nhận diện tập hợp các nguyên tử thuộc nhóm chức carboxylic acid (–COOH: O=C–O–H) trong 1 phân tử.
 * Chỉ khi CẢ HAI phân tử đều tương tác qua nhóm –COOH (như CH₃COOH, HCOOH) mới tạo được vòng dimer đôi 8 cạnh.
 */
export function getCarboxylicAcidAtomIds(molNodeIds, nodes, edges) {
  const carboxylAtomIds = new Set();
  if (!molNodeIds || molNodeIds.size === 0) return carboxylAtomIds;

  const nodeById = new Map((nodes || []).map((n) => [n.id, n]));
  const covEdges = (edges || []).filter(
    (e) => isCovalentEdge(e) && molNodeIds.has(e.from) && molNodeIds.has(e.to),
  );

  for (const nid of molNodeIds) {
    const cNode = nodeById.get(nid);
    if (!cNode || cNode.el !== 'C') continue;

    const inc = covEdges.filter((e) => e.from === cNode.id || e.to === cNode.id);
    const doubleOs = inc
      .filter((e) => e.type === 'double')
      .map((e) => nodeById.get(e.from === cNode.id ? e.to : e.from))
      .filter((n) => n && n.el === 'O');
    if (doubleOs.length === 0) continue;

    const singleOs = inc
      .filter((e) => e.type === 'single')
      .map((e) => nodeById.get(e.from === cNode.id ? e.to : e.from))
      .filter((n) => n && n.el === 'O' && !doubleOs.some((d) => d.id === n.id));

    for (const oHyd of singleOs) {
      const hAttached = covEdges
        .filter((e) => e.type === 'single' && (e.from === oHyd.id || e.to === oHyd.id))
        .map((e) => nodeById.get(e.from === oHyd.id ? e.to : e.from))
        .filter((n) => n && n.el === 'H');

      if (hAttached.length > 0) {
        carboxylAtomIds.add(cNode.id);
        doubleOs.forEach((d) => carboxylAtomIds.add(d.id));
        carboxylAtomIds.add(oHyd.id);
        hAttached.forEach((h) => carboxylAtomIds.add(h.id));
      }
    }
  }

  return carboxylAtomIds;
}

export function hasCarboxylicAcidGroup(molNodeIds, nodes, edges) {
  return getCarboxylicAcidAtomIds(molNodeIds, nodes, edges).size > 0;
}

/**
 * Kiểm tra toàn diện điều kiện tạo Liên kết Hydrogen (···) giữa 2 nguyên tử bất kỳ (hỗ trợ kéo theo cả 2 chiều H ↔ F/O/N).
 * Trả về { ok: boolean, donorH, acceptorY, isIntramolecular, reason }.
 */
export function validateHydrogenBond(nodeA, nodeB, nodes, edges) {
  if (!nodeA || !nodeB) {
    return { ok: false, reason: 'Hãy chọn nguyên tử H(δ⁺) và cặp electron tự do của F, O hoặc N.' };
  }
  if (nodeA.id === nodeB.id) {
    return { ok: false, reason: 'Không thể nối liên kết hydrogen trên cùng 1 nguyên tử!' };
  }

  // Trường hợp cả 2 đều không phải H (ví dụ bấm O với O hoặc N với O)
  if (nodeA.el !== 'H' && nodeB.el !== 'H') {
    return {
      ok: false,
      reason: `Không thể nối trực tiếp ${nodeA.el} ··· ${nodeB.el}! Liên kết hydrogen phải nối từ nguyên tử H(δ⁺) linh động tới cặp electron tự do (••) của F, O hoặc N.`,
    };
  }

  // Trường hợp cả 2 đều là H
  if (nodeA.el === 'H' && nodeB.el === 'H') {
    return {
      ok: false,
      reason: 'Hai nguyên tử H không thể tạo liên kết hydrogen với nhau — cần nối từ H(δ⁺) tới cặp electron tự do (••) trên F, O hoặc N!',
    };
  }

  const donorH = nodeA.el === 'H' ? nodeA : nodeB;
  const acceptorY = nodeA.el === 'H' ? nodeB : nodeA;

  // 1. Kiểm tra điều kiện H linh động (gắn trực tiếp với F, O, N)
  const donorInfo = getHydrogenDonorInfo(donorH, nodes, edges);
  if (!donorInfo.isPolarDonor) {
    return { ok: false, donorH, acceptorY, reason: donorInfo.reason };
  }

  // 2. Không nối vào chính nguyên tử F/O/N đang liên kết cộng hóa trị trực tiếp với H đó
  if (donorInfo.donorHeavy && donorInfo.donorHeavy.id === acceptorY.id) {
    return {
      ok: false,
      donorH,
      acceptorY,
      reason: `Nguyên tử H này đã liên kết cộng hóa trị trực tiếp với chính nguyên tử ${acceptorY.el} đó rồi — hãy nối sang cặp e riêng (••) của nguyên tử F, O, N khác!`,
    };
  }

  // 3. Kiểm tra nguyên tử nhận thuộc {F, O, N}
  if (!HBOND_SET.has(acceptorY.el)) {
    if (acceptorY.el === 'Cl' || acceptorY.el === 'S' || acceptorY.el === 'Br' || acceptorY.el === 'I') {
      return {
        ok: false,
        donorH,
        acceptorY,
        reason: `Không tạo được liên kết hydrogen với ${acceptorY.el}! Nguyên tử ${acceptorY.el} có bán kính lớn (mật độ điện tích âm phân tán), chỉ F, O hoặc N còn cặp e riêng mới nhận liên kết hydrogen.`,
      };
    }
    if (acceptorY.el === 'C') {
      return {
        ok: false,
        donorH,
        acceptorY,
        reason: 'Không tạo được liên kết hydrogen với C! Nguyên tử C có độ âm điện nhỏ (2,55) và không có cặp e tự do âm điện mạnh như F, O, N.',
      };
    }
    return {
      ok: false,
      donorH,
      acceptorY,
      reason: `Nguyên tử ${acceptorY.el} không thỏa điều kiện nhận liên kết hydrogen (chỉ F, O hoặc N có cặp e tự do).`,
    };
  }

  // 4. Kiểm tra trùng lặp cạnh H-bond đã tồn tại
  const duplicate = (edges || []).some(
    (e) =>
      e.type === 'hbond' &&
      ((e.from === donorH.id && e.to === acceptorY.id) || (e.from === acceptorY.id && e.to === donorH.id)),
  );
  if (duplicate) {
    return {
      ok: false,
      donorH,
      acceptorY,
      reason: 'Liên kết hydrogen (···) giữa 2 vị trí này đã được nối rồi!',
    };
  }

  // 5. Mỗi nguyên tử H(δ⁺) chỉ tham gia tối đa 1 liên kết hydrogen điển hình
  const existingOnH = (edges || []).filter(
    (e) => e.type === 'hbond' && (e.from === donorH.id || e.to === donorH.id),
  ).length;
  if (existingOnH >= 1) {
    return {
      ok: false,
      donorH,
      acceptorY,
      reason: 'Nguyên tử H(δ⁺) này đã tham gia 1 liên kết hydrogen rồi — hãy chọn nguyên tử H linh động khác!',
    };
  }

  // 6. Kiểm tra liên phân tử vs. nội phân tử
  const covDist = getCovalentBondDistance(donorH.id, acceptorY.id, edges);
  const isIntramolecular = Number.isFinite(covDist);
  if (isIntramolecular) {
    if (covDist < 4) {
      return {
        ok: false,
        donorH,
        acceptorY,
        reason: 'Không tạo liên kết hydrogen nội phân tử trong phân tử nhỏ này vì vòng khép quá căng (khoảng cách < 5 cạnh)! Hãy nhân bản thêm phân tử thứ 2 để nối liên kết hydrogen liên phân tử.',
      };
    }
    const geomDist = Math.hypot(donorH.x - acceptorY.x, donorH.y - acceptorY.y);
    if (geomDist > 215) {
      return {
        ok: false,
        donorH,
        acceptorY,
        reason: 'Hai nhóm chức nằm quá xa nhau trong không gian (tương tự đồng phân meta/para) nên không thể khép vòng liên kết hydrogen nội phân tử!',
      };
    }
  }

  // 7. Kiểm tra cặp electron tự do còn trống trên nguyên tử F, O, N nhận
  const accInfo = getAcceptorLonePairInfo(acceptorY, edges);
  if (!accInfo.canAccept) {
    return {
      ok: false,
      donorH,
      acceptorY,
      reason: accInfo.reason,
    };
  }

  // 8. Chặn tạo vòng đôi 2 liên kết hydrogen giữa cùng 1 cặp phân tử không phải dimer carboxylic acid (–COOH)
  if (!isIntramolecular) {
    const molDonor = findConnectedMoleculeIds(donorH.id, edges);
    const molAcceptor = findConnectedMoleculeIds(acceptorY.id, edges);
    const existingPairHBonds = (edges || []).filter(
      (e) =>
        e.type === 'hbond' &&
        ((molDonor.has(e.from) && molAcceptor.has(e.to)) ||
          (molAcceptor.has(e.from) && molDonor.has(e.to))),
    );

    if (existingPairHBonds.length >= 1) {
      const donorCoohIds = getCarboxylicAcidAtomIds(molDonor, nodes, edges);
      const acceptorCoohIds = getCarboxylicAcidAtomIds(molAcceptor, nodes, edges);
      const isValidCarboxylicDimer =
        donorCoohIds.size > 0 &&
        acceptorCoohIds.size > 0 &&
        donorCoohIds.has(donorH.id) &&
        acceptorCoohIds.has(acceptorY.id) &&
        existingPairHBonds.every(
          (e) =>
            (donorCoohIds.has(e.from) && acceptorCoohIds.has(e.to)) ||
            (acceptorCoohIds.has(e.from) && donorCoohIds.has(e.to)),
        );

      if (!isValidCarboxylicDimer) {
        return {
          ok: false,
          donorH,
          acceptorY,
          reason: SP3_RING_STRAIN_MSG,
        };
      }

      if (existingPairHBonds.length >= 2) {
        return {
          ok: false,
          donorH,
          acceptorY,
          reason:
            'Hai phân tử carboxylic acid (–COOH) chỉ tạo tối đa 2 liên kết hydrogen đối xứng khép vòng dimer 8 cạnh — hãy nối sang phân tử khác nếu muốn mở rộng!',
        };
      }
    }
  }

  return {
    ok: true,
    donorH,
    acceptorY,
    isIntramolecular,
    reason: isIntramolecular
      ? `Hợp lệ! Liên kết hydrogen nội phân tử ${donorInfo.donorHeavy.el}–H(δ⁺) ··· :${acceptorY.el}(δ⁻) khép vòng bền.`
      : `Hợp lệ! Liên kết hydrogen liên phân tử ${donorInfo.donorHeavy.el}–H(δ⁺) ··· :${acceptorY.el}(δ⁻).`,
  };
}

/**
 * Tính nhãn phân cực từng phần δ⁺ / δ⁻ trên từng nguyên tử phục vụ trực quan hóa.
 */
export function computeAtomPartialCharges(nodes, edges) {
  const result = {};
  for (const node of nodes || []) {
    if (node.el === 'H') {
      const info = getHydrogenDonorInfo(node, nodes, edges);
      if (info.isPolarDonor) {
        result[node.id] = 'δ⁺';
      }
    } else if (HBOND_SET.has(node.el)) {
      // Nguyên tử N trung tâm nhóm -NO₂ đang cho cặp e (dativeOut > 0, loneE === 0) mang điện dương hình thức, không gắn δ⁻
      const dativeOut = (edges || []).some((e) => e.type === 'dative' && e.from === node.id);
      if (!dativeOut || (node.loneE || 0) >= 2) {
        result[node.id] = 'δ⁻';
      }
    }
  }
  return result;
}

/**
 * Smart Snap: Khi người dùng đang kéo dây liên kết hydrogen từ startNode đến tọa độ (worldX, worldY),
 * tìm mục tiêu bắt dính gần nhất (ưu tiên bắt dính thẳng vào cặp e riêng •• của F/O/N hoặc tâm H linh động).
 */
export function findNearestHBondSnapTarget(startNode, worldX, worldY, nodes, edges, snapRadius = 46) {
  if (!startNode) return null;
  let best = null;
  let bestDist = snapRadius;

  for (const cand of nodes || []) {
    if (cand.id === startNode.id) continue;

    // Nếu bắt đầu từ H -> ưu tiên bắt dính vào tọa độ cặp e riêng (••) của F, O, N
    if (startNode.el === 'H' && HBOND_SET.has(cand.el)) {
      const slots = computeLonePairWorldSlots(cand, nodes, edges);
      for (const slot of slots) {
        const dSlot = Math.hypot(worldX - slot.x, worldY - slot.y);
        if (dSlot < bestDist) {
          bestDist = dSlot;
          best = { targetNode: cand, snapX: slot.x, snapY: slot.y, slotIndex: slot.slotIndex };
        }
      }
    }

    const dCenter = Math.hypot(worldX - cand.x, worldY - cand.y);
    if (dCenter < bestDist) {
      bestDist = dCenter;
      best = { targetNode: cand, snapX: cand.x, snapY: cand.y, slotIndex: null };
    }
  }

  if (!best) return null;
  const check = validateHydrogenBond(startNode, best.targetNode, nodes, edges);
  return {
    ...best,
    valid: check.ok,
    reason: check.reason,
  };
}

// ==================== 3. BUILDER PHÂN TỬ MẪU CHO BỘ THƯ VIỆN 3 NHÓM ====================

function makeWaterMolecule(prefix, ox, oy, h1Dx, h1Dy, h2Dx, h2Dy) {
  return {
    nodes: [
      { id: `${prefix}_o`, el: 'O', x: ox, y: oy, loneE: 4, charge: '' },
      { id: `${prefix}_h1`, el: 'H', x: ox + h1Dx, y: oy + h1Dy, loneE: 0, charge: '' },
      { id: `${prefix}_h2`, el: 'H', x: ox + h2Dx, y: oy + h2Dy, loneE: 0, charge: '' },
    ],
    edges: [
      { id: `e_${prefix}_1`, from: `${prefix}_o`, to: `${prefix}_h1`, type: 'single' },
      { id: `e_${prefix}_2`, from: `${prefix}_o`, to: `${prefix}_h2`, type: 'single' },
    ],
  };
}

function makeEthanolMolecule(prefix, baseX, baseY, flipRight = false) {
  const dir = flipRight ? -1 : 1;
  const c1x = baseX;
  const c2x = baseX + 68 * dir;
  const ox = baseX + 138 * dir;
  const ohx = ox + 52 * dir;
  const ohy = baseY - 24;

  return {
    nodes: [
      { id: `${prefix}_c1`, el: 'C', x: c1x, y: baseY, loneE: 0, charge: '' },
      { id: `${prefix}_h1a`, el: 'H', x: c1x - 50 * dir, y: baseY, loneE: 0, charge: '' },
      { id: `${prefix}_h1b`, el: 'H', x: c1x, y: baseY - 50, loneE: 0, charge: '' },
      { id: `${prefix}_h1c`, el: 'H', x: c1x, y: baseY + 50, loneE: 0, charge: '' },
      { id: `${prefix}_c2`, el: 'C', x: c2x, y: baseY, loneE: 0, charge: '' },
      { id: `${prefix}_h2a`, el: 'H', x: c2x, y: baseY - 50, loneE: 0, charge: '' },
      { id: `${prefix}_h2b`, el: 'H', x: c2x, y: baseY + 50, loneE: 0, charge: '' },
      { id: `${prefix}_o`, el: 'O', x: ox, y: baseY, loneE: 4, charge: '' },
      { id: `${prefix}_ho`, el: 'H', x: ohx, y: ohy, loneE: 0, charge: '' },
    ],
    edges: [
      { id: `e_${prefix}_cc`, from: `${prefix}_c1`, to: `${prefix}_c2`, type: 'single' },
      { id: `e_${prefix}_c1a`, from: `${prefix}_c1`, to: `${prefix}_h1a`, type: 'single' },
      { id: `e_${prefix}_c1b`, from: `${prefix}_c1`, to: `${prefix}_h1b`, type: 'single' },
      { id: `e_${prefix}_c1c`, from: `${prefix}_c1`, to: `${prefix}_h1c`, type: 'single' },
      { id: `e_${prefix}_c2a`, from: `${prefix}_c2`, to: `${prefix}_h2a`, type: 'single' },
      { id: `e_${prefix}_c2b`, from: `${prefix}_c2`, to: `${prefix}_h2b`, type: 'single' },
      { id: `e_${prefix}_co`, from: `${prefix}_c2`, to: `${prefix}_o`, type: 'single' },
      { id: `e_${prefix}_oh`, from: `${prefix}_o`, to: `${prefix}_ho`, type: 'single' },
    ],
  };
}

function makeAceticAcidMolecule(prefix, facingRight = true) {
  if (facingRight) {
    return {
      nodes: [
        { id: `${prefix}_cm`, el: 'C', x: 155, y: 225, loneE: 0, charge: '' },
        { id: `${prefix}_hm1`, el: 'H', x: 103, y: 225, loneE: 0, charge: '' },
        { id: `${prefix}_hm2`, el: 'H', x: 155, y: 173, loneE: 0, charge: '' },
        { id: `${prefix}_hm3`, el: 'H', x: 155, y: 277, loneE: 0, charge: '' },
        { id: `${prefix}_cc`, el: 'C', x: 230, y: 225, loneE: 0, charge: '' },
        { id: `${prefix}_odb`, el: 'O', x: 282, y: 165, loneE: 4, charge: '' },
        { id: `${prefix}_ooh`, el: 'O', x: 282, y: 285, loneE: 4, charge: '' },
        { id: `${prefix}_hoh`, el: 'H', x: 346, y: 285, loneE: 0, charge: '' },
      ],
      edges: [
        { id: `e_${prefix}_cc`, from: `${prefix}_cm`, to: `${prefix}_cc`, type: 'single' },
        { id: `e_${prefix}_m1`, from: `${prefix}_cm`, to: `${prefix}_hm1`, type: 'single' },
        { id: `e_${prefix}_m2`, from: `${prefix}_cm`, to: `${prefix}_hm2`, type: 'single' },
        { id: `e_${prefix}_m3`, from: `${prefix}_cm`, to: `${prefix}_hm3`, type: 'single' },
        { id: `e_${prefix}_co2`, from: `${prefix}_cc`, to: `${prefix}_odb`, type: 'double' },
        { id: `e_${prefix}_co1`, from: `${prefix}_cc`, to: `${prefix}_ooh`, type: 'single' },
        { id: `e_${prefix}_oh`, from: `${prefix}_ooh`, to: `${prefix}_hoh`, type: 'single' },
      ],
    };
  }
  return {
    nodes: [
      { id: `${prefix}_cm`, el: 'C', x: 645, y: 225, loneE: 0, charge: '' },
      { id: `${prefix}_hm1`, el: 'H', x: 697, y: 225, loneE: 0, charge: '' },
      { id: `${prefix}_hm2`, el: 'H', x: 645, y: 173, loneE: 0, charge: '' },
      { id: `${prefix}_hm3`, el: 'H', x: 645, y: 277, loneE: 0, charge: '' },
      { id: `${prefix}_cc`, el: 'C', x: 570, y: 225, loneE: 0, charge: '' },
      { id: `${prefix}_ooh`, el: 'O', x: 518, y: 165, loneE: 4, charge: '' },
      { id: `${prefix}_hoh`, el: 'H', x: 454, y: 165, loneE: 0, charge: '' },
      { id: `${prefix}_odb`, el: 'O', x: 518, y: 285, loneE: 4, charge: '' },
    ],
    edges: [
      { id: `e_${prefix}_cc`, from: `${prefix}_cm`, to: `${prefix}_cc`, type: 'single' },
      { id: `e_${prefix}_m1`, from: `${prefix}_cm`, to: `${prefix}_hm1`, type: 'single' },
      { id: `e_${prefix}_m2`, from: `${prefix}_cm`, to: `${prefix}_hm2`, type: 'single' },
      { id: `e_${prefix}_m3`, from: `${prefix}_cm`, to: `${prefix}_hm3`, type: 'single' },
      { id: `e_${prefix}_co1`, from: `${prefix}_cc`, to: `${prefix}_ooh`, type: 'single' },
      { id: `e_${prefix}_oh`, from: `${prefix}_ooh`, to: `${prefix}_hoh`, type: 'single' },
      { id: `e_${prefix}_co2`, from: `${prefix}_cc`, to: `${prefix}_odb`, type: 'double' },
    ],
  };
}

function makeOrthoBenzeneCore(prefix, cx = 315, cy = 235, r = 68) {
  // C1 (góc -30° trên-phải) & C2 (góc +30° dưới-phải) mang 2 nhóm thế ortho
  const degs = [-30, 30, 90, 150, 210, -90];
  const cNodes = degs.map((d, idx) => {
    const rad = (d * Math.PI) / 180;
    return {
      id: `${prefix}_c${idx + 1}`,
      el: 'C',
      x: Math.round(cx + Math.cos(rad) * r),
      y: Math.round(cy + Math.sin(rad) * r),
      loneE: 0,
      charge: '',
    };
  });

  // 4 nguyên tử H gắn vào C3, C4, C5, C6
  const hDegs = [
    { cIdx: 3, deg: 90 },
    { cIdx: 4, deg: 150 },
    { cIdx: 5, deg: 210 },
    { cIdx: 6, deg: -90 },
  ];
  const hNodes = hDegs.map(({ cIdx, deg }) => {
    const rad = (deg * Math.PI) / 180;
    return {
      id: `${prefix}_hc${cIdx}`,
      el: 'H',
      x: Math.round(cx + Math.cos(rad) * (r + 50)),
      y: Math.round(cy + Math.sin(rad) * (r + 50)),
      loneE: 0,
      charge: '',
    };
  });

  const ringEdges = [
    { id: `e_${prefix}_r12`, from: `${prefix}_c1`, to: `${prefix}_c2`, type: 'double' },
    { id: `e_${prefix}_r23`, from: `${prefix}_c2`, to: `${prefix}_c3`, type: 'single' },
    { id: `e_${prefix}_r34`, from: `${prefix}_c3`, to: `${prefix}_c4`, type: 'double' },
    { id: `e_${prefix}_r45`, from: `${prefix}_c4`, to: `${prefix}_c5`, type: 'single' },
    { id: `e_${prefix}_r56`, from: `${prefix}_c5`, to: `${prefix}_c6`, type: 'double' },
    { id: `e_${prefix}_r61`, from: `${prefix}_c6`, to: `${prefix}_c1`, type: 'single' },
    ...hDegs.map(({ cIdx }) => ({
      id: `e_${prefix}_hc${cIdx}`,
      from: `${prefix}_c${cIdx}`,
      to: `${prefix}_hc${cIdx}`,
      type: 'single',
    })),
  ];

  return { nodes: [...cNodes, ...hNodes], edges: ringEdges };
}

function makeAmmoniaMolecule(prefix, nx, ny) {
  // 3 liên kết N–H hướng sang phải / trên-phải / dưới-phải -> cặp e riêng duy nhất hướng sang trái (180°)
  return {
    nodes: [
      { id: `${prefix}_n`, el: 'N', x: nx, y: ny, loneE: 2, charge: '' },
      { id: `${prefix}_h1`, el: 'H', x: nx + 56, y: ny, loneE: 0, charge: '' },
      { id: `${prefix}_h2`, el: 'H', x: nx + 24, y: ny - 52, loneE: 0, charge: '' },
      { id: `${prefix}_h3`, el: 'H', x: nx + 24, y: ny + 52, loneE: 0, charge: '' },
    ],
    edges: [
      { id: `e_${prefix}_1`, from: `${prefix}_n`, to: `${prefix}_h1`, type: 'single' },
      { id: `e_${prefix}_2`, from: `${prefix}_n`, to: `${prefix}_h2`, type: 'single' },
      { id: `e_${prefix}_3`, from: `${prefix}_n`, to: `${prefix}_h3`, type: 'single' },
    ],
  };
}

function mergeMolecules(molList, extraEdges = []) {
  const nodes = [];
  const edges = [];
  for (const m of molList) {
    nodes.push(...m.nodes);
    edges.push(...m.edges);
  }
  edges.push(...extraEdges);
  return { nodes, edges };
}

function validateAllCurrentHBonds(nodes, edges) {
  const hEdges = (edges || []).filter((e) => e.type === 'hbond');
  for (const he of hEdges) {
    const nA = nodes.find((n) => n.id === he.from);
    const nB = nodes.find((n) => n.id === he.to);
    const others = edges.filter((e) => e.id !== he.id);
    const res = validateHydrogenBond(nA, nB, nodes, others);
    if (!res.ok) return { ok: false, count: hEdges.length, reason: res.reason };
  }
  return { ok: true, count: hEdges.length };
}

// ==================== 4. DANH SÁCH 11 BÀI TẬP / MẪU TRONG 3 NHÓM ====================

export const HBOND_PRESETS = [
  // -------------------- NHÓM 1: LIÊN KẾT HYDROGEN LIÊN PHÂN TỬ --------------------
  {
    id: 'hbond_h2o_net',
    group: 'intermolecular',
    formula: 'H₂O',
    name: 'Nước — Mạng lưới tối đa 4 liên kết hydrogen / phân tử',
    boilingPoint: '100,0 °C',
    stateAt25C: 'Chất lỏng',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 4,
    keyTakeaway:
      'Mỗi phân tử H₂O trung tâm có 2 nguyên tử H(δ⁺) linh động và 2 cặp e riêng (••) trên O(δ⁻) → tạo tối đa 4 liên kết hydrogen tứ diện với 4 phân tử H₂O xung quanh.',
    stepByStepHint: [
      'Phân tử H₂O ở trung tâm có 2 nguyên tử H(δ⁺) hướng xuống và 2 cặp electron tự do (••) trên nguyên tử O(δ⁻) hướng lên.',
      'Chọn công cụ Liên kết Hydrogen (···), nối 2 nguyên tử H(δ⁺) của H₂O trung tâm tới cặp e riêng (••) trên O của 2 phân tử H₂O phía dưới.',
      'Nối tiếp 2 nguyên tử H(δ⁺) của 2 phân tử H₂O phía trên vào 2 cặp e riêng (••) trên O của phân tử H₂O trung tâm → đủ 4 liên kết hydrogen!',
    ],
    coreExplanation:
      'Nhờ tỉ lệ hoàn hảo 2 nguyên tử H linh động : 2 cặp electron tự do trên O, mỗi phân tử H₂O tạo được mạng lưới không gian 4 liên kết hydrogen bền vững, làm t°s của H₂O đạt 100,0 °C (cao vượt trội so với H₂S −60,7 °C) và làm nước đá có cấu trúc tinh thể tứ diện rỗng nhẹ hơn nước lỏng.',
    singleUnit: () => makeWaterMolecule('w0', 400, 225, -44, 34, 44, 34),
    scaffold: () => {
      const center = makeWaterMolecule('w0', 400, 220, -44, 34, 44, 34);
      const topLeft = makeWaterMolecule('w1', 248, 96, 52, 42, -52, 14);
      const topRight = makeWaterMolecule('w2', 552, 96, -52, 42, 52, 14);
      const botLeft = makeWaterMolecule('w3', 268, 344, -52, 20, 8, 52);
      const botRight = makeWaterMolecule('w4', 532, 344, 52, 20, -8, 52);
      return mergeMolecules([center, topLeft, topRight, botLeft, botRight]);
    },
    sample: () => {
      const base = HBOND_PRESETS[0].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_w_1', from: 'w1_h1', to: 'w0_o', type: 'hbond' },
          { id: 'hb_w_2', from: 'w2_h1', to: 'w0_o', type: 'hbond' },
          { id: 'hb_w_3', from: 'w0_h1', to: 'w3_o', type: 'hbond' },
          { id: 'hb_w_4', from: 'w0_h2', to: 'w4_o', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      const hEdges = edges.filter((e) => e.type === 'hbond');
      if (hEdges.length < 4) {
        return {
          ok: false,
          reason: `Mới nối được ${hEdges.length}/4 liên kết hydrogen! Hãy nối đủ 4 liên kết hydrogen quanh 1 phân tử H₂O trung tâm (2 H cho đi + 2 cặp e riêng trên O nhận về).`,
        };
      }
      // Tìm xem có ít nhất 1 phân tử H₂O đạt 4 liên kết hydrogen quanh nó không
      const oNodes = nodes.filter((n) => n.el === 'O');
      const hasTetraCenter = oNodes.some((o) => {
        const molIds = findConnectedMoleculeIds(o.id, edges);
        const touchCount = hEdges.filter((e) => molIds.has(e.from) || molIds.has(e.to)).length;
        return touchCount >= 4;
      });
      if (!hasTetraCenter) {
        return {
          ok: false,
          reason: 'Hãy nối để 1 phân tử H₂O trung tâm tham gia đủ 4 liên kết hydrogen (2 qua H linh động + 2 vào cặp e riêng của O)!',
        };
      }
      return {
        ok: true,
        label: 'Mạng lưới H₂O chuẩn xác: phân tử H₂O trung tâm đạt tối đa 4 liên kết hydrogen (2 H linh động + 2 cặp e riêng trên O)',
      };
    },
  },

  {
    id: 'hbond_etoh_pure',
    group: 'intermolecular',
    formula: 'C₂H₅OH',
    name: 'Ethylic alcohol — Liên kết H qua nhóm –OH',
    boilingPoint: '78,3 °C',
    stateAt25C: 'Chất lỏng',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 3,
    keyTakeaway:
      'Chỉ nguyên tử H thuộc nhóm –OH mới mang δ⁺ tạo được liên kết hydrogen; 5 nguyên tử H gắn với gốc hydrocarbon –C₂H₅ hoàn toàn không tạo được liên kết hydrogen!',
    stepByStepHint: [
      'Quan sát 2 phân tử C₂H₅OH: phân biệt rõ 1 nguyên tử H thuộc nhóm –OH với 5 nguyên tử H gắn vào C.',
      'Dùng công cụ Liên kết Hydrogen (···) nối từ nguyên tử H(δ⁺) của nhóm –OH phân tử bên trái sang cặp e riêng (••) trên nguyên tử O(δ⁻) của phân tử bên phải.',
      'Thử bấm vào H của gốc –C₂H₅ để kiểm chứng vì sao liên kết C–H không tạo được liên kết hydrogen.',
    ],
    coreExplanation:
      'Trong C₂H₅OH, chỉ nhóm –OH phân cực mạnh mới tham gia liên kết hydrogen liên phân tử, làm t°s tăng vọt lên 78,3 °C (cao hơn hẳn dimethyl ether CH₃–O–CH₃ không có H linh động, t°s = −24,8 °C).',
    singleUnit: () => makeEthanolMolecule('et1', 280, 230, false),
    scaffold: () => {
      const left = makeEthanolMolecule('et1', 145, 240, false);
      const right = {
        nodes: [
          { id: 'et2_o', el: 'O', x: 438, y: 206, loneE: 4, charge: '' },
          { id: 'et2_ho', el: 'H', x: 452, y: 150, loneE: 0, charge: '' },
          { id: 'et2_c2', el: 'C', x: 506, y: 228, loneE: 0, charge: '' },
          { id: 'et2_h2a', el: 'H', x: 522, y: 176, loneE: 0, charge: '' },
          { id: 'et2_h2b', el: 'H', x: 490, y: 280, loneE: 0, charge: '' },
          { id: 'et2_c1', el: 'C', x: 576, y: 248, loneE: 0, charge: '' },
          { id: 'et2_h1a', el: 'H', x: 628, y: 264, loneE: 0, charge: '' },
          { id: 'et2_h1b', el: 'H', x: 592, y: 196, loneE: 0, charge: '' },
          { id: 'et2_h1c', el: 'H', x: 560, y: 300, loneE: 0, charge: '' },
        ],
        edges: [
          { id: 'e_et2_oh', from: 'et2_o', to: 'et2_ho', type: 'single' },
          { id: 'e_et2_co', from: 'et2_c2', to: 'et2_o', type: 'single' },
          { id: 'e_et2_cc', from: 'et2_c1', to: 'et2_c2', type: 'single' },
          { id: 'e_et2_c2a', from: 'et2_c2', to: 'et2_h2a', type: 'single' },
          { id: 'e_et2_c2b', from: 'et2_c2', to: 'et2_h2b', type: 'single' },
          { id: 'e_et2_c1a', from: 'et2_c1', to: 'et2_h1a', type: 'single' },
          { id: 'e_et2_c1b', from: 'et2_c1', to: 'et2_h1b', type: 'single' },
          { id: 'e_et2_c1c', from: 'et2_c1', to: 'et2_h1c', type: 'single' },
        ],
      };
      return mergeMolecules([left, right]);
    },
    sample: () => {
      const base = HBOND_PRESETS[1].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_et_1', from: 'et1_ho', to: 'et2_o', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      if (chk.count < 1) {
        return {
          ok: false,
          reason: 'Hãy nối ít nhất 1 liên kết hydrogen (···) giữa H(δ⁺) của nhóm –OH phân tử C₂H₅OH này với cặp e riêng trên O(δ⁻) của phân tử C₂H₅OH kia!',
        };
      }
      return {
        ok: true,
        label: 'Liên kết hydrogen liên phân tử C₂H₅OH ··· C₂H₅OH chuẩn xác qua nhóm –OH',
      };
    },
  },

  {
    id: 'hbond_etoh_h2o',
    group: 'intermolecular',
    formula: 'C₂H₅OH ··· H₂O',
    name: 'Hỗn hợp C₂H₅OH & H₂O — Giải thích tính tan vô hạn trong nước',
    boilingPoint: 'Hỗn hợp đồng sôi 78,2 °C',
    stateAt25C: 'Tan vô hạn',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 3,
    keyTakeaway:
      'Phân tử C₂H₅OH vừa dùng cặp e riêng trên O(δ⁻) nhận H(δ⁺) của phân tử H₂O thứ nhất, vừa dùng H(δ⁺) của nhóm –OH nối sang O(δ⁻) của phân tử H₂O thứ hai tạo chuỗi mở bền vững (không khép vòng đôi trên cùng 1 phân tử H₂O) giúp rượu tan vô hạn!',
    stepByStepHint: [
      'Trên khung vẽ có 1 phân tử C₂H₅OH và 2 phân tử H₂O riêng biệt xếp dạng chuỗi mở.',
      'Nối H(δ⁺) của phân tử H₂O phía trên-phải vào cặp e riêng (••) trên nguyên tử O(δ⁻) của C₂H₅OH (đây là kiểu bền nhất: O(ethanol) ··· H(nước)).',
      'Nối tiếp H(δ⁺) của nhóm –OH trong C₂H₅OH sang cặp e riêng (••) trên O của phân tử H₂O thứ hai ở phía dưới-phải (chú ý không khép vòng 2 liên kết H vào cùng 1 phân tử H₂O)!',
    ],
    coreExplanation:
      'Trong dung dịch rượu – nước tồn tại đồng thời 4 kiểu liên kết hydrogen (rượu–rượu, nước–nước, rượu–nước và nước–rượu). Sự hình thành liên kết hydrogen mạnh giữa C₂H₅OH và H₂O giải thích vì sao ethylic alcohol tan vô hạn trong nước.',
    singleUnit: () => makeEthanolMolecule('mix_et', 250, 235, false),
    scaffold: () => {
      const et = makeEthanolMolecule('mix_et', 155, 240, false);
      // Chỉnh H của -OH hướng chếch xuống phải để hướng về H₂O thứ 2
      const hoNode = et.nodes.find((n) => n.id === 'mix_et_ho');
      if (hoNode) {
        hoNode.x = 345;
        hoNode.y = 274;
      }
      const wTop = makeWaterMolecule('mix_w1', 420, 118, -50, 42, 54, -8);
      const wBot = makeWaterMolecule('mix_w2', 475, 316, 54, -14, 18, 52);
      return mergeMolecules([et, wTop, wBot]);
    },
    sample: () => {
      const base = HBOND_PRESETS[2].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_mix_1', from: 'mix_w1_h1', to: 'mix_et_o', type: 'hbond' },
          { id: 'hb_mix_2', from: 'mix_et_ho', to: 'mix_w2_o', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      if (chk.count < 1) {
        return {
          ok: false,
          reason: 'Hãy nối liên kết hydrogen (···) giữa phân tử C₂H₅OH và phân tử H₂O (tốt nhất nối cả 2 chiều cho và nhận)!',
        };
      }
      // Kiểm tra có ít nhất 1 liên kết H giữa phân tử có C (rượu) và phân tử không có C (nước)
      const hasCross = edges
        .filter((e) => e.type === 'hbond')
        .some((e) => {
          const m1 = findConnectedMoleculeIds(e.from, edges);
          const m2 = findConnectedMoleculeIds(e.to, edges);
          const hasC1 = nodes.some((n) => m1.has(n.id) && n.el === 'C');
          const hasC2 = nodes.some((n) => m2.has(n.id) && n.el === 'C');
          return hasC1 !== hasC2;
        });
      if (!hasCross) {
        return {
          ok: false,
          reason: 'Hãy nối liên kết hydrogen (···) trực tiếp giữa C₂H₅OH và H₂O để minh họa tính tan vô hạn trong nước!',
        };
      }
      return {
        ok: true,
        label: 'Mô hình liên kết hydrogen C₂H₅OH ··· H₂O chuẩn xác (giải thích tính tan vô hạn)',
      };
    },
  },

  {
    id: 'hbond_ch3cooh_dimer',
    group: 'intermolecular',
    formula: 'CH₃COOH',
    name: 'Acetic acid — Dạng dimer vòng 2 phân tử liên kết đôi',
    boilingPoint: '118,0 °C',
    stateAt25C: 'Chất lỏng',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 2,
    keyTakeaway:
      'Hai phân tử CH₃COOH quay ngược đầu nhóm –COOH vào nhau tạo hệ dimer vòng 8 cạnh bền vững với 2 liên kết hydrogen đối xứng (–O–H ··· O=C).',
    stepByStepHint: [
      'Quan sát 2 phân tử CH₃COOH đối diện nhau (hoặc lấy 1 phân tử gốc rồi dùng Nhân bản + Xoay 90° × 2).',
      'Nối liên kết hydrogen thứ nhất từ H(δ⁺) nhóm –OH của phân tử trái sang cặp e riêng (••) trên nguyên tử O nối đôi (=O) của phân tử phải.',
      'Nối liên kết hydrogen thứ hai từ H(δ⁺) nhóm –OH của phân tử phải sang cặp e riêng (••) trên nguyên tử =O của phân tử trái → khép kín vòng dimer!',
    ],
    coreExplanation:
      'Nhờ tạo hệ dimer vòng khép kín gồm 2 liên kết hydrogen bền chặt ngay cả ở pha lỏng và pha hơi, CH₃COOH có nhiệt độ sôi 118,0 °C — cao hơn hẳn C₂H₅OH (78,3 °C) và propan-1-ol (97,2 °C) có khối lượng phân tử tương đương.',
    singleUnit: () => makeAceticAcidMolecule('ac1', true),
    scaffold: () => mergeMolecules([makeAceticAcidMolecule('ac1', true), makeAceticAcidMolecule('ac2', false)]),
    sample: () => {
      const base = HBOND_PRESETS[3].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_ac_1', from: 'ac1_hoh', to: 'ac2_odb', type: 'hbond' },
          { id: 'hb_ac_2', from: 'ac2_hoh', to: 'ac1_odb', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      if (chk.count < 2) {
        return {
          ok: false,
          reason: `Hệ dimer của CH₃COOH cần đủ 2 liên kết hydrogen đối xứng khép vòng giữa 2 phân tử (hiện có ${chk.count}/2)!`,
        };
      }
      return {
        ok: true,
        label: 'Hệ dimer vòng 8 cạnh của 2 phân tử CH₃COOH (2 liên kết hydrogen đôi) hoàn toàn chính xác',
      };
    },
  },

  // -------------------- NHÓM 2: LIÊN KẾT HYDROGEN NỘI PHÂN TỬ --------------------
  {
    id: 'hbond_onitrophenol',
    group: 'intramolecular',
    formula: 'o-O₂NC₆H₄OH',
    name: 'o-Nitrophenol — Liên kết Hydrogen nội phân tử khép vòng 6 cạnh',
    boilingPoint: '216,0 °C (thấp hơn đồng phân para 279,0 °C)',
    stateAt25C: 'Tinh thể rắn vàng nhạt',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 1,
    keyTakeaway:
      'Hai nhóm –OH và –NO₂ ở vị trí ortho (kề nhau) tự khép vòng 6 cạnh bằng liên kết hydrogen nội phân tử → giảm liên kết giữa các phân tử → t°s thấp hơn và độ tan trong nước kém hơn p-nitrophenol!',
    stepByStepHint: [
      'Xác định nhóm –OH (gắn ở C1 phía trên-phải vòng benzene) và nhóm –NO₂ (gắn ở C2 phía dưới-phải).',
      'Chọn công cụ Liên kết Hydrogen (···), kéo từ nguyên tử H(δ⁺) của nhóm –OH thẳng xuống cặp e riêng (••) trên nguyên tử O(δ⁻) gần nhất của nhóm –NO₂.',
      'Quan sát vòng chelate 6 cạnh (O–H···O=N–C–C) khép kín ngay bên trong 1 phân tử!',
    ],
    coreExplanation:
      'Do nhóm –OH của o-nitrophenol đã "bận" tạo liên kết hydrogen nội phân tử với nhóm –NO₂ kế bên nên ít tạo liên kết hydrogen với các phân tử cùng loại hoặc với H₂O. Hệ quả: o-nitrophenol có t°s thấp hơn hẳn (216 °C so với 279 °C của p-nitrophenol), dễ chưng cất lôi cuốn theo hơi nước và ít tan trong nước hơn đồng phân para.',
    singleUnit: () => HBOND_PRESETS[4].scaffold(),
    scaffold: () => {
      const ring = makeOrthoBenzeneCore('onp', 310, 238, 68);
      const subNodes = [
        { id: 'onp_oph', el: 'O', x: 444, y: 158, loneE: 4, charge: '' },
        { id: 'onp_hph', el: 'H', x: 482, y: 200, loneE: 0, charge: '' },
        { id: 'onp_n', el: 'N', x: 444, y: 318, loneE: 0, charge: '' },
        { id: 'onp_on1', el: 'O', x: 482, y: 274, loneE: 4, charge: '' },
        { id: 'onp_on2', el: 'O', x: 492, y: 368, loneE: 6, charge: '' },
      ];
      const subEdges = [
        { id: 'e_onp_co', from: 'onp_c1', to: 'onp_oph', type: 'single' },
        { id: 'e_onp_oh', from: 'onp_oph', to: 'onp_hph', type: 'single' },
        { id: 'e_onp_cn', from: 'onp_c2', to: 'onp_n', type: 'single' },
        { id: 'e_onp_no1', from: 'onp_n', to: 'onp_on1', type: 'double' },
        { id: 'e_onp_no2', from: 'onp_n', to: 'onp_on2', type: 'dative' },
      ];
      return { nodes: [...ring.nodes, ...subNodes], edges: [...ring.edges, ...subEdges] };
    },
    sample: () => {
      const base = HBOND_PRESETS[4].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_onp_intra', from: 'onp_hph', to: 'onp_on1', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      const intra = edges
        .filter((e) => e.type === 'hbond')
        .some((e) => Number.isFinite(getCovalentBondDistance(e.from, e.to, edges)));
      if (!intra) {
        return {
          ok: false,
          reason: 'Hãy nối liên kết hydrogen nội phân tử (···) khép vòng 6 cạnh giữa H(δ⁺) của nhóm –OH và O(δ⁻) của nhóm –NO₂ ngay trong cùng phân tử o-nitrophenol!',
        };
      }
      return {
        ok: true,
        label: 'Liên kết hydrogen nội phân tử khép vòng 6 cạnh trong o-nitrophenol chuẩn xác',
      };
    },
  },

  {
    id: 'hbond_salicylic',
    group: 'intramolecular',
    formula: 'o-HOC₆H₄COOH',
    name: 'Salicylic acid — Liên kết Hydrogen nội phân tử vòng 6 cạnh',
    boilingPoint: 't°nc = 158,6 °C (thăng hoa dễ hơn đồng phân para)',
    stateAt25C: 'Tinh thể rắn không màu',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 1,
    keyTakeaway:
      'Trong phân tử salicylic acid, nhóm –OH phenol ở vị trí ortho tạo liên kết hydrogen nội phân tử bền với nguyên tử =O của nhóm –COOH kế bên.',
    stepByStepHint: [
      'Nhận diện nhóm –OH phenol (ở C1 phía trên-phải) và nhóm –COOH (ở C2 phía dưới-phải).',
      'Dùng công cụ Liên kết Hydrogen (···) nối từ nguyên tử H(δ⁺) của nhóm –OH phenol xuống cặp e riêng (••) trên nguyên tử =O của nhóm –COOH.',
    ],
    coreExplanation:
      'Liên kết hydrogen nội phân tử vòng 6 cạnh làm bền hóa cấu trúc phẳng của salicylic acid, khiến độ tan trong nước lạnh của salicylic acid thấp hơn hẳn p-hydroxybenzoic acid.',
    singleUnit: () => HBOND_PRESETS[5].scaffold(),
    scaffold: () => {
      const ring = makeOrthoBenzeneCore('sal', 310, 238, 68);
      const subNodes = [
        { id: 'sal_oph', el: 'O', x: 444, y: 158, loneE: 4, charge: '' },
        { id: 'sal_hph', el: 'H', x: 482, y: 200, loneE: 0, charge: '' },
        { id: 'sal_cc', el: 'C', x: 444, y: 318, loneE: 0, charge: '' },
        { id: 'sal_odb', el: 'O', x: 482, y: 274, loneE: 4, charge: '' },
        { id: 'sal_oac', el: 'O', x: 488, y: 368, loneE: 4, charge: '' },
        { id: 'sal_hac', el: 'H', x: 540, y: 368, loneE: 0, charge: '' },
      ];
      const subEdges = [
        { id: 'e_sal_coph', from: 'sal_c1', to: 'sal_oph', type: 'single' },
        { id: 'e_sal_ohph', from: 'sal_oph', to: 'sal_hph', type: 'single' },
        { id: 'e_sal_cc', from: 'sal_c2', to: 'sal_cc', type: 'single' },
        { id: 'e_sal_cdb', from: 'sal_cc', to: 'sal_odb', type: 'double' },
        { id: 'e_sal_coac', from: 'sal_cc', to: 'sal_oac', type: 'single' },
        { id: 'e_sal_ohac', from: 'sal_oac', to: 'sal_hac', type: 'single' },
      ];
      return { nodes: [...ring.nodes, ...subNodes], edges: [...ring.edges, ...subEdges] };
    },
    sample: () => {
      const base = HBOND_PRESETS[5].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_sal_intra', from: 'sal_hph', to: 'sal_odb', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      const intra = edges
        .filter((e) => e.type === 'hbond')
        .some((e) => Number.isFinite(getCovalentBondDistance(e.from, e.to, edges)));
      if (!intra) {
        return {
          ok: false,
          reason: 'Hãy nối liên kết hydrogen nội phân tử (···) giữa H(δ⁺) của nhóm –OH phenol và nguyên tử =O(δ⁻) của nhóm –COOH!',
        };
      }
      return {
        ok: true,
        label: 'Liên kết hydrogen nội phân tử vòng 6 cạnh trong salicylic acid chuẩn xác',
      };
    },
  },

  // -------------------- NHÓM 3: NGOẠI LỆ & CHẤT ĐỐI CHỨNG (CHỐNG HỌC RẬP KHUÔN) --------------------
  {
    id: 'hbond_nh3',
    group: 'exceptions',
    formula: 'NH₃',
    name: 'Ammonia — Có liên kết H nhưng tối đa 2 LK/phân tử (thể khí ở đk thường)',
    boilingPoint: '−33,3 °C',
    stateAt25C: 'Chất khí (mùi khai)',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 2,
    keyTakeaway:
      'Bẫy kinh điển: Tuy NH₃ có tới 3 nguyên tử H(δ⁺), nhưng nguyên tử N chỉ có ĐÚNG 1 cặp electron tự do (••)! Do đó trung bình mỗi phân tử NH₃ chỉ tạo tối đa 2 liên kết hydrogen (1 nhận + 1 cho) → mạng lưới kém bền hơn H₂O → vẫn ở thể khí ở điều kiện thường (t°s = −33,3 °C).',
    stepByStepHint: [
      'Quan sát 3 phân tử NH₃ xếp thành chuỗi: mỗi nguyên tử N chỉ có duy nhất 1 cặp e tự do (••) hướng sang trái.',
      'Nối H(δ⁺) của phân tử NH₃ trái vào cặp e riêng (••) của N ở giữa, và nối H(δ⁺) của NH₃ giữa vào cặp e riêng (••) của N bên phải.',
      'Thử nối thêm 1 liên kết hydrogen thứ 2 vào cùng nguyên tử N để thấy hệ thống báo hết cặp e tự do!',
    ],
    coreExplanation:
      'Trong NH₃ tinh khiết, số cặp electron tự do là yếu tố giới hạn (tỉ lệ H linh động : cặp e riêng = 3 : 1). Mỗi N chỉ nhận tối đa 1 liên kết hydrogen và trung bình mỗi NH₃ chỉ cho 1 H → tối đa 2 liên kết hydrogen/phân tử, cộng thêm độ âm điện N (3,04) nhỏ hơn O (3,44) nên ở 25 °C NH₃ vẫn là chất khí (t°s = −33,3 °C).',
    singleUnit: () => makeAmmoniaMolecule('nh_0', 385, 225),
    scaffold: () =>
      mergeMolecules([
        makeAmmoniaMolecule('nh_1', 195, 225),
        makeAmmoniaMolecule('nh_2', 385, 225),
        makeAmmoniaMolecule('nh_3', 575, 225),
      ]),
    sample: () => {
      const base = HBOND_PRESETS[6].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_nh_12', from: 'nh_1_h1', to: 'nh_2_n', type: 'hbond' },
          { id: 'hb_nh_23', from: 'nh_2_h1', to: 'nh_3_n', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      if (chk.count < 2) {
        return {
          ok: false,
          reason: `Hãy nối chuỗi ít nhất 2 liên kết hydrogen giữa 3 phân tử NH₃ (hiện có ${chk.count}/2) để thấy rõ phân tử giữa chỉ nhận 1 và cho 1 (= 2 LK H)!`,
        };
      }
      return {
        ok: true,
        label: 'Chuẩn xác! Nguyên tử N chỉ có 1 cặp e tự do nên mỗi phân tử NH₃ tinh khiết chỉ tạo tối đa 2 liên kết hydrogen (t°s = −33,3 °C, thể khí)',
      };
    },
  },

  {
    id: 'hbond_hf',
    group: 'exceptions',
    formula: 'HF',
    name: 'Hydrogen fluoride — Mạch zig-zag nhưng sôi ở 19,5 °C (thể khí ở 25 °C)',
    boilingPoint: '19,5 °C',
    stateAt25C: 'Chất khí ở 25 °C (lỏng dưới 19,5 °C)',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: true,
    maxHBondsPerMolecule: 2,
    keyTakeaway:
      'Dù F có 3 cặp e riêng và χ lớn nhất (3,98), mỗi phân tử HF chỉ có 1 nguyên tử H linh động duy nhất → chỉ tạo mạch zig-zag (2 LK H/phân tử), không tạo được mạng không gian 3D như H₂O → t°s = 19,5 °C (ở 25 °C HF là chất khí!).',
    stepByStepHint: [
      'Quan sát 3 phân tử HF xếp lệch góc zig-zag (~116°).',
      'Dùng công cụ Liên kết Hydrogen (···) nối H(δ⁺) của HF thứ nhất sang cặp e riêng (••) trên F(δ⁻) của HF thứ hai, và từ H(δ⁺) của HF thứ hai sang F(δ⁻) của HF thứ ba.',
    ],
    coreExplanation:
      'Trong HF tinh khiết, số nguyên tử H linh động là yếu tố giới hạn (chỉ có 1 H cho đi ứng với 3 cặp e riêng trên F). Do chỉ tạo chuỗi zig-zag (F–H···F–H···) thay vì mạng không gian 4 chiều như H₂O, t°s của HF là 19,5 °C (cao hơn hẳn HCl −84,9 °C nhưng vẫn thấp hơn H₂O 100 °C và ở 25 °C vẫn là chất khí).',
    singleUnit: () => ({
      nodes: [
        { id: 'hf1_f', el: 'F', x: 365, y: 235, loneE: 6, charge: '' },
        { id: 'hf1_h', el: 'H', x: 425, y: 195, loneE: 0, charge: '' },
      ],
      edges: [{ id: 'e_hf1', from: 'hf1_f', to: 'hf1_h', type: 'single' }],
    }),
    scaffold: () => ({
      nodes: [
        { id: 'hf1_f', el: 'F', x: 180, y: 255, loneE: 6, charge: '' },
        { id: 'hf1_h', el: 'H', x: 240, y: 212, loneE: 0, charge: '' },
        { id: 'hf2_f', el: 'F', x: 355, y: 165, loneE: 6, charge: '' },
        { id: 'hf2_h', el: 'H', x: 415, y: 208, loneE: 0, charge: '' },
        { id: 'hf3_f', el: 'F', x: 530, y: 255, loneE: 6, charge: '' },
        { id: 'hf3_h', el: 'H', x: 590, y: 212, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_hf1', from: 'hf1_f', to: 'hf1_h', type: 'single' },
        { id: 'e_hf2', from: 'hf2_f', to: 'hf2_h', type: 'single' },
        { id: 'e_hf3', from: 'hf3_f', to: 'hf3_h', type: 'single' },
      ],
    }),
    sample: () => {
      const base = HBOND_PRESETS[7].scaffold();
      return {
        nodes: base.nodes,
        edges: [
          ...base.edges,
          { id: 'hb_hf_12', from: 'hf1_h', to: 'hf2_f', type: 'hbond' },
          { id: 'hb_hf_23', from: 'hf2_h', to: 'hf3_f', type: 'hbond' },
        ],
      };
    },
    validate: (nodes, edges) => {
      const chk = validateAllCurrentHBonds(nodes, edges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      if (chk.count < 2) {
        return {
          ok: false,
          reason: `Hãy nối đủ 2 liên kết hydrogen (···) tạo mạch zig-zag giữa 3 phân tử HF (hiện có ${chk.count}/2)!`,
        };
      }
      return {
        ok: true,
        label: 'Mạch zig-zag (HF)ₙ chuẩn xác — t°s = 19,5 °C (thể khí ở 25 °C)',
      };
    },
  },

  {
    id: 'hbond_ch4',
    group: 'exceptions',
    formula: 'CH₄',
    name: 'Methane — Đối chứng KHÔNG tạo liên kết hydrogen',
    boilingPoint: '−161,5 °C',
    stateAt25C: 'Chất khí',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: false,
    maxHBondsPerMolecule: 0,
    keyTakeaway:
      'Chất đối chứng: C có độ âm điện nhỏ (2,55 ≈ H 2,20) nên liên kết C–H hầu như không phân cực và C không có cặp e tự do → CH₄ hoàn toàn KHÔNG tạo được liên kết hydrogen (chỉ có tương tác van der Waals rất yếu, t°s = −161,5 °C).',
    stepByStepHint: [
      'Thử dùng công cụ Liên kết Hydrogen (···) nối giữa 2 phân tử CH₄ để kiểm chứng cảnh báo hóa học.',
      'Sau khi kiểm chứng điều kiện không thỏa mãn, bấm nút "Kiểm tra" (giữ 0 liên kết hydrogen) để xác nhận kết luận đối chứng!',
    ],
    coreExplanation:
      'Thiếu cả 2 điều kiện cần và đủ của liên kết hydrogen: (1) H không liên kết với F, O, N nên không mang δ⁺ lớn; (2) nguyên tử trung tâm C đã dùng hết 4e hóa trị, không còn cặp electron tự do.',
    singleUnit: () => ({
      nodes: [
        { id: 'm1_c', el: 'C', x: 400, y: 225, loneE: 0, charge: '' },
        { id: 'm1_h1', el: 'H', x: 400, y: 170, loneE: 0, charge: '' },
        { id: 'm1_h2', el: 'H', x: 400, y: 280, loneE: 0, charge: '' },
        { id: 'm1_h3', el: 'H', x: 345, y: 225, loneE: 0, charge: '' },
        { id: 'm1_h4', el: 'H', x: 455, y: 225, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_m1_1', from: 'm1_c', to: 'm1_h1', type: 'single' },
        { id: 'e_m1_2', from: 'm1_c', to: 'm1_h2', type: 'single' },
        { id: 'e_m1_3', from: 'm1_c', to: 'm1_h3', type: 'single' },
        { id: 'e_m1_4', from: 'm1_c', to: 'm1_h4', type: 'single' },
      ],
    }),
    scaffold: () => ({
      nodes: [
        { id: 'm1_c', el: 'C', x: 265, y: 225, loneE: 0, charge: '' },
        { id: 'm1_h1', el: 'H', x: 265, y: 170, loneE: 0, charge: '' },
        { id: 'm1_h2', el: 'H', x: 265, y: 280, loneE: 0, charge: '' },
        { id: 'm1_h3', el: 'H', x: 210, y: 225, loneE: 0, charge: '' },
        { id: 'm1_h4', el: 'H', x: 320, y: 225, loneE: 0, charge: '' },
        { id: 'm2_c', el: 'C', x: 535, y: 225, loneE: 0, charge: '' },
        { id: 'm2_h1', el: 'H', x: 535, y: 170, loneE: 0, charge: '' },
        { id: 'm2_h2', el: 'H', x: 535, y: 280, loneE: 0, charge: '' },
        { id: 'm2_h3', el: 'H', x: 480, y: 225, loneE: 0, charge: '' },
        { id: 'm2_h4', el: 'H', x: 590, y: 225, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_m1_1', from: 'm1_c', to: 'm1_h1', type: 'single' },
        { id: 'e_m1_2', from: 'm1_c', to: 'm1_h2', type: 'single' },
        { id: 'e_m1_3', from: 'm1_c', to: 'm1_h3', type: 'single' },
        { id: 'e_m1_4', from: 'm1_c', to: 'm1_h4', type: 'single' },
        { id: 'e_m2_1', from: 'm2_c', to: 'm2_h1', type: 'single' },
        { id: 'e_m2_2', from: 'm2_c', to: 'm2_h2', type: 'single' },
        { id: 'e_m2_3', from: 'm2_c', to: 'm2_h3', type: 'single' },
        { id: 'e_m2_4', from: 'm2_c', to: 'm2_h4', type: 'single' },
      ],
    }),
    sample: () => HBOND_PRESETS[8].scaffold(),
    validate: (nodes, edges) => {
      const hCount = edges.filter((e) => e.type === 'hbond').length;
      if (hCount > 0) {
        return {
          ok: false,
          reason: 'CH₄ không thể có liên kết hydrogen! Hãy xóa các nét đứt không hợp lệ.',
        };
      }
      if (!nodes.some((n) => n.el === 'C')) {
        return { ok: false, reason: 'Hãy giữ phân tử đối chứng CH₄ trên khung vẽ trước khi xác nhận!' };
      }
      return {
        ok: true,
        label: 'Nhận biết chuẩn xác: CH₄ không có H linh động gắn với F/O/N và không có cặp e riêng → 0 liên kết hydrogen (t°s = −161,5 °C)',
      };
    },
  },

  {
    id: 'hbond_h2s',
    group: 'exceptions',
    formula: 'H₂S',
    name: 'Hydrogen sulfide — Đối chứng KHÔNG tạo liên kết hydrogen',
    boilingPoint: '−60,7 °C',
    stateAt25C: 'Chất khí (mùi trứng thối)',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: false,
    maxHBondsPerMolecule: 0,
    keyTakeaway:
      'Chất đối chứng cùng nhóm VIA với H₂O: Dù S có 2 cặp e riêng giống O, nhưng S có độ âm điện nhỏ (2,58) và bán kính lớn (chu kì 3) → KHÔNG tạo được liên kết hydrogen → ở 25 °C H₂S là chất khí (t°s = −60,7 °C, thấp hơn H₂O tới 160,7 °C!).',
    stepByStepHint: [
      'Thử kéo công cụ Liên kết Hydrogen (···) từ H của phân tử H₂S này sang cặp e riêng của S ở phân tử H₂S kia để xem giải thích.',
      'Bấm "Kiểm tra" để xác nhận chất đối chứng H₂S có 0 liên kết hydrogen!',
    ],
    coreExplanation:
      'Sự chênh lệch nhiệt độ sôi khổng lồ giữa H₂O (+100,0 °C) và H₂S (−60,7 °C) dù M(H₂S) = 34 > M(H₂O) = 18 chính là bằng chứng kinh điển nhất trong SGK Hóa 10 KNTT về vai trò của liên kết hydrogen.',
    singleUnit: () => ({
      nodes: [
        { id: 's1_s', el: 'S', x: 400, y: 215, loneE: 4, charge: '' },
        { id: 's1_h1', el: 'H', x: 352, y: 252, loneE: 0, charge: '' },
        { id: 's1_h2', el: 'H', x: 448, y: 252, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_s1_1', from: 's1_s', to: 's1_h1', type: 'single' },
        { id: 'e_s1_2', from: 's1_s', to: 's1_h2', type: 'single' },
      ],
    }),
    scaffold: () => ({
      nodes: [
        { id: 's1_s', el: 'S', x: 265, y: 215, loneE: 4, charge: '' },
        { id: 's1_h1', el: 'H', x: 218, y: 252, loneE: 0, charge: '' },
        { id: 's1_h2', el: 'H', x: 315, y: 252, loneE: 0, charge: '' },
        { id: 's2_s', el: 'S', x: 535, y: 215, loneE: 4, charge: '' },
        { id: 's2_h1', el: 'H', x: 488, y: 252, loneE: 0, charge: '' },
        { id: 's2_h2', el: 'H', x: 585, y: 252, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_s1_1', from: 's1_s', to: 's1_h1', type: 'single' },
        { id: 'e_s1_2', from: 's1_s', to: 's1_h2', type: 'single' },
        { id: 'e_s2_1', from: 's2_s', to: 's2_h1', type: 'single' },
        { id: 'e_s2_2', from: 's2_s', to: 's2_h2', type: 'single' },
      ],
    }),
    sample: () => HBOND_PRESETS[9].scaffold(),
    validate: (nodes, edges) => {
      const hCount = edges.filter((e) => e.type === 'hbond').length;
      if (hCount > 0) {
        return { ok: false, reason: 'H₂S không tạo được liên kết hydrogen do S có độ âm điện nhỏ và bán kính lớn!' };
      }
      if (!nodes.some((n) => n.el === 'S')) {
        return { ok: false, reason: 'Hãy giữ phân tử đối chứng H₂S trên khung vẽ trước khi xác nhận!' };
      }
      return {
        ok: true,
        label: 'Nhận biết chuẩn xác: H₂S không tạo liên kết hydrogen vì S có bán kính lớn & χ nhỏ (t°s = −60,7 °C)',
      };
    },
  },

  {
    id: 'hbond_hcl',
    group: 'exceptions',
    formula: 'HCl',
    name: 'Hydrogen chloride — Đối chứng KHÔNG tạo liên kết hydrogen',
    boilingPoint: '−84,9 °C',
    stateAt25C: 'Chất khí',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b11',
    canFormHBond: false,
    maxHBondsPerMolecule: 0,
    keyTakeaway:
      'Chất đối chứng cùng nhóm VIIA với HF: Dù Cl có độ âm điện khá lớn (3,16) và 3 cặp e riêng, nhưng bán kính nguyên tử Cl lớn (chu kì 3) làm mật độ điện tích âm phân tán → KHÔNG tạo được liên kết hydrogen (t°s = −84,9 °C so với HF +19,5 °C).',
    stepByStepHint: [
      'Thử kéo công cụ Liên kết Hydrogen (···) giữa H của phân tử HCl thứ nhất và cặp e riêng của Cl ở phân tử HCl thứ hai.',
      'Đọc giải thích vì sao Cl không thỏa điều kiện bán kính nhỏ, sau đó bấm "Kiểm tra" để ghi nhận!',
    ],
    coreExplanation:
      'So sánh HF (+19,5 °C) và HCl (−84,9 °C): liên kết hydrogen chỉ hình thành bền vững với các nguyên tố chu kì 2 có độ âm điện lớn và bán kính nguyên tử nhỏ (F, O, N). Sang chu kì 3 (Cl, S), bán kính lớn khiến mật độ điện tích không đủ tập trung.',
    singleUnit: () => ({
      nodes: [
        { id: 'cl1_h', el: 'H', x: 368, y: 225, loneE: 0, charge: '' },
        { id: 'cl1_cl', el: 'Cl', x: 432, y: 225, loneE: 6, charge: '' },
      ],
      edges: [{ id: 'e_cl1', from: 'cl1_h', to: 'cl1_cl', type: 'single' }],
    }),
    scaffold: () => ({
      nodes: [
        { id: 'cl1_h', el: 'H', x: 215, y: 225, loneE: 0, charge: '' },
        { id: 'cl1_cl', el: 'Cl', x: 280, y: 225, loneE: 6, charge: '' },
        { id: 'cl2_h', el: 'H', x: 485, y: 225, loneE: 0, charge: '' },
        { id: 'cl2_cl', el: 'Cl', x: 550, y: 225, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e_cl1', from: 'cl1_h', to: 'cl1_cl', type: 'single' },
        { id: 'e_cl2', from: 'cl2_h', to: 'cl2_cl', type: 'single' },
      ],
    }),
    sample: () => HBOND_PRESETS[10].scaffold(),
    validate: (nodes, edges) => {
      const hCount = edges.filter((e) => e.type === 'hbond').length;
      if (hCount > 0) {
        return { ok: false, reason: 'HCl không tạo được liên kết hydrogen do bán kính nguyên tử Cl lớn!' };
      }
      if (!nodes.some((n) => n.el === 'Cl')) {
        return { ok: false, reason: 'Hãy giữ phân tử đối chứng HCl trên khung vẽ trước khi xác nhận!' };
      }
      return {
        ok: true,
        label: 'Nhận biết chuẩn xác: HCl không tạo liên kết hydrogen vì bán kính nguyên tử Cl lớn (t°s = −84,9 °C)',
      };
    },
  },
];

// ==================== 5. BỘ TRỘN & NHẬP NHANH HỖN HỢP CHẤT TỰ DO (SANDBOX TAB 3) ====================

export const HBOND_MIX_QUICK_CHIPS = [
  'H₂O',
  'NH₃',
  'HF',
  'C₂H₅OH',
  'CH₃OH',
  'CH₃COOH',
  'HCOOH',
  'CH₃NH₂',
  'CH₃OCH₃',
  'H₂S',
  'HCl',
  'CH₄',
];

const SUB_MAP = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

const DIGIT_TO_SUB = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
};

function normalizeFormulaKey(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/[₀-₉]/g, (c) => SUB_MAP[c] || c)
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '');
}

function prettifyDisplayFormula(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/([A-Za-z)\]])(\d+)/g, (_, p1, digits) => {
    const sub = digits.replace(/\d/g, (d) => DIGIT_TO_SUB[d] || d);
    return `${p1}${sub}`;
  });
}

/**
 * Tách chuỗi hỗn hợp tự do (hỗ trợ hệ số và dấu phân cách +, phẩy, chấm phẩy, ···):
 * Ví dụ: "H2O + NH3 + HF", "2 H2O, C2H5OH", "CH3COOH + 2 H2O", "NH4+ + H2O".
 */
export function parseMixtureSpecs(rawInput, maxTotalMolecules = 12) {
  const cleaned = String(rawInput ?? '')
    .trim()
    .replace(/···|\.\.\.|•/g, ',');

  if (!cleaned) {
    return {
      ok: false,
      error: 'Hãy nhập ít nhất 1 công thức phân tử (ví dụ: H2O + NH3 + HF hoặc 2 H2O, C2H5OH).',
    };
  }

  // Bảo vệ dấu '+' của ion ở cuối cụm (như NH4+ + H2O) bằng cách tách ' + ' có khoảng trắng trước,
  // sau đó tách dấu '+' nối liền trước hệ số/chữ cái hoa (như H2O+NH3).
  const step1 = cleaned
    .split(/[,;]+/)
    .flatMap((part) => part.split(/\s+\+\s+/))
    .flatMap((part) => part.split(/\+(?=\s*\d*\s*[A-Za-z(])/))
    .map((s) => s.trim())
    .filter(Boolean);

  if (step1.length === 0) {
    return { ok: false, error: 'Không tìm thấy công thức hóa học hợp lệ trong ô nhập.' };
  }

  const specs = [];
  let totalCount = 0;

  for (const token of step1) {
    const m = token.match(/^(\d+)\s*(.+)$/);
    let qty = 1;
    let formulaPart = token;
    if (m) {
      qty = parseInt(m[1], 10);
      formulaPart = m[2].trim();
    }
    if (!Number.isInteger(qty) || qty < 1) {
      return { ok: false, error: `Hệ số lượng chất trong "${token}" phải là số nguyên dương.` };
    }
    if (qty > maxTotalMolecules) {
      return {
        ok: false,
        error: `Hệ số "${qty}" quá lớn — tối đa ${maxTotalMolecules} phân tử trên bảng vẽ để đảm bảo quan sát rõ ràng.`,
      };
    }
    totalCount += qty;
    if (totalCount > maxTotalMolecules) {
      return {
        ok: false,
        error: `Tổng số phân tử (${totalCount}) vượt giới hạn ${maxTotalMolecules} phân tử/lần thả — hãy giảm hệ số để hình không bị chật!`,
      };
    }
    specs.push({
      qty,
      rawFormula: formulaPart,
      displayFormula: prettifyDisplayFormula(formulaPart),
    });
  }

  return { ok: true, specs, totalCount };
}

// Mẫu cấu trúc nhóm chức chuẩn xác cho các phân tử hữu cơ & vô cơ phổ biến trong bài Liên kết Hydrogen
function buildCuratedFunctionalTemplate(normKey) {
  const upper = normKey.toUpperCase();

  if (upper === 'H2O' || upper === 'HOH') {
    return makeWaterMolecule('t', 0, 0, -44, 34, 44, 34);
  }
  if (upper === 'NH3') {
    return makeAmmoniaMolecule('t', 0, 0);
  }
  if (upper === 'HF') {
    return {
      nodes: [
        { id: 't_f', el: 'F', x: -30, y: 0, loneE: 6, charge: '' },
        { id: 't_h', el: 'H', x: 30, y: 0, loneE: 0, charge: '' },
      ],
      edges: [{ id: 'e_t_1', from: 't_f', to: 't_h', type: 'single' }],
    };
  }
  if (upper === 'HCL' || upper === 'HBR' || upper === 'HI') {
    const hal = upper === 'HCL' ? 'Cl' : upper === 'HBR' ? 'Br' : 'I';
    return {
      nodes: [
        { id: 't_h', el: 'H', x: -32, y: 0, loneE: 0, charge: '' },
        { id: 't_x', el: hal, x: 32, y: 0, loneE: 6, charge: '' },
      ],
      edges: [{ id: 'e_t_1', from: 't_h', to: 't_x', type: 'single' }],
    };
  }
  if (upper === 'H2S') {
    return {
      nodes: [
        { id: 't_s', el: 'S', x: 0, y: -12, loneE: 4, charge: '' },
        { id: 't_h1', el: 'H', x: -46, y: 26, loneE: 0, charge: '' },
        { id: 't_h2', el: 'H', x: 46, y: 26, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_1', from: 't_s', to: 't_h1', type: 'single' },
        { id: 'e_t_2', from: 't_s', to: 't_h2', type: 'single' },
      ],
    };
  }
  if (upper === 'CH4') {
    return HBOND_PRESETS.find((p) => p.id === 'hbond_ch4').singleUnit();
  }
  if (upper === 'C2H5OH' || upper === 'CH3CH2OH' || upper === 'C2H6O') {
    return makeEthanolMolecule('t', -68, 0, false);
  }
  if (upper === 'CH3OH' || upper === 'CH4O') {
    return {
      nodes: [
        { id: 't_c', el: 'C', x: -42, y: 0, loneE: 0, charge: '' },
        { id: 't_h1', el: 'H', x: -92, y: 0, loneE: 0, charge: '' },
        { id: 't_h2', el: 'H', x: -42, y: -50, loneE: 0, charge: '' },
        { id: 't_h3', el: 'H', x: -42, y: 50, loneE: 0, charge: '' },
        { id: 't_o', el: 'O', x: 26, y: 0, loneE: 4, charge: '' },
        { id: 't_ho', el: 'H', x: 76, y: -24, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_1', from: 't_c', to: 't_h1', type: 'single' },
        { id: 'e_t_2', from: 't_c', to: 't_h2', type: 'single' },
        { id: 'e_t_3', from: 't_c', to: 't_h3', type: 'single' },
        { id: 'e_t_co', from: 't_c', to: 't_o', type: 'single' },
        { id: 'e_t_oh', from: 't_o', to: 't_ho', type: 'single' },
      ],
    };
  }
  if (upper === 'CH3COOH' || upper === 'CH3CO2H') {
    return makeAceticAcidMolecule('t', true);
  }
  if (upper === 'HCOOH' || upper === 'HCO2H') {
    return {
      nodes: [
        { id: 't_hc', el: 'H', x: -80, y: 0, loneE: 0, charge: '' },
        { id: 't_c', el: 'C', x: -24, y: 0, loneE: 0, charge: '' },
        { id: 't_odb', el: 'O', x: 24, y: -54, loneE: 4, charge: '' },
        { id: 't_ooh', el: 'O', x: 24, y: 54, loneE: 4, charge: '' },
        { id: 't_hoh', el: 'H', x: 84, y: 54, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_ch', from: 't_c', to: 't_hc', type: 'single' },
        { id: 'e_t_cdb', from: 't_c', to: 't_odb', type: 'double' },
        { id: 'e_t_co', from: 't_c', to: 't_ooh', type: 'single' },
        { id: 'e_t_oh', from: 't_ooh', to: 't_hoh', type: 'single' },
      ],
    };
  }
  if (upper === 'CH3NH2') {
    return {
      nodes: [
        { id: 't_c', el: 'C', x: -42, y: 0, loneE: 0, charge: '' },
        { id: 't_h1', el: 'H', x: -92, y: 0, loneE: 0, charge: '' },
        { id: 't_h2', el: 'H', x: -42, y: -50, loneE: 0, charge: '' },
        { id: 't_h3', el: 'H', x: -42, y: 50, loneE: 0, charge: '' },
        { id: 't_n', el: 'N', x: 28, y: 0, loneE: 2, charge: '' },
        { id: 't_hn1', el: 'H', x: 74, y: -36, loneE: 0, charge: '' },
        { id: 't_hn2', el: 'H', x: 74, y: 36, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_1', from: 't_c', to: 't_h1', type: 'single' },
        { id: 'e_t_2', from: 't_c', to: 't_h2', type: 'single' },
        { id: 'e_t_3', from: 't_c', to: 't_h3', type: 'single' },
        { id: 'e_t_cn', from: 't_c', to: 't_n', type: 'single' },
        { id: 'e_t_nh1', from: 't_n', to: 't_hn1', type: 'single' },
        { id: 'e_t_nh2', from: 't_n', to: 't_hn2', type: 'single' },
      ],
    };
  }
  if (upper === 'CH3OCH3') {
    return {
      nodes: [
        { id: 't_c1', el: 'C', x: -64, y: 16, loneE: 0, charge: '' },
        { id: 't_h1a', el: 'H', x: -114, y: 16, loneE: 0, charge: '' },
        { id: 't_h1b', el: 'H', x: -64, y: -34, loneE: 0, charge: '' },
        { id: 't_h1c', el: 'H', x: -64, y: 66, loneE: 0, charge: '' },
        { id: 't_o', el: 'O', x: 0, y: -16, loneE: 4, charge: '' },
        { id: 't_c2', el: 'C', x: 64, y: 16, loneE: 0, charge: '' },
        { id: 't_h2a', el: 'H', x: 114, y: 16, loneE: 0, charge: '' },
        { id: 't_h2b', el: 'H', x: 64, y: -34, loneE: 0, charge: '' },
        { id: 't_h2c', el: 'H', x: 64, y: 66, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_oc1', from: 't_o', to: 't_c1', type: 'single' },
        { id: 'e_t_oc2', from: 't_o', to: 't_c2', type: 'single' },
        { id: 'e_t_1a', from: 't_c1', to: 't_h1a', type: 'single' },
        { id: 'e_t_1b', from: 't_c1', to: 't_h1b', type: 'single' },
        { id: 'e_t_1c', from: 't_c1', to: 't_h1c', type: 'single' },
        { id: 'e_t_2a', from: 't_c2', to: 't_h2a', type: 'single' },
        { id: 'e_t_2b', from: 't_c2', to: 't_h2b', type: 'single' },
        { id: 'e_t_2c', from: 't_c2', to: 't_h2c', type: 'single' },
      ],
    };
  }
  if (upper === 'CH3CHO') {
    return {
      nodes: [
        { id: 't_c1', el: 'C', x: -48, y: 12, loneE: 0, charge: '' },
        { id: 't_h1', el: 'H', x: -98, y: 12, loneE: 0, charge: '' },
        { id: 't_h2', el: 'H', x: -48, y: -38, loneE: 0, charge: '' },
        { id: 't_h3', el: 'H', x: -48, y: 62, loneE: 0, charge: '' },
        { id: 't_c2', el: 'C', x: 22, y: 12, loneE: 0, charge: '' },
        { id: 't_o', el: 'O', x: 64, y: -40, loneE: 4, charge: '' },
        { id: 't_hc', el: 'H', x: 68, y: 52, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_cc', from: 't_c1', to: 't_c2', type: 'single' },
        { id: 'e_t_1', from: 't_c1', to: 't_h1', type: 'single' },
        { id: 'e_t_2', from: 't_c1', to: 't_h2', type: 'single' },
        { id: 'e_t_3', from: 't_c1', to: 't_h3', type: 'single' },
        { id: 'e_t_co', from: 't_c2', to: 't_o', type: 'double' },
        { id: 'e_t_ch', from: 't_c2', to: 't_hc', type: 'single' },
      ],
    };
  }
  if (upper === 'CH3F') {
    return {
      nodes: [
        { id: 't_c', el: 'C', x: -18, y: 0, loneE: 0, charge: '' },
        { id: 't_f', el: 'F', x: 46, y: 0, loneE: 6, charge: '' },
        { id: 't_h1', el: 'H', x: -68, y: 0, loneE: 0, charge: '' },
        { id: 't_h2', el: 'H', x: -18, y: -50, loneE: 0, charge: '' },
        { id: 't_h3', el: 'H', x: -18, y: 50, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_cf', from: 't_c', to: 't_f', type: 'single' },
        { id: 'e_t_1', from: 't_c', to: 't_h1', type: 'single' },
        { id: 'e_t_2', from: 't_c', to: 't_h2', type: 'single' },
        { id: 'e_t_3', from: 't_c', to: 't_h3', type: 'single' },
      ],
    };
  }
  if (upper === 'HOCH2CH2OH' || upper === 'C2H4(OH)2') {
    return {
      nodes: [
        { id: 't_ho1', el: 'H', x: -124, y: -30, loneE: 0, charge: '' },
        { id: 't_o1', el: 'O', x: -82, y: 0, loneE: 4, charge: '' },
        { id: 't_c1', el: 'C', x: -26, y: 0, loneE: 0, charge: '' },
        { id: 't_h1a', el: 'H', x: -26, y: -48, loneE: 0, charge: '' },
        { id: 't_h1b', el: 'H', x: -26, y: 48, loneE: 0, charge: '' },
        { id: 't_c2', el: 'C', x: 34, y: 0, loneE: 0, charge: '' },
        { id: 't_h2a', el: 'H', x: 34, y: -48, loneE: 0, charge: '' },
        { id: 't_h2b', el: 'H', x: 34, y: 48, loneE: 0, charge: '' },
        { id: 't_o2', el: 'O', x: 90, y: 0, loneE: 4, charge: '' },
        { id: 't_ho2', el: 'H', x: 132, y: -30, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e_t_oh1', from: 't_o1', to: 't_ho1', type: 'single' },
        { id: 'e_t_co1', from: 't_c1', to: 't_o1', type: 'single' },
        { id: 'e_t_cc', from: 't_c1', to: 't_c2', type: 'single' },
        { id: 'e_t_1a', from: 't_c1', to: 't_h1a', type: 'single' },
        { id: 'e_t_1b', from: 't_c1', to: 't_h1b', type: 'single' },
        { id: 'e_t_2a', from: 't_c2', to: 't_h2a', type: 'single' },
        { id: 'e_t_2b', from: 't_c2', to: 't_h2b', type: 'single' },
        { id: 'e_t_co2', from: 't_c2', to: 't_o2', type: 'single' },
        { id: 'e_t_oh2', from: 't_o2', to: 't_ho2', type: 'single' },
      ],
    };
  }
  if (upper === 'O-NITROPHENOL' || upper === 'O-O2NC6H4OH') {
    return HBOND_PRESETS.find((p) => p.id === 'hbond_onitrophenol').scaffold();
  }
  if (upper === 'SALICYLICACID' || upper === 'O-HOC6H4COOH') {
    return HBOND_PRESETS.find((p) => p.id === 'hbond_salicylic').scaffold();
  }

  return null;
}

/**
 * Sinh cấu trúc Lewis chuẩn (có đủ liên kết CHT và cặp electron riêng) cho 1 phân tử bất kỳ.
 * Tái sử dụng 3 tầng: (1) Mẫu nhóm chức hữu cơ/phổ biến -> (2) Ngân hàng DATA_LEWIS -> (3) buildOptimalLewisSolution của Tab 1.
 */
export function buildSingleMoleculeForHBond(rawFormula, uidPrefix = 'mix_0') {
  const normKey = normalizeFormulaKey(rawFormula);
  if (!normKey) {
    return { ok: false, error: 'Công thức rỗng.' };
  }

  let rawStruct = buildCuratedFunctionalTemplate(normKey);
  let displayFormula = prettifyDisplayFormula(rawFormula);

  // Tầng 2: Tra cứu ngân hàng 57 chất DATA_LEWIS
  if (!rawStruct) {
    const matchedLewis = DATA_LEWIS.find(
      (it) => !it.isIonic && !it.isSalt && normalizeFormulaKey(it.formula).toUpperCase() === normKey.toUpperCase(),
    );
    if (matchedLewis) {
      rawStruct = matchedLewis.sample();
      displayFormula = matchedLewis.formula;
    }
  }

  // Tầng 3: Tái sử dụng bộ sinh cấu trúc Lewis tự động của Tab 1 (chemEngine)
  if (!rawStruct) {
    const engineRes = buildOptimalLewisSolution(rawFormula);
    if (!engineRes.ok) {
      return {
        ok: false,
        error: `Không dựng được công thức "${rawFormula}": ${engineRes.error || 'công thức chưa hợp lệ.'}`,
      };
    }
    rawStruct = { nodes: engineRes.nodes, edges: engineRes.edges };
    displayFormula = engineRes.formula || displayFormula;
  }

  // Chuẩn hóa tâm về (0, 0), co khoảng cách nhẹ nếu phân tử lớn và cấp ID duy nhất
  const xs = rawStruct.nodes.map((n) => n.x);
  const ys = rawStruct.nodes.map((n) => n.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rawSpan = Math.max(maxX - minX, maxY - minY);
  const compactScale = rawSpan > 170 ? Math.max(0.76, 170 / rawSpan) : 1;

  const idMap = new Map();
  const centeredNodes = rawStruct.nodes.map((n, idx) => {
    const nid = `${uidPrefix}_n${idx}`;
    idMap.set(n.id, nid);
    return {
      ...n,
      id: nid,
      x: Math.round((n.x - cx) * compactScale * 10) / 10,
      y: Math.round((n.y - cy) * compactScale * 10) / 10,
      loneE: typeof n.loneE === 'number' ? n.loneE : 0,
      charge: n.charge || '',
    };
  });

  const remappedEdges = (rawStruct.edges || [])
    .filter((e) => e.type !== 'hbond' && idMap.has(e.from) && idMap.has(e.to))
    .map((e, idx) => ({
      ...e,
      id: `${uidPrefix}_e${idx}`,
      from: idMap.get(e.from),
      to: idMap.get(e.to),
    }));

  // Đảm bảo điền đủ loneE hiệu dụng cho mọi nguyên tử
  const finalNodes = centeredNodes.map((n) => ({
    ...n,
    loneE: getEffectiveLoneElectrons(n, remappedEdges, true),
  }));

  const fxs = finalNodes.map((n) => n.x);
  const fys = finalNodes.map((n) => n.y);
  const width = Math.max(76, Math.max(...fxs) - Math.min(...fxs) + 56);
  const height = Math.max(76, Math.max(...fys) - Math.min(...fys) + 56);

  return {
    ok: true,
    formula: displayFormula,
    nodes: finalNodes,
    edges: remappedEdges,
    width,
    height,
  };
}

/**
 * Dựng đồng thời nhiều phân tử từ chuỗi hỗn hợp tự do và xếp gọn gàng không đè lên nhau:
 * - mode === 'replace': Xóa bảng cũ, xếp lưới / vòng tròn căn giữa Canvas.
 * - mode === 'append': Giữ nguyên các phân tử hiện có, đặt các phân tử mới vào vùng trống bên cạnh.
 */
/**
 * Tự động tìm và nối sơ đồ mẫu dạng chuỗi / mạng lưới mở hợp lệ cho bất kỳ tập hợp phân tử nào trên bảng
 * (tuân thủ nghiêm ngặt quy tắc tối đa 1 LK H giữa 2 phân tử sp³, chỉ khép vòng đôi cho dimer –COOH).
 */
export function buildAutoValidHBondSample(nodes, edges) {
  const baseEdges = (edges || []).filter((e) => e.type !== 'hbond').map((e) => ({ ...e }));
  const clonedNodes = (nodes || []).map((n) => ({
    ...n,
    loneE: getEffectiveLoneElectrons(n, baseEdges, true),
  }));
  const currentEdges = [...baseEdges];

  // Thu thập tất cả cặp ứng viên (donorH, acceptorY) khả dĩ, ưu tiên khoảng cách gần nhau trong không gian
  const donors = clonedNodes.filter((n) => n.el === 'H' && getHydrogenDonorInfo(n, clonedNodes, baseEdges).isPolarDonor);
  const acceptors = clonedNodes.filter((n) => HBOND_SET.has(n.el));

  const candidates = [];
  for (const h of donors) {
    for (const y of acceptors) {
      const dist = Math.hypot(h.x - y.x, h.y - y.y);
      candidates.push({ h, y, dist });
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);

  let seq = 1;
  for (const cand of candidates) {
    const chk = validateHydrogenBond(cand.h, cand.y, clonedNodes, currentEdges);
    if (chk.ok) {
      currentEdges.push({
        id: `hb_auto_${seq++}`,
        from: chk.donorH.id,
        to: chk.acceptorY.id,
        type: 'hbond',
      });
    }
  }

  return { nodes: clonedNodes, edges: currentEdges };
}

/**
 * Sinh metadata hướng dẫn động ("Hướng dẫn từng bước", "Bản chất Hóa học" & hàm kiểm tra)
 * khớp chính xác với hỗn hợp phân tử đang vẽ trên Canvas (không bao giờ bị kẹt ở text mặc định của H₂O).
 */
export function buildMixtureSceneMetadata(summaryLabel, nodes, edges) {
  const baseEdges = (edges || []).filter((e) => e.type !== 'hbond');
  const samplePreview = buildAutoValidHBondSample(nodes, baseEdges);
  const maxValidHBonds = samplePreview.edges.filter((e) => e.type === 'hbond').length;
  const canFormHBond = maxValidHBonds > 0;

  // Đếm số phân tử rời nhau trên bảng vẽ
  const visited = new Set();
  const molSets = [];
  for (const n of nodes || []) {
    if (visited.has(n.id)) continue;
    const comp = findConnectedMoleculeIds(n.id, baseEdges);
    comp.forEach((id) => visited.add(id));
    molSets.push(comp);
  }
  const molCount = molSets.length;
  const carboxylicCount = molSets.filter((m) => hasCarboxylicAcidGroup(m, nodes, baseEdges)).length;

  const hasAlcohol = /(CH₃OH|C₂H₅OH|OH)/i.test(summaryLabel) && /C/.test(summaryLabel) && carboxylicCount === 0;
  const hasWater = /H₂O/i.test(summaryLabel);
  const hasAmmonia = /NH₃/i.test(summaryLabel);

  let keyTakeaway = '';
  let stepByStepHint = [];
  let coreExplanation = '';

  if (!canFormHBond) {
    keyTakeaway =
      molCount <= 1
        ? `Trên bảng mới có 1 phân tử (${summaryLabel}) không tạo được LK H nội phân tử — hãy bấm "+ Thêm vào bảng hiện tại" hoặc "Nhân bản" để ghép thêm phân tử khác!`
        : `Tổ hợp (${summaryLabel}) hiện không thỏa điều kiện cần & đủ để tạo liên kết hydrogen (thiếu H(δ⁺) gắn trực tiếp F, O, N hoặc thiếu nguyên tử F, O, N còn cặp e riêng).`;
    stepByStepHint = [
      `Quan sát các phân tử trong hệ (${summaryLabel}): kiểm tra xem có nguyên tử H nào gắn trực tiếp với F, O, N hay không.`,
      'Thử kéo công cụ Liên kết Hydrogen (···) giữa các phân tử để đọc chẩn đoán hóa học cụ thể.',
      'Bấm "Xác nhận Đối chứng (0 LK H)" hoặc thêm phân tử mới (như H₂O, NH₃, C₂H₅OH) vào bảng.',
    ];
    coreExplanation = `Để hình thành liên kết hydrogen bắt buộc phải có đồng thời đầu cho H(δ⁺) liên kết trực tiếp với F, O, N và đầu nhận là cặp electron tự do (••) trên nguyên tử F, O, N khác.`;
  } else if (molCount === 2 && carboxylicCount < 2) {
    keyTakeaway = `Hệ 2 phân tử (${summaryLabel}): Giữa 2 phân tử có O/N/F lai hóa sp³ CHỈ nối được tối đa 1 liên kết hydrogen dạng mở (không tự khép vòng đôi do sức căng góc liên kết). Muốn nối tiếp liên kết thứ 2, hãy thêm hoặc nhân bản phân tử thứ 3!`;
    stepByStepHint = [
      `Xác định đầu H(δ⁺) linh động và cặp electron tự do (••) trên F, O, N trong 2 phân tử (${summaryLabel}).`,
      'Dùng công cụ Liên kết Hydrogen (···) nối 1 cầu liên kết hydrogen duy nhất giữa 2 phân tử này.',
      'Nếu muốn biểu diễn mạng lưới nhiều liên kết hydrogen (cả chiều cho và chiều nhận), hãy bấm "+ H₂O" → "Thêm vào bảng hiện tại" (hoặc Nhân bản) để có từ 3 phân tử trở lên!',
    ];
    coreExplanation =
      hasAlcohol && hasWater
        ? `Trong dung dịch rượu – nước (${summaryLabel}) tồn tại 4 kiểu liên kết hydrogen (bền nhất là O(rượu) ··· H(nước) do gốc alkyl đẩy e làm O rượu giàu δ⁻ hơn). Lưu ý bản chất cấu trúc: 1 phân tử rượu và 1 phân tử H₂O không khép vòng 6 cạnh 2 liên kết H với nhau mà nối thành chuỗi/mạng lưới mở qua nhiều phân tử!`
        : hasAmmonia && hasWater
        ? `Trong dung dịch NH₃ + H₂O tồn tại 4 kiểu liên kết hydrogen, trong đó bền nhất là O–H(nước) ··· N(NH₃). Hai phân tử sp³ chỉ nối 1 liên kết hydrogen với nhau theo dạng chuỗi/mạng mở.`
        : `Giữa hai phân tử sp³ (${summaryLabel}) chỉ hình thành 1 liên kết hydrogen đơn lẻ; mạng lưới đa liên kết luôn mở rộng sang phân tử thứ 3, thứ 4 thay vì khép vòng đôi căng góc.`;
  } else {
    keyTakeaway =
      carboxylicCount >= 2
        ? `Hỗn hợp (${summaryLabel}): Hai phân tử carboxylic acid (–COOH) có thể ghép đôi tạo vòng dimer 8 cạnh (2 LK H đối xứng); các phân tử sp³ khác nối theo dạng chuỗi/mạng lưới mở.`
        : `Hỗn hợp ${molCount} phân tử (${summaryLabel}): Nối các cầu liên kết hydrogen (···) từ H(δ⁺) sang cặp e riêng (••) của F, O, N theo dạng chuỗi / mạng lưới mở (tối đa 1 LK H giữa mỗi cặp phân tử sp³).`;
    stepByStepHint = [
      `Quan sát ${molCount} phân tử của hỗn hợp (${summaryLabel}) trên bảng vẽ kèm nhãn phân cực δ⁺ / δ⁻.`,
      'Chọn công cụ Liên kết Hydrogen (···), kéo từ H(δ⁺) (gắn trực tiếp F, O, N) tới cặp electron riêng (••) còn trống trên F, O, N của phân tử kế cận.',
      carboxylicCount >= 2
        ? 'Với 2 phân tử có nhóm –COOH, bạn có thể khép vòng dimer 8 cạnh qua 2 cầu O–H ··· O=C đối xứng.'
        : 'Mở rộng liên kết sang các phân tử thứ 3, thứ 4 tạo chuỗi/mạng lưới mở (không khép vòng 2 liên kết H trên cùng 1 cặp phân tử sp³).',
    ];
    coreExplanation =
      hasAlcohol && hasWater
        ? `Trong hỗn hợp (${summaryLabel}), phân tử alcohol vừa nhận H(δ⁺) của phân tử H₂O này vào cặp e riêng trên O(δ⁻) (kiểu O(alcohol)···H(nước) bền nhất), vừa cho H(δ⁺) của nhóm –OH sang O của phân tử H₂O khác tạo mạng lưới mở bền vững giúp tan vô hạn.`
        : `Mạng lưới liên kết hydrogen trong hệ (${summaryLabel}) hình thành do lực hút tĩnh điện giữa H(δ⁺) linh động và cặp electron riêng (••) trên nguyên tử âm điện F, O, N theo đúng định hướng không gian ít sức căng nhất.`;
  }

  return {
    id: `custom_mix_${summaryLabel}`,
    isCustomMixture: true,
    formula: summaryLabel,
    name: 'Hỗn hợp phân tử tự chọn',
    boilingPoint: canFormHBond ? 'Tương tác LK Hydrogen' : 'Chỉ có lực van der Waals',
    stateAt25C: `${molCount} phân tử trên bảng`,
    canFormHBond,
    keyTakeaway,
    stepByStepHint,
    coreExplanation,
    validate: (curNodes, curEdges) => {
      const chk = validateAllCurrentHBonds(curNodes, curEdges);
      if (!chk.ok) return { ok: false, reason: chk.reason };
      const curPreview = buildAutoValidHBondSample(curNodes, curEdges);
      const possibleCount = curPreview.edges.filter((e) => e.type === 'hbond').length;
      if (possibleCount === 0) {
        if (chk.count > 0) {
          return { ok: false, reason: 'Hệ hiện tại không thỏa điều kiện tạo liên kết hydrogen!' };
        }
        return {
          ok: true,
          label: `Xác nhận chuẩn xác: Hệ (${summaryLabel}) không tạo được liên kết hydrogen (0 LK H)`,
        };
      }
      if (chk.count < 1) {
        return {
          ok: false,
          reason: `Hãy dùng công cụ Liên kết Hydrogen (···) nối ít nhất 1 liên kết hydrogen hợp lệ trong hỗn hợp (${summaryLabel}) trước khi kiểm tra!`,
        };
      }
      return {
        ok: true,
        label: `Mô hình liên kết hydrogen của (${summaryLabel}) hoàn toàn hợp lệ (${chk.count} liên kết H chuẩn hóa học)`,
      };
    },
  };
}

export function buildHBondMixtureScene(
  rawInput,
  {
    mode = 'replace',
    existingNodes = [],
    existingEdges = [],
    canvasWidth = 760,
    canvasHeight = 455,
  } = {},
) {
  const parsed = parseMixtureSpecs(rawInput, 12);
  if (!parsed.ok) return parsed;

  const stamp = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  const builtUnits = [];
  const labelParts = [];

  let unitSeq = 0;
  for (const spec of parsed.specs) {
    let formulaDisplay = spec.displayFormula;
    for (let k = 0; k < spec.qty; k++) {
      const unit = buildSingleMoleculeForHBond(spec.rawFormula, `mx_${stamp}_${unitSeq++}`);
      if (!unit.ok) return unit;
      formulaDisplay = unit.formula;
      builtUnits.push(unit);
    }
    labelParts.push(spec.qty > 1 ? `${spec.qty} ${formulaDisplay}` : formulaDisplay);
  }

  const count = builtUnits.length;
  const placedNodes = [];
  const placedEdges = [];
  const addedNodeIds = [];

  const isAppendWithExisting = mode === 'append' && Array.isArray(existingNodes) && existingNodes.length > 0;

  if (!isAppendWithExisting) {
    // Chế độ Thả mới (hoặc bảng đang trống): xếp vòng tròn nếu >= 4 phân tử nhỏ, hoặc xếp lưới cân đối giữa bảng
    const maxUnitW = Math.max(...builtUnits.map((u) => u.width));
    const maxUnitH = Math.max(...builtUnits.map((u) => u.height));
    const centerCanvasX = canvasWidth / 2;
    const centerCanvasY = canvasHeight / 2;

    if (count >= 4 && count <= 6 && maxUnitW <= 165 && maxUnitH <= 165) {
      // Xếp 1 phân tử ở tâm + các phân tử còn lại bao quanh theo vòng tròn để dễ nối mạng lưới LK Hydrogen
      const outerCount = count - 1;
      const radiusX = Math.min(245, Math.max(155, maxUnitW + 48));
      const radiusY = Math.min(155, Math.max(125, maxUnitH + 34));

      builtUnits.forEach((u, idx) => {
        const tx =
          idx === 0
            ? centerCanvasX
            : centerCanvasX + Math.cos((-Math.PI / 2) + (idx - 1) * ((Math.PI * 2) / outerCount)) * radiusX;
        const ty =
          idx === 0
            ? centerCanvasY
            : centerCanvasY + Math.sin((-Math.PI / 2) + (idx - 1) * ((Math.PI * 2) / outerCount)) * radiusY;

        u.nodes.forEach((n) => {
          const placed = { ...n, x: Math.round((n.x + tx) * 10) / 10, y: Math.round((n.y + ty) * 10) / 10 };
          placedNodes.push(placed);
          addedNodeIds.push(placed.id);
        });
        placedEdges.push(...u.edges);
      });
    } else {
      const cols = count <= 3 ? count : Math.ceil(Math.sqrt(count * 1.35));
      const rows = Math.ceil(count / cols);
      const cellW = maxUnitW + 46;
      const cellH = maxUnitH + 42;
      const totalGridW = cols * cellW;
      const totalGridH = rows * cellH;
      const startX = centerCanvasX - totalGridW / 2 + cellW / 2;
      const startY = centerCanvasY - totalGridH / 2 + cellH / 2;

      builtUnits.forEach((u, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const tx = startX + c * cellW;
        const ty = startY + r * cellH;
        u.nodes.forEach((n) => {
          const placed = { ...n, x: Math.round((n.x + tx) * 10) / 10, y: Math.round((n.y + ty) * 10) / 10 };
          placedNodes.push(placed);
          addedNodeIds.push(placed.id);
        });
        placedEdges.push(...u.edges);
      });
    }

    return {
      ok: true,
      nodes: placedNodes,
      edges: placedEdges,
      addedNodeIds,
      summaryLabel: labelParts.join(' + '),
      totalAdded: count,
      sceneMeta: buildMixtureSceneMetadata(labelParts.join(' + '), placedNodes, placedEdges),
    };
  }

  // Chế độ "+ Thêm vào bảng hiện tại": đặt gọn vào vùng trống bên phải các phân tử đang có
  const exXs = existingNodes.map((n) => n.x);
  const exYs = existingNodes.map((n) => n.y);
  const exMaxX = Math.max(...exXs);
  const exCenterY = (Math.min(...exYs) + Math.max(...exYs)) / 2;

  const cols = count === 1 ? 1 : count <= 4 ? 2 : Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const cellW = Math.max(...builtUnits.map((u) => u.width)) + 44;
  const cellH = Math.max(...builtUnits.map((u) => u.height)) + 38;
  const startX = exMaxX + 75 + cellW / 2;
  const startY = exCenterY - ((rows - 1) * cellH) / 2;

  builtUnits.forEach((u, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const tx = startX + c * cellW;
    const ty = startY + r * cellH;
    u.nodes.forEach((n) => {
      const placed = { ...n, x: Math.round((n.x + tx) * 10) / 10, y: Math.round((n.y + ty) * 10) / 10 };
      placedNodes.push(placed);
      addedNodeIds.push(placed.id);
    });
    placedEdges.push(...u.edges);
  });

  const mergedNodes = [...existingNodes, ...placedNodes];
  const mergedEdges = [...existingEdges, ...placedEdges];
  return {
    ok: true,
    nodes: mergedNodes,
    edges: mergedEdges,
    addedNodeIds,
    summaryLabel: labelParts.join(' + '),
    totalAdded: count,
    sceneMeta: buildMixtureSceneMetadata(
      `Bảng hiện tại (+ ${labelParts.join(' + ')})`,
      mergedNodes,
      mergedEdges,
    ),
  };
}

