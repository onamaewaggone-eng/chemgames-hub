// ==================== NGÂN HÀNG CÂU HỎI GAME 1: LEWIS, ELECTRON, CTCT & LIÊN KẾT ION ====================
// Chuẩn SGK Hóa học 10 Kết nối tri thức với cuộc sống (GDPT 2018) · Tách biệt hoàn toàn dữ liệu Hóa học với CSS/Theme

export const LEWIS_FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'single', label: 'LK đơn' },
  { id: 'multiple', label: 'LK đôi & ba' },
  { id: 'dative', label: 'LK cho–nhận' },
  { id: 'ionic', label: 'LK ion & Muối' },
];

// ---------- Helpers kiểm tra cấu trúc (dùng chung cho electron, lewis và ctct) ----------
const hasEdgeBetween = (edges, aId, bId, type = null) =>
  edges.some(
    (e) =>
      (type === null || e.type === type) &&
      ((e.from === aId && e.to === bId) || (e.to === aId && e.from === bId)),
  );

const hasDirectedEdge = (edges, fromId, toId, type) =>
  edges.some((e) => e.type === type && e.from === fromId && e.to === toId);

const nonIonicEdgesOf = (edges) => edges.filter((e) => e.type !== 'ionic');

const ionicEdgesOf = (edges) => edges.filter((e) => e.type === 'ionic');

function makeDiatomicItem({
  id, formula, name, el1, el2, bondType, lone1, lone2, totalValence, bondGroup, polarityLabel, hint, explanation,
}) {
  const sameEl = el1 === el2;
  return {
    id,
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup,
    title: `${formula} (${name})`,
    formula,
    name,
    atoms: sameEl ? { [el1]: 2 } : { [el1]: 1, [el2]: 1 },
    totalValence,
    stepByStepHint: hint,
    coreExplanation: explanation,
    sample: () => ({
      nodes: [
        { id: 'a1', el: el1, x: 215, y: 205, loneE: lone1, charge: '' },
        { id: 'a2', el: el2, x: 355, y: 205, loneE: lone2, charge: '' },
      ],
      edges: [{ id: 'e1', from: 'a1', to: 'a2', type: bondType }],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      if (edges.length !== 1 || edges[0].type !== bondType) return null;
      if (sameEl) {
        const list = nodes.filter((n) => n.el === el1);
        if (list.length !== 2) return null;
        if (viewMode !== 'ctct' && list.some((n) => n.loneE !== lone1)) return null;
        if (!hasEdgeBetween(edges, list[0].id, list[1].id, bondType)) return null;
      } else {
        const n1 = nodes.find((n) => n.el === el1);
        const n2 = nodes.find((n) => n.el === el2);
        if (!n1 || !n2) return null;
        if (viewMode !== 'ctct' && (n1.loneE !== lone1 || n2.loneE !== lone2)) return null;
        if (!hasEdgeBetween(edges, n1.id, n2.id, bondType)) return null;
      }
      return `Chuẩn Octet (${formula} · ${polarityLabel})`;
    },
  };
}

function makeStarSingleItem({
  id, formula, name, centerEl, termEl, termQty, centerLone, termLone, totalValence, hint, explanation, labelOk,
}) {
  const coordsByQty = {
    2: [
      [175, 215],
      [395, 215],
    ],
    3: [
      [185, 255],
      [285, 285],
      [385, 255],
    ],
    4: [
      [285, 105],
      [285, 305],
      [185, 205],
      [385, 205],
    ],
  };
  return {
    id,
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'single',
    title: `${formula} (${name})`,
    formula,
    name,
    atoms: { [centerEl]: 1, [termEl]: termQty },
    totalValence,
    stepByStepHint: hint,
    coreExplanation: explanation,
    sample: () => {
      const cy = termQty === 3 ? 170 : 205;
      const pts = coordsByQty[termQty];
      return {
        nodes: [
          { id: 'c0', el: centerEl, x: 285, y: cy, loneE: centerLone, charge: '' },
          ...pts.map(([x, y], i) => ({
            id: `t${i}`,
            el: termEl,
            x,
            y,
            loneE: termLone,
            charge: '',
          })),
        ],
        edges: pts.map((_, i) => ({ id: `e${i}`, from: 'c0', to: `t${i}`, type: 'single' })),
      };
    },
    validate: (nodes, edges, viewMode = 'lewis') => {
      const c = nodes.find((n) => n.el === centerEl);
      const ts = nodes.filter((n) => n.el === termEl);
      if (!c || ts.length !== termQty || edges.length !== termQty) return null;
      if (viewMode !== 'ctct' && (c.loneE !== centerLone || ts.some((t) => t.loneE !== termLone))) return null;
      const ok = ts.every((t) => hasEdgeBetween(edges, c.id, t.id, 'single'));
      return ok ? labelOk : null;
    },
  };
}

function makeBinaryIonicItem({
  id, formula, name, metalEl, metalQty, metalCharge, nonMetalEl, nonMetalQty, nonMetalCharge, totalValence, hint, explanation, notebookMeta,
}) {
  const isDivalentPair = metalQty === 1 && nonMetalQty === 1 && metalCharge === '+2';
  const covBondType = isDivalentPair ? 'double' : 'single';
  const nonMetalCtctLoneE =
    metalQty === 1 && nonMetalQty === 1
      ? (isDivalentPair ? 4 : 6)
      : metalQty === 1 && nonMetalQty === 2
      ? 6
      : 4;
  const ctctFormulaLabel =
    metalQty === 1 && nonMetalQty === 1
      ? `${metalEl}${isDivalentPair ? '=' : '–'}${nonMetalEl}`
      : metalQty === 1 && nonMetalQty === 2
      ? `${nonMetalEl}–${metalEl}–${nonMetalEl}`
      : `${metalEl}–${nonMetalEl}–${metalEl}`;

  return {
    id,
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isIonic: true,
    title: `${formula} (${name})`,
    formula,
    name,
    atoms: { [metalEl]: metalQty, [nonMetalEl]: nonMetalQty },
    totalValence,
    notebookMeta,
    stepByStepHint: hint,
    coreExplanation: explanation,
    sample: (mode = 'ion') => {
      if (mode === 'ctct_dative') {
        if (metalQty === 1 && nonMetalQty === 1) {
          return {
            nodes: [
              { id: 'm1', el: metalEl, x: 220, y: 215, loneE: 0, charge: '' },
              { id: 'x1', el: nonMetalEl, x: 380, y: 215, loneE: nonMetalCtctLoneE, charge: '' },
            ],
            edges: [{ id: 'ec1', from: 'm1', to: 'x1', type: covBondType }],
          };
        }
        if (metalQty === 1 && nonMetalQty === 2) {
          return {
            nodes: [
              { id: 'x1', el: nonMetalEl, x: 155, y: 215, loneE: nonMetalCtctLoneE, charge: '' },
              { id: 'm1', el: metalEl, x: 300, y: 215, loneE: 0, charge: '' },
              { id: 'x2', el: nonMetalEl, x: 445, y: 215, loneE: nonMetalCtctLoneE, charge: '' },
            ],
            edges: [
              { id: 'ec1', from: 'm1', to: 'x1', type: 'single' },
              { id: 'ec2', from: 'm1', to: 'x2', type: 'single' },
            ],
          };
        }
        // metalQty === 2 && nonMetalQty === 1 (e.g. Na₂S -> Na–S–Na)
        return {
          nodes: [
            { id: 'm1', el: metalEl, x: 155, y: 215, loneE: 0, charge: '' },
            { id: 'x1', el: nonMetalEl, x: 300, y: 215, loneE: nonMetalCtctLoneE, charge: '' },
            { id: 'm2', el: metalEl, x: 445, y: 215, loneE: 0, charge: '' },
          ],
          edges: [
            { id: 'ec1', from: 'm1', to: 'x1', type: 'single' },
            { id: 'ec2', from: 'm2', to: 'x1', type: 'single' },
          ],
        };
      }

      if (metalQty === 1 && nonMetalQty === 1) {
        return {
          nodes: [
            { id: 'm1', el: metalEl, x: 220, y: 215, loneE: 0, charge: metalCharge },
            { id: 'x1', el: nonMetalEl, x: 380, y: 215, loneE: 8, charge: nonMetalCharge },
          ],
          edges: [{ id: 'ei1', from: 'm1', to: 'x1', type: 'ionic' }],
        };
      }
      if (metalQty === 1 && nonMetalQty === 2) {
        return {
          nodes: [
            { id: 'x1', el: nonMetalEl, x: 155, y: 215, loneE: 8, charge: nonMetalCharge },
            { id: 'm1', el: metalEl, x: 300, y: 215, loneE: 0, charge: metalCharge },
            { id: 'x2', el: nonMetalEl, x: 445, y: 215, loneE: 8, charge: nonMetalCharge },
          ],
          edges: [
            { id: 'ei1', from: 'm1', to: 'x1', type: 'ionic' },
            { id: 'ei2', from: 'm1', to: 'x2', type: 'ionic' },
          ],
        };
      }
      // metalQty === 2 && nonMetalQty === 1 (e.g. Na₂S)
      return {
        nodes: [
          { id: 'm1', el: metalEl, x: 155, y: 215, loneE: 0, charge: metalCharge },
          { id: 'x1', el: nonMetalEl, x: 300, y: 215, loneE: 8, charge: nonMetalCharge },
          { id: 'm2', el: metalEl, x: 445, y: 215, loneE: 0, charge: metalCharge },
        ],
        edges: [
          { id: 'ei1', from: 'm1', to: 'x1', type: 'ionic' },
          { id: 'ei2', from: 'm2', to: 'x1', type: 'ionic' },
        ],
      };
    },
    validate: (nodes, edges, viewMode = 'lewis', mode = null) => {
      const ms = nodes.filter((n) => n.el === metalEl);
      const xs = nodes.filter((n) => n.el === nonMetalEl);
      if (ms.length !== metalQty || xs.length !== nonMetalQty) return null;

      const iEdges = ionicEdgesOf(edges);
      const cEdges = nonIonicEdgesOf(edges);
      const expectedEdges = Math.max(metalQty, nonMetalQty);

      // Chế độ CTCT Octet quy ước (Na–Cl, Mg=O, F–Mg–F, Na–S–Na...)
      if (mode === 'ctct_dative') {
        if (iEdges.length > 0 || cEdges.length !== expectedEdges) return null;
        if (ms.some((m) => Boolean(m.charge) || (viewMode !== 'ctct' && (m.loneE || 0) !== 0))) return null;
        if (xs.some((x) => Boolean(x.charge) || (viewMode !== 'ctct' && (x.loneE || 0) !== nonMetalCtctLoneE))) return null;
        const validCovPairs = cEdges.every((e) => {
          if (e.type !== covBondType) return null;
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          return (a?.el === metalEl && b?.el === nonMetalEl) || (a?.el === nonMetalEl && b?.el === metalEl);
        });
        if (!validCovPairs) return null;
        if (ms.some((m) => !cEdges.some((e) => e.from === m.id || e.to === m.id))) return null;
        if (xs.some((x) => !cEdges.some((e) => e.from === x.id || e.to === x.id))) return null;
        return `Chính xác CTCT Octet quy ước của ${formula} (${ctctFormulaLabel}; lưu ý bản chất thực vẫn là liên kết ion)`;
      }

      // Chế độ Bản chất Ion (⚡) — mặc định
      if (cEdges.length > 0) return null;
      if (ms.some((m) => m.charge !== metalCharge || (viewMode !== 'ctct' && m.loneE !== 0))) return null;
      if (xs.some((x) => x.charge !== nonMetalCharge || (viewMode !== 'ctct' && x.loneE !== 8))) return null;

      if (iEdges.length !== expectedEdges) return null;

      const validPairs = iEdges.every((e) => {
        const a = nodes.find((n) => n.id === e.from);
        const b = nodes.find((n) => n.id === e.to);
        return (a?.el === metalEl && b?.el === nonMetalEl) || (a?.el === nonMetalEl && b?.el === metalEl);
      });
      if (!validPairs) return null;

      // Đảm bảo mọi ion dương và ion âm đều có tia điện ⚡ nối vào (không để ion nào bị bỏ rơi)
      if (ms.some((m) => !iEdges.some((e) => e.from === m.id || e.to === m.id))) return null;
      if (xs.some((x) => !iEdges.some((e) => e.from === x.id || e.to === x.id))) return null;

      return `Chính xác hợp chất Ion ${formula} (${expectedEdges} tia điện ⚡ hút tĩnh điện giữa ${metalEl}${metalCharge === '+1' ? '⁺' : '²⁺'} và ${nonMetalEl}${nonMetalCharge === '-1' ? '⁻' : '²⁻'})`;
    },
  };
}

// Kiểm tra 1 gốc acid trong chế độ Bản chất Ion (bridgeCtx = null) hoặc CTCT Octet quy ước (bridgeCtx = { bridgedOxyIdSet })
function validateOxyAnionGroup(centerNode, oxyNodes, covEdges, radicalType, viewMode, bridgeCtx = null) {
  if (centerNode.charge) return false;
  if (viewMode !== 'ctct' && centerNode.loneE !== 0) return false;

  const incident = covEdges.filter((e) => e.from === centerNode.id || e.to === centerNode.id);
  const attachedOs = incident
    .map((e) => ({
      edge: e,
      o: oxyNodes.find((x) => x.id === (e.from === centerNode.id ? e.to : e.from)),
    }))
    .filter((x) => x.o);

  // Chặn cạnh song song trùng cặp (center, O) hoặc cạnh nối tâm với nguyên tử không phải O
  if (attachedOs.length !== incident.length) return false;
  if (new Set(attachedOs.map((x) => x.o.id)).size !== attachedOs.length) return false;

  const isBridgedMode = Boolean(bridgeCtx?.bridgedOxyIdSet);
  const isIonicOrBridgedSingleO = (x) => {
    if (x.edge.type !== 'single') return false;
    if (isBridgedMode) {
      return (
        !x.o.charge &&
        bridgeCtx.bridgedOxyIdSet.has(x.o.id) &&
        (viewMode === 'ctct' || x.o.loneE === 4)
      );
    }
    return x.o.charge === '-1' && (viewMode === 'ctct' || x.o.loneE === 6);
  };

  const isTerminalDoubleO = (x) =>
    x.edge.type === 'double' &&
    !x.o.charge &&
    (!isBridgedMode || !bridgeCtx.bridgedOxyIdSet.has(x.o.id)) &&
    (viewMode === 'ctct' || x.o.loneE === 4);

  const isTerminalDativeO = (x) =>
    x.edge.type === 'dative' &&
    x.edge.from === centerNode.id &&
    !x.o.charge &&
    (!isBridgedMode || !bridgeCtx.bridgedOxyIdSet.has(x.o.id)) &&
    (viewMode === 'ctct' || x.o.loneE === 6);

  if (radicalType === 'NO3') {
    if (attachedOs.length !== 3) return false;
    const ionicO = attachedOs.filter(isIonicOrBridgedSingleO);
    const dblO = attachedOs.filter(isTerminalDoubleO);
    const datO = attachedOs.filter(isTerminalDativeO);
    return ionicO.length === 1 && dblO.length === 1 && datO.length === 1;
  }

  if (radicalType === 'CO3') {
    if (attachedOs.length !== 3) return false;
    const ionicOs = attachedOs.filter(isIonicOrBridgedSingleO);
    const dblO = attachedOs.filter(isTerminalDoubleO);
    return ionicOs.length === 2 && dblO.length === 1;
  }

  if (radicalType === 'SO4') {
    if (attachedOs.length !== 4) return false;
    const ionicOs = attachedOs.filter(isIonicOrBridgedSingleO);
    if (ionicOs.length !== 2) return false;
    const rem = attachedOs.filter((x) => !ionicOs.includes(x));
    const allDat = rem.every(isTerminalDativeO);
    const allDbl = rem.every(isTerminalDoubleO);
    return allDat || allDbl;
  }

  if (radicalType === 'PO4') {
    if (attachedOs.length !== 4) return false;
    const ionicOs = attachedOs.filter(isIonicOrBridgedSingleO);
    if (ionicOs.length !== 3) return false;
    const rem = attachedOs.find((x) => !ionicOs.includes(x));
    if (!rem) return false;
    return isTerminalDativeO(rem) || isTerminalDoubleO(rem);
  }

  return false;
}

// Helper tạo bài tập Muối có gốc acid (hỗ trợ cả Bản chất Ion ⚡ lẫn CTCT Octet quy ước)
function makeOxySaltItem({
  id, formula, name, metalEl, metalQty, metalCharge, centerEl, radicalQty, radicalType, oxyTotal, totalValence, hint, explanation, notebookMeta, buildSample,
}) {
  return {
    id,
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isSalt: true,
    title: `${formula} (${name})`,
    formula,
    name,
    atoms: { [metalEl]: metalQty, [centerEl]: radicalQty, O: oxyTotal },
    totalValence,
    notebookMeta,
    stepByStepHint: hint,
    coreExplanation: explanation,
    sample: (saltMode = 'ion') => buildSample(saltMode),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const metals = nodes.filter((n) => n.el === metalEl);
      const centers = nodes.filter((n) => n.el === centerEl);
      const oxys = nodes.filter((n) => n.el === 'O');
      if (
        nodes.length !== metalQty + radicalQty + oxyTotal ||
        metals.length !== metalQty ||
        centers.length !== radicalQty ||
        oxys.length !== oxyTotal
      ) {
        return null;
      }

      const covEdges = nonIonicEdgesOf(edges);
      const iEdges = ionicEdgesOf(edges);
      const metalHasCov = metals.some((m) => covEdges.some((e) => e.from === m.id || e.to === m.id));

      const expectedDeg = Number(metalCharge.replace('+', ''));
      const totalExpectedSparks = metalQty * expectedDeg;
      const expectedCovPerRadical = radicalType === 'NO3' || radicalType === 'CO3' ? 3 : 4;

      // Chế độ 1 (Chuẩn bản chất): Kim loại mang điện tích +n nối đủ n tia điện ⚡ tới tất cả các đầu O⁻ của gốc acid Octet
      if (!metalHasCov) {
        const metalsCharged = metals.every(
          (m) => m.charge === metalCharge && (viewMode === 'ctct' || m.loneE === 0),
        );
        if (!metalsCharged) return null;
        if (!centers.every((c) => validateOxyAnionGroup(c, oxys, covEdges, radicalType, viewMode))) {
          return null;
        }
        // Không được có cạnh CHT thừa nối O-O
        if (covEdges.length !== radicalQty * expectedCovPerRadical) return null;
        if (!oxys.every((o) => covEdges.filter((e) => e.from === o.id || e.to === o.id).length === 1)) return null;

        // Bắt buộc đủ số tia điện ion ⚡ = tổng điện tích dương, mỗi cation nối đủ n tia và không bỏ trống O⁻ nào
        if (iEdges.length !== totalExpectedSparks) return null;
        const validSparks = iEdges.every((e) => {
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          const mNode = a?.el === metalEl ? a : b?.el === metalEl ? b : null;
          const oNode = a?.el === 'O' ? a : b?.el === 'O' ? b : null;
          return Boolean(mNode && oNode && oNode.charge === '-1');
        });
        if (!validSparks) return null;

        const eachMetalFull = metals.every(
          (m) => iEdges.filter((e) => e.from === m.id || e.to === m.id).length === expectedDeg,
        );
        const anionicOxys = oxys.filter((o) => o.charge === '-1');
        const eachOxyConnected =
          anionicOxys.length === totalExpectedSparks &&
          anionicOxys.every((o) => iEdges.filter((e) => e.from === o.id || e.to === o.id).length === 1);
        if (!eachMetalFull || !eachOxyConnected) return null;

        return `Chính xác muối ${formula} chuẩn Bản chất Ion (${totalExpectedSparks} tia điện ⚡ giữa cation và các đầu O⁻ của gốc acid Octet)`;
      }

      // Chế độ 2 (CTCT Octet quy ước: cầu nối đơn M–O đại diện tia ion, kiểm tra chặt tương đương Bản chất Ion)
      if (iEdges.length !== 0) return null;
      if (nodes.some((n) => Boolean(n.charge))) return null;
      if (covEdges.length !== radicalQty * expectedCovPerRadical + totalExpectedSparks) return null;

      const oxyById = new Map(oxys.map((o) => [o.id, o]));
      const metalEdgeIdSet = new Set();
      const bridgedOxyCount = new Map();

      for (const m of metals) {
        if (viewMode !== 'ctct' && m.loneE !== 0) return null;
        const mEdges = covEdges.filter((e) => e.from === m.id || e.to === m.id);
        if (mEdges.length !== expectedDeg) return null;
        for (const e of mEdges) {
          if (e.type !== 'single') return null;
          const otherId = e.from === m.id ? e.to : e.from;
          if (!oxyById.has(otherId)) return null;
          metalEdgeIdSet.add(e.id);
          bridgedOxyCount.set(otherId, (bridgedOxyCount.get(otherId) || 0) + 1);
        }
      }

      if (metalEdgeIdSet.size !== totalExpectedSparks) return null;
      if (bridgedOxyCount.size !== totalExpectedSparks) return null;
      for (const cnt of bridgedOxyCount.values()) {
        if (cnt !== 1) return null;
      }

      const bridgedOxyIdSet = new Set(bridgedOxyCount.keys());
      const radicalEdges = covEdges.filter((e) => !metalEdgeIdSet.has(e.id));
      if (radicalEdges.length !== radicalQty * expectedCovPerRadical) return null;

      // Mỗi nguyên tử O chỉ được nối đúng 1 cạnh tới nguyên tử tâm của gốc (chặn triệt để cạnh O–O thừa hoặc nối chéo gốc)
      if (!oxys.every((o) => radicalEdges.filter((e) => e.from === o.id || e.to === o.id).length === 1)) {
        return null;
      }

      if (
        !centers.every((c) =>
          validateOxyAnionGroup(c, oxys, radicalEdges, radicalType, viewMode, { bridgedOxyIdSet }),
        )
      ) {
        return null;
      }

      return `Chính xác CTCT cầu nối quy ước của ${formula}! (Lưu ý: bản chất thực sự giữa ${metalEl} và O là liên kết ion ⚡)`;
    },
  };
}

// Builders hình mẫu cân đối cho các muối có gốc acid (tâm chuẩn x ≈ 300, y ≈ 215)
function buildSO4Group(k, cx, cy, mode) {
  const isIon = mode === 'ion';
  const termType = mode === 'ctct_pi' ? 'double' : 'dative';
  const termLone = mode === 'ctct_pi' ? 4 : 6;
  return {
    nodes: [
      { id: `s_${k}`, el: 'S', x: cx, y: cy, loneE: 0, charge: '' },
      { id: `ot_${k}`, el: 'O', x: cx, y: cy - 82, loneE: termLone, charge: '' },
      { id: `ob_${k}`, el: 'O', x: cx, y: cy + 82, loneE: termLone, charge: '' },
      { id: `ol_${k}`, el: 'O', x: cx - 80, y: cy, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
      { id: `or_${k}`, el: 'O', x: cx + 80, y: cy, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
    ],
    edges: [
      { id: `es1_${k}`, from: `s_${k}`, to: `ot_${k}`, type: termType },
      { id: `es2_${k}`, from: `s_${k}`, to: `ob_${k}`, type: termType },
      { id: `es3_${k}`, from: `s_${k}`, to: `ol_${k}`, type: 'single' },
      { id: `es4_${k}`, from: `s_${k}`, to: `or_${k}`, type: 'single' },
    ],
  };
}

function buildCO3Group(cx, cy, mode) {
  const isIon = mode === 'ion';
  return {
    nodes: [
      { id: 'c_0', el: 'C', x: cx, y: cy, loneE: 0, charge: '' },
      { id: 'ot_0', el: 'O', x: cx, y: cy - 80, loneE: 4, charge: '' },
      { id: 'ol_0', el: 'O', x: cx - 76, y: cy + 54, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
      { id: 'or_0', el: 'O', x: cx + 76, y: cy + 54, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
    ],
    edges: [
      { id: 'ec1', from: 'c_0', to: 'ot_0', type: 'double' },
      { id: 'ec2', from: 'c_0', to: 'ol_0', type: 'single' },
      { id: 'ec3', from: 'c_0', to: 'or_0', type: 'single' },
    ],
  };
}

function buildNO3Group(k, cx, cy, mode, flipX = false) {
  const isIon = mode === 'ion';
  const dir = flipX ? -1 : 1;
  return {
    nodes: [
      { id: `n_${k}`, el: 'N', x: cx, y: cy, loneE: 0, charge: '' },
      { id: `o_ion_${k}`, el: 'O', x: cx - dir * 78, y: cy, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
      { id: `o_dbl_${k}`, el: 'O', x: cx + dir * 70, y: cy - 64, loneE: 4, charge: '' },
      { id: `o_dat_${k}`, el: 'O', x: cx + dir * 70, y: cy + 64, loneE: 6, charge: '' },
    ],
    edges: [
      { id: `en1_${k}`, from: `n_${k}`, to: `o_ion_${k}`, type: 'single' },
      { id: `en2_${k}`, from: `n_${k}`, to: `o_dbl_${k}`, type: 'double' },
      { id: `en3_${k}`, from: `n_${k}`, to: `o_dat_${k}`, type: 'dative' },
    ],
  };
}

function inferLewisDifficulty(item) {
  if (Number.isInteger(item.difficulty)) return item.difficulty;
  if (item.bondGroup === 'single') return (item.totalValence || 8) <= 8 ? 1 : 2;
  if (item.bondGroup === 'multiple') return (item.totalValence || 10) >= 16 ? 3 : 2;
  if (item.bondGroup === 'dative') return (item.totalValence || 8) <= 10 ? 3 : 4;
  if (item.bondGroup === 'ionic') return item.radicalType ? 5 : 2;
  return 2;
}

export const DATA_LEWIS = [
  // =========================================================================
  // NHÓM 1: LIÊN KẾT ĐƠN (18 CHẤT = 6 KHÔNG PHÂN CỰC + 12 PHÂN CỰC)
  // =========================================================================
  makeDiatomicItem({
    id: 'lew_10_h2',
    formula: 'H₂',
    name: 'Hydrogen · LK đơn không phân cực',
    el1: 'H',
    el2: 'H',
    bondType: 'single',
    lone1: 0,
    lone2: 0,
    totalValence: 2,
    bondGroup: 'single',
    polarityLabel: 'H–H · 1σ, quy tắc Duet (2e)',
    hint: [
      'Mỗi nguyên tử H có 1e hóa trị → tổng 2e.',
      'Hai nguyên tử H góp chung 1 cặp electron tạo 1 liên kết đơn H–H (đạt bền vững khí hiếm He 2e, không có e tự do).',
    ],
    explanation: 'Hiệu độ âm điện Δχ = 0 nên cặp electron dùng chung nằm chính giữa 2 hạt nhân, tạo liên kết cộng hóa trị không phân cực (xen phủ trục s–s).',
  }),
  makeDiatomicItem({
    id: 'lew_10_f2',
    formula: 'F₂',
    name: 'Fluorine · LK đơn không phân cực',
    el1: 'F',
    el2: 'F',
    bondType: 'single',
    lone1: 6,
    lone2: 6,
    totalValence: 14,
    bondGroup: 'single',
    polarityLabel: 'F–F · 1σ, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2 × 7 = 14e.',
      'Nối đơn F–F (dùng 2e), điền 3 cặp e tự do (6e) quanh mỗi nguyên tử F để đủ Octet.',
    ],
    explanation: 'Hai nguyên tử F góp chung 1 cặp e tạo liên kết đơn F–F không phân cực; bán kính F rất nhỏ làm lực đẩy giữa các cặp e tự do lớn nên liên kết F–F khá yếu.',
  }),
  makeDiatomicItem({
    id: 'lew_10_cl2',
    formula: 'Cl₂',
    name: 'Chlorine · LK đơn không phân cực',
    el1: 'Cl',
    el2: 'Cl',
    bondType: 'single',
    lone1: 6,
    lone2: 6,
    totalValence: 14,
    bondGroup: 'single',
    polarityLabel: 'Cl–Cl · 1σ, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2 × 7 = 14e.',
      'Mỗi Cl góp 1e tạo 1 liên kết đơn Cl–Cl (2e), mỗi Cl còn 3 cặp e tự do (6e).',
    ],
    explanation: 'Liên kết Cl–Cl (Δχ = 0) là liên kết cộng hóa trị không phân cực đơn (1σ); do lực van der Waals yếu nên Cl₂ là chất khí ở điều kiện thường.',
  }),
  makeDiatomicItem({
    id: 'lew_10_br2',
    formula: 'Br₂',
    name: 'Bromine · LK đơn không phân cực',
    el1: 'Br',
    el2: 'Br',
    bondType: 'single',
    lone1: 6,
    lone2: 6,
    totalValence: 14,
    bondGroup: 'single',
    polarityLabel: 'Br–Br · 1σ, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2 × 7 = 14e.',
      'Nối đơn Br–Br (2e) và đặt mỗi nguyên tử Br 3 cặp e tự do (6e).',
    ],
    explanation: 'Br₂ có cấu trúc Lewis tương tự Cl₂ nhưng số electron lớn hơn nên tương tác van der Waals mạnh hơn, là chất lỏng màu nâu đỏ ở điều kiện thường.',
  }),
  makeDiatomicItem({
    id: 'lew_10_i2',
    formula: 'I₂',
    name: 'Iodine · LK đơn không phân cực',
    el1: 'I',
    el2: 'I',
    bondType: 'single',
    lone1: 6,
    lone2: 6,
    totalValence: 14,
    bondGroup: 'single',
    polarityLabel: 'I–I · 1σ, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2 × 7 = 14e.',
      'Nối đơn I–I (2e), đặt mỗi nguyên tử I đủ 3 cặp e tự do (6e).',
    ],
    explanation: 'Phân tử I₂ không phân cực nhưng có phân tử khối lớn (254) làm tương tác van der Waals mạnh, tồn tại ở thể rắn tím đen và dễ thăng hoa.',
  }),
  {
    id: 'lew_10_c2h6',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'single',
    title: 'C₂H₆ (Ethane · 7 liên kết đơn σ)',
    formula: 'C₂H₆',
    name: 'Ethane · LK đơn C–C không phân cực',
    atoms: { C: 2, H: 6 },
    totalValence: 14,
    stepByStepHint: [
      'Tổng e hóa trị = 2×4 + 6×1 = 14e.',
      'Nối đơn 2 nguyên tử C với nhau (C–C), sau đó nối mỗi C với 3 nguyên tử H (không còn e tự do).',
    ],
    coreExplanation: 'Phân tử C₂H₆ gồm 1 liên kết đơn C–C không phân cực và 6 liên kết đơn C–H (tổng 7σ, 0π); mọi nguyên tử C đạt Octet và H đạt Duet.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 230, y: 205, loneE: 0, charge: '' },
        { id: 'c2', el: 'C', x: 345, y: 205, loneE: 0, charge: '' },
        { id: 'h1', el: 'H', x: 140, y: 205, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 230, y: 115, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 230, y: 295, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 435, y: 205, loneE: 0, charge: '' },
        { id: 'h5', el: 'H', x: 345, y: 115, loneE: 0, charge: '' },
        { id: 'h6', el: 'H', x: 345, y: 295, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e5', from: 'c2', to: 'h4', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h5', type: 'single' },
        { id: 'e7', from: 'c2', to: 'h6', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Cs = nodes.filter((n) => n.el === 'C');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (Cs.length !== 2 || Hs.length !== 6 || edges.length !== 7) return null;
      if (viewMode !== 'ctct' && nodes.some((n) => n.loneE !== 0)) return null;
      if (!hasEdgeBetween(edges, Cs[0].id, Cs[1].id, 'single')) return null;
      const each3H = Cs.every((c) => Hs.filter((h) => hasEdgeBetween(edges, c.id, h.id, 'single')).length === 3);
      return each3H ? 'Chuẩn Octet (CH₃–CH₃ · 7σ, 0π)' : null;
    },
  },
  makeDiatomicItem({
    id: 'lew_10_hf',
    formula: 'HF',
    name: 'Hydrogen fluoride · LK đơn phân cực mạnh',
    el1: 'H',
    el2: 'F',
    bondType: 'single',
    lone1: 0,
    lone2: 6,
    totalValence: 8,
    bondGroup: 'single',
    polarityLabel: 'H–F · CHT phân cực mạnh, tạo LK Hydrogen',
    hint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–F (2e) và đặt 3 cặp e tự do (6e) lên F để đạt Octet.',
    ],
    explanation: 'F có độ âm điện lớn nhất (3,98) nên H–F phân cực rất mạnh, tạo liên kết hydrogen bền giữa các phân tử làm t°s của HF (+19,5 °C) cao bất thường.',
  }),
  makeDiatomicItem({
    id: 'lew_10_hcl',
    formula: 'HCl',
    name: 'Hydrogen chloride · LK đơn phân cực',
    el1: 'H',
    el2: 'Cl',
    bondType: 'single',
    lone1: 0,
    lone2: 6,
    totalValence: 8,
    bondGroup: 'single',
    polarityLabel: 'H–Cl · CHT phân cực',
    hint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–Cl (2e) và đặt 3 cặp e tự do (6e) lên Cl để đạt Octet.',
    ],
    explanation: 'Hiệu độ âm điện Δχ = 3,16 − 2,20 = 0,96 (0,4 ≤ Δχ < 1,7) nên H–Cl là liên kết cộng hóa trị phân cực lệch về phía Cl.',
  }),
  makeDiatomicItem({
    id: 'lew_10_hbr',
    formula: 'HBr',
    name: 'Hydrogen bromide · LK đơn phân cực',
    el1: 'H',
    el2: 'Br',
    bondType: 'single',
    lone1: 0,
    lone2: 6,
    totalValence: 8,
    bondGroup: 'single',
    polarityLabel: 'H–Br · CHT phân cực',
    hint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–Br (2e) và đặt 3 cặp e tự do (6e) lên Br.',
    ],
    explanation: 'Cặp electron chung giữa H và Br lệch về phía Br (χ = 2,96); độ dài liên kết H–Br lớn hơn H–Cl nên tính acid của dung dịch HBr mạnh hơn HCl.',
  }),
  makeDiatomicItem({
    id: 'lew_10_hi',
    formula: 'HI',
    name: 'Hydrogen iodide · LK đơn phân cực yếu',
    el1: 'H',
    el2: 'I',
    bondType: 'single',
    lone1: 0,
    lone2: 6,
    totalValence: 8,
    bondGroup: 'single',
    polarityLabel: 'H–I · 1σ, năng lượng liên kết nhỏ',
    hint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–I (2e) và đặt đủ 3 cặp e tự do (6e) quanh nguyên tử I.',
    ],
    explanation: 'Bán kính nguyên tử I lớn làm liên kết H–I dài và kém bền nhiệt nhất trong dãy HX (E_b = 295 kJ/mol).',
  }),
  makeStarSingleItem({
    id: 'lew_10_h2o',
    formula: 'H₂O',
    name: 'Nước · LK đơn phân cực',
    centerEl: 'O',
    termEl: 'H',
    termQty: 2,
    centerLone: 4,
    termLone: 0,
    totalValence: 8,
    hint: [
      'Tính tổng electron hóa trị = 2×1 + 6 = 8e.',
      'Đặt O ở giữa nối đơn với 2 H (dùng 4e), đặt 2 cặp e tự do (4e) lên O.',
    ],
    explanation: 'O có độ âm điện lớn (3,44) góp chung 2e với 2 H để đạt Octet, còn lại 2 cặp e tự do tạo dạng góc chữ V phân cực mạnh.',
    labelOk: 'Chuẩn Octet (2 liên kết đơn O–H, 2 cặp e tự do trên O)',
  }),
  makeStarSingleItem({
    id: 'lew_10_h2s',
    formula: 'H₂S',
    name: 'Hydrogen sulfide · LK đơn phân cực',
    centerEl: 'S',
    termEl: 'H',
    termQty: 2,
    centerLone: 4,
    termLone: 0,
    totalValence: 8,
    hint: [
      'Tổng e hóa trị = 2×1 + 6 = 8e.',
      'Đặt S ở giữa nối đơn với 2 H, đặt 2 cặp e tự do (4e) lên S.',
    ],
    explanation: 'H₂S có cấu trúc tương tự H₂O nhưng độ âm điện S thấp (2,58) và bán kính lớn nên không tạo liên kết hydrogen, là chất khí mùi trứng thối.',
    labelOk: 'Chuẩn Octet (H–S–H · 2σ, 2 cặp e tự do trên S)',
  }),
  makeStarSingleItem({
    id: 'lew_10_nh3',
    formula: 'NH₃',
    name: 'Ammonia · LK đơn phân cực',
    centerEl: 'N',
    termEl: 'H',
    termQty: 3,
    centerLone: 2,
    termLone: 0,
    totalValence: 8,
    hint: [
      'Tổng e hóa trị = 5 + 3×1 = 8e.',
      'Đặt N ở giữa nối đơn với 3 H (dùng 6e), đặt 1 cặp e tự do (2e) lên N.',
    ],
    explanation: 'N tạo 3 liên kết đơn có cực với 3 H; 1 cặp e tự do trên N giải thích tính base yếu và khả năng tạo liên kết cho–nhận.',
    labelOk: 'Chuẩn Octet (3 liên kết đơn N–H, 1 cặp e tự do trên N)',
  }),
  makeStarSingleItem({
    id: 'lew_10_ph3',
    formula: 'PH₃',
    name: 'Phosphine · LK đơn',
    centerEl: 'P',
    termEl: 'H',
    termQty: 3,
    centerLone: 2,
    termLone: 0,
    totalValence: 8,
    hint: [
      'Tổng e hóa trị = 5 + 3×1 = 8e.',
      'Đặt P ở giữa nối đơn với 3 H, đặt 1 cặp e tự do (2e) lên P.',
    ],
    explanation: 'P thuộc nhóm VA cùng nhóm với N nên PH₃ có 3 liên kết đơn P–H và 1 cặp electron tự do trên nguyên tử P.',
    labelOk: 'Chuẩn Octet (PH₃ · 3 liên kết đơn P–H, 1 cặp e tự do trên P)',
  }),
  makeStarSingleItem({
    id: 'lew_10_ch4',
    formula: 'CH₄',
    name: 'Methane · 4 LK đơn C–H',
    centerEl: 'C',
    termEl: 'H',
    termQty: 4,
    centerLone: 0,
    termLone: 0,
    totalValence: 8,
    hint: [
      'Tổng e hóa trị = 4 + 4×1 = 8e.',
      'Đặt C ở giữa tạo 4 liên kết đơn C–H; không còn e tự do nào.',
    ],
    explanation: 'Nguyên tử C góp chung 4e với 4 H để đạt Octet, tạo 4 liên kết đơn C–H đối xứng tứ diện đều.',
    labelOk: 'Chuẩn Octet (CH₄ · 4 liên kết đơn C–H · 4σ)',
  }),
  makeStarSingleItem({
    id: 'lew_10_ccl4',
    formula: 'CCl₄',
    name: 'Carbon tetrachloride · 4 LK C–Cl phân cực',
    centerEl: 'C',
    termEl: 'Cl',
    termQty: 4,
    centerLone: 0,
    termLone: 6,
    totalValence: 32,
    hint: [
      'Tổng e hóa trị = 4 + 4×7 = 32e.',
      'Đặt C ở giữa nối đơn với 4 Cl (8e); mỗi Cl còn 3 cặp e tự do (6e), C không còn e tự do.',
    ],
    explanation: 'Mỗi liên kết C–Cl đều phân cực (Δχ = 0,61) nhưng do cấu trúc tứ diện đều đối xứng nên tổng moment lưỡng cực của phân tử CCl₄ bằng 0.',
    labelOk: 'Chuẩn Octet (CCl₄ · 4 liên kết đơn C–Cl, mỗi Cl đủ 3 cặp e tự do)',
  }),
  makeStarSingleItem({
    id: 'lew_10_pcl3',
    formula: 'PCl₃',
    name: 'Phosphorus trichloride · LK đơn phân cực',
    centerEl: 'P',
    termEl: 'Cl',
    termQty: 3,
    centerLone: 2,
    termLone: 6,
    totalValence: 26,
    hint: [
      'Tổng e hóa trị = 5 + 3×7 = 26e.',
      'Đặt P ở giữa nối đơn với 3 Cl (dùng 6e); đặt mỗi Cl 6e tự do (18e) và P còn 1 cặp e tự do (2e).',
    ],
    explanation: 'Cả P và 3 nguyên tử Cl đều thỏa mãn quy tắc Octet (8e); P còn 1 cặp e tự do tạo hình chóp tam giác.',
    labelOk: 'Chuẩn Octet (PCl₃ · 3 liên kết đơn P–Cl, 1 cặp e tự do trên P)',
  }),
  makeStarSingleItem({
    id: 'lew_10_of2',
    formula: 'OF₂',
    name: 'Oxygen difluoride · LK đơn phân cực',
    centerEl: 'O',
    termEl: 'F',
    termQty: 2,
    centerLone: 4,
    termLone: 6,
    totalValence: 20,
    hint: [
      'Tổng e hóa trị = 6 + 2×7 = 20e.',
      'Đặt O ở giữa nối đơn với 2 F (4e); mỗi F có 6e tự do và O có 4e tự do.',
    ],
    explanation: 'Vì F có độ âm điện lớn hơn O (3,98 > 3,44) nên trong OF₂ cặp electron chung lệch về phía F (O mang số oxi hóa dương +2 hiếm gặp!).',
    labelOk: 'Chuẩn Octet (F–O–F · O có 2 cặp e tự do, mỗi F có 3 cặp e tự do)',
  }),
  makeStarSingleItem({
    id: 'lew_10_scl2',
    formula: 'SCl₂',
    name: 'Sulfur dichloride · LK đơn phân cực',
    centerEl: 'S',
    termEl: 'Cl',
    termQty: 2,
    centerLone: 4,
    termLone: 6,
    totalValence: 20,
    hint: [
      'Tổng e hóa trị = 6 (S) + 2×7 (Cl) = 20e.',
      'Đặt S ở giữa nối đơn với 2 Cl (4e); điền mỗi Cl 6e tự do (12e) và S còn 2 cặp e tự do (4e).',
    ],
    explanation: 'Tương tự H₂O và OF₂, phân tử SCl₂ có cấu trúc dạng chữ V (~103°) do nguyên tử trung tâm S còn 2 cặp electron tự do.',
    labelOk: 'Chuẩn Octet (Cl–S–Cl · S có 2 cặp e tự do, mỗi Cl có 3 cặp e tự do)',
  }),

  // =========================================================================
  // NHÓM 2: LIÊN KẾT ĐÔI & BA (8 CHẤT)
  // =========================================================================
  makeDiatomicItem({
    id: 'lew_10_o2',
    formula: 'O₂',
    name: 'Oxygen · Liên kết đôi O=O',
    el1: 'O',
    el2: 'O',
    bondType: 'double',
    lone1: 4,
    lone2: 4,
    totalValence: 12,
    bondGroup: 'multiple',
    polarityLabel: 'O=O · 1σ, 1π, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2×6 = 12e.',
      'Hai nguyên tử O góp chung 2 cặp e tạo liên kết đôi O=O (4e), mỗi O còn 2 cặp e tự do (4e).',
    ],
    explanation: 'Hai nguyên tử O tạo liên kết đôi O=O gồm 1 liên kết σ bền và 1 liên kết π để cùng đạt Octet.',
  }),
  makeDiatomicItem({
    id: 'lew_10_n2',
    formula: 'N₂',
    name: 'Nitrogen · Liên kết ba N≡N',
    el1: 'N',
    el2: 'N',
    bondType: 'triple',
    lone1: 2,
    lone2: 2,
    totalValence: 10,
    bondGroup: 'multiple',
    polarityLabel: 'N≡N · 1σ, 2π, CHT không phân cực',
    hint: [
      'Tổng e hóa trị = 2×5 = 10e.',
      'Tạo liên kết ba N≡N (6e), đặt mỗi nguyên tử N 1 cặp e tự do (2e).',
    ],
    explanation: 'Liên kết ba N≡N (1σ + 2π) có năng lượng liên kết cực lớn (945 kJ/mol) làm khí N₂ rất trơ ở nhiệt độ thường.',
  }),
  {
    id: 'lew_10_co2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'CO₂ (Carbon dioxide · O=C=O)',
    formula: 'CO₂',
    name: 'Carbon dioxide · 2 nối đôi',
    atoms: { C: 1, O: 2 },
    totalValence: 16,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 2×6 = 16e.',
      'Đặt C ở giữa tạo 2 liên kết đôi C=O; mỗi O còn 2 cặp e tự do (4e).',
    ],
    coreExplanation: 'Hai liên kết đôi C=O phân cực nhưng phân tử O=C=O thẳng hàng đối xứng (180°) nên hai véc-tơ độ phân cực triệt tiêu nhau.',
    sample: () => ({
      nodes: [
        { id: 'o1', el: 'O', x: 165, y: 205, loneE: 4, charge: '' },
        { id: 'c1', el: 'C', x: 285, y: 205, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 405, y: 205, loneE: 4, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'o1', to: 'c1', type: 'double' },
        { id: 'e2', from: 'c1', to: 'o2', type: 'double' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const C = nodes.find((n) => n.el === 'C');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!C || Os.length !== 2 || edges.length !== 2) return null;
      if (viewMode !== 'ctct' && (C.loneE !== 0 || Os.some((o) => o.loneE !== 4))) return null;
      return Os.every((o) => hasEdgeBetween(edges, C.id, o.id, 'double'))
        ? 'Chuẩn Octet (O=C=O · 2σ, 2π)'
        : null;
    },
  },
  {
    id: 'lew_10_cs2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'CS₂ (Carbon disulfide · S=C=S)',
    formula: 'CS₂',
    name: 'Carbon disulfide · Tương tự CO₂',
    atoms: { C: 1, S: 2 },
    totalValence: 16,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 2×6 = 16e.',
      'Đặt C ở giữa tạo 2 liên kết đôi C=S; mỗi S còn 2 cặp e tự do (4e).',
    ],
    coreExplanation: 'S cùng nhóm VIA với O nên CS₂ có cấu trúc thẳng S=C=S (2σ, 2π) hoàn toàn tương tự CO₂ và là dung môi không phân cực.',
    sample: () => ({
      nodes: [
        { id: 's1', el: 'S', x: 165, y: 205, loneE: 4, charge: '' },
        { id: 'c1', el: 'C', x: 285, y: 205, loneE: 0, charge: '' },
        { id: 's2', el: 'S', x: 405, y: 205, loneE: 4, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 's1', to: 'c1', type: 'double' },
        { id: 'e2', from: 'c1', to: 's2', type: 'double' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const C = nodes.find((n) => n.el === 'C');
      const Ss = nodes.filter((n) => n.el === 'S');
      if (!C || Ss.length !== 2 || edges.length !== 2) return null;
      if (viewMode !== 'ctct' && (C.loneE !== 0 || Ss.some((s) => s.loneE !== 4))) return null;
      return Ss.every((s) => hasEdgeBetween(edges, C.id, s.id, 'double'))
        ? 'Chuẩn Octet (S=C=S · 2σ, 2π)'
        : null;
    },
  },
  {
    id: 'lew_10_c2h4',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'C₂H₄ (Ethylene · 5σ, 1π)',
    formula: 'C₂H₄',
    name: 'Ethylene · Nối đôi C=C',
    atoms: { C: 2, H: 4 },
    totalValence: 12,
    stepByStepHint: [
      'Tổng e hóa trị = 2×4 + 4×1 = 12e.',
      'Nối đôi hai nguyên tử C (C=C), sau đó nối đơn mỗi C với 2 nguyên tử H.',
    ],
    coreExplanation: 'Mỗi C đạt Octet nhờ 1 liên kết đôi C=C (1σ + 1π) và 2 liên kết đơn C–H; liên kết π kém bền giúp C₂H₄ dễ tham gia phản ứng cộng.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 230, y: 205, loneE: 0, charge: '' },
        { id: 'c2', el: 'C', x: 340, y: 205, loneE: 0, charge: '' },
        { id: 'h1', el: 'H', x: 160, y: 135, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 160, y: 275, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 410, y: 135, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 410, y: 275, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e4', from: 'c2', to: 'h3', type: 'single' },
        { id: 'e5', from: 'c2', to: 'h4', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Cs = nodes.filter((n) => n.el === 'C');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (Cs.length !== 2 || Hs.length !== 4 || edges.length !== 5) return null;
      if (viewMode !== 'ctct' && nodes.some((n) => n.loneE !== 0)) return null;
      const ccDbl = hasEdgeBetween(edges, Cs[0].id, Cs[1].id, 'double');
      const hEach2 = Cs.every((c) => Hs.filter((h) => hasEdgeBetween(edges, c.id, h.id, 'single')).length === 2);
      return ccDbl && hEach2 ? 'Chuẩn Octet (CH₂=CH₂ · 5σ, 1π)' : null;
    },
  },
  {
    id: 'lew_10_c2h2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'C₂H₂ (Acetylene · 3σ, 2π)',
    formula: 'C₂H₂',
    name: 'Acetylene · Nối ba C≡C',
    atoms: { C: 2, H: 2 },
    totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 2×4 + 2×1 = 10e.',
      'Nối khung thẳng H–C≡C–H: 1 liên kết ba C≡C ở giữa và 2 liên kết đơn C–H ở hai đầu.',
    ],
    coreExplanation: 'Liên kết ba C≡C gồm 1 liên kết σ bền và 2 liên kết π kém bền, phân tử thẳng (180°) và không phân cực.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 135, y: 205, loneE: 0, charge: '' },
        { id: 'c1', el: 'C', x: 235, y: 205, loneE: 0, charge: '' },
        { id: 'c2', el: 'C', x: 345, y: 205, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 445, y: 205, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'c1', type: 'single' },
        { id: 'e2', from: 'c1', to: 'c2', type: 'triple' },
        { id: 'e3', from: 'c2', to: 'h2', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Cs = nodes.filter((n) => n.el === 'C');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (Cs.length !== 2 || Hs.length !== 2 || edges.length !== 3) return null;
      if (viewMode !== 'ctct' && nodes.some((n) => n.loneE !== 0)) return null;
      const ccTrp = hasEdgeBetween(edges, Cs[0].id, Cs[1].id, 'triple');
      const hEach1 = Cs.every((c) => Hs.filter((h) => hasEdgeBetween(edges, c.id, h.id, 'single')).length === 1);
      return ccTrp && hEach1 ? 'Chuẩn Octet (H–C≡C–H · 3σ, 2π)' : null;
    },
  },
  {
    id: 'lew_10_hcn',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'HCN (Hydrogen cyanide · H–C≡N)',
    formula: 'HCN',
    name: 'Hydrogen cyanide · Nối ba C≡N',
    atoms: { H: 1, C: 1, N: 1 },
    totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 1 + 4 + 5 = 10e.',
      'Đặt C ở giữa: nối đơn H–C (2e), nối ba C≡N (6e) và đặt 1 cặp e tự do (2e) trên N.',
    ],
    coreExplanation: 'Nguyên tử C đạt Octet nhờ 1 nối đơn C–H và 1 nối ba C≡N (tổng 2σ, 2π); nguyên tử N còn 1 cặp electron tự do.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 165, y: 205, loneE: 0, charge: '' },
        { id: 'c1', el: 'C', x: 280, y: 205, loneE: 0, charge: '' },
        { id: 'n1', el: 'N', x: 400, y: 205, loneE: 2, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'c1', type: 'single' },
        { id: 'e2', from: 'c1', to: 'n1', type: 'triple' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const H = nodes.find((n) => n.el === 'H');
      const C = nodes.find((n) => n.el === 'C');
      const N = nodes.find((n) => n.el === 'N');
      if (!H || !C || !N || edges.length !== 2) return null;
      if (viewMode !== 'ctct' && (H.loneE !== 0 || C.loneE !== 0 || N.loneE !== 2)) return null;
      return hasEdgeBetween(edges, H.id, C.id, 'single') && hasEdgeBetween(edges, C.id, N.id, 'triple')
        ? 'Chuẩn Octet (H–C≡N: · 2σ, 2π)'
        : null;
    },
  },
  {
    id: 'lew_10_hcho',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'multiple',
    title: 'HCHO (Formaldehyde · H₂C=O)',
    formula: 'HCHO',
    name: 'Methanal (Formaldehyde · C=O)',
    atoms: { H: 2, C: 1, O: 1 },
    totalValence: 12,
    stepByStepHint: [
      'Tổng e hóa trị = 2×1 + 4 + 6 = 12e.',
      'Đặt C ở giữa nối đơn với 2 H và nối đôi với O (C=O); đặt 2 cặp e tự do (4e) lên O.',
    ],
    coreExplanation: 'Nhóm carbonyl C=O gồm 1 liên kết σ và 1 liên kết π phân cực mạnh về phía nguyên tử O; phân tử có dạng tam giác phẳng.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 265, y: 215, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 390, y: 215, loneE: 4, charge: '' },
        { id: 'h1', el: 'H', x: 185, y: 145, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 185, y: 285, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h2', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const C = nodes.find((n) => n.el === 'C');
      const O = nodes.find((n) => n.el === 'O');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (!C || !O || Hs.length !== 2 || edges.length !== 3) return null;
      if (viewMode !== 'ctct' && (C.loneE !== 0 || O.loneE !== 4 || Hs.some((h) => h.loneE !== 0))) return null;
      const ok =
        hasEdgeBetween(edges, C.id, O.id, 'double') &&
        Hs.every((h) => hasEdgeBetween(edges, C.id, h.id, 'single'));
      return ok ? 'Chuẩn Octet (H₂C=O · 3σ, 1π)' : null;
    },
  },

  // =========================================================================
  // NHÓM 3: LIÊN KẾT CHO – NHẬN (PHỐI TRÍ) & ACID CÓ OXI (12 CHẤT)
  // =========================================================================
  {
    id: 'lew_10_co',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'CO (Carbon monoxide · C=O kèm O→C)',
    formula: 'CO',
    name: 'Carbon monoxide (1 nối đôi + 1 cho–nhận O→C)',
    atoms: { C: 1, O: 1 },
    totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 6 = 10e.',
      'Cách chuẩn SGK Hóa 10 KNTT: vẽ liên kết đôi (=) giữa C và O, sau đó chọn công cụ Cho–nhận (→) kéo từ O sang C (O→C); mỗi nguyên tử còn 1 cặp e tự do (2e). (Hệ thống cũng chấp nhận dạng nối ba :C≡O:).',
    ],
    coreExplanation: 'Trong phân tử CO, C và O góp chung 2 cặp electron và O dùng 1 cặp electron riêng cho sang C (1 nối đôi + 1 mũi tên O→C, tương đương liên kết ba :C⁻≡O⁺: cực bền 1072 kJ/mol).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 210, y: 205, loneE: 2, charge: '' },
        { id: 'o1', el: 'O', x: 360, y: 205, loneE: 2, charge: '' },
      ],
      edges: [{ id: 'e1', from: 'o1', to: 'c1', type: 'double_dative' }],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const C = nodes.find((n) => n.el === 'C');
      const O = nodes.find((n) => n.el === 'O');
      if (!C || !O || edges.length !== 1) return null;
      if (viewMode !== 'ctct' && (C.loneE !== 2 || O.loneE !== 2)) return null;
      const e = edges[0];
      if (e.type === 'double_dative' && e.from === O.id && e.to === C.id) {
        return 'Chính xác CO chuẩn SGK Hóa 10 KNTT (1 liên kết đôi C=O + 1 liên kết cho–nhận O→C · 1σ, 2π)';
      }
      if (e.type === 'triple' && hasEdgeBetween(edges, C.id, O.id, 'triple')) {
        return 'Chính xác CO theo ký hiệu Lewis quốc tế (:C⁻≡O⁺: · tương đương 2 góp chung + 1 cho–nhận O→C)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_nh4',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'NH₄⁺ (Ion ammonium · N→H)',
    formula: 'NH₄⁺',
    name: 'Ion ammonium (liên kết cho–nhận N→H)',
    atoms: { N: 1, H: 4 },
    totalValence: 8,
    stepByStepHint: [
      'Tổng e = 5 + 4×1 − 1 (điện tích +1) = 8e.',
      'Nối N với 3 H bằng liên kết đơn (—) và với H thứ tư bằng mũi tên cho–nhận (N→H); gắn điện tích ⁺ lên N (hoặc cả ion).',
    ],
    coreExplanation: 'Ion NH₄⁺ hình thành khi NH₃ dùng cặp electron tự do trên N cho vào orbital 1s trống của H⁺ tạo liên kết cho–nhận N→H (sau khi hình thành, 4 liên kết N–H hoàn toàn tương đương).',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 285, y: 205, loneE: 0, charge: '+1' },
        { id: 'h1', el: 'H', x: 285, y: 105, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 285, y: 305, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 185, y: 205, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 385, y: 205, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'h1', type: 'dative' },
        { id: 'e2', from: 'n1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'n1', to: 'h3', type: 'single' },
        { id: 'e4', from: 'n1', to: 'h4', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const N = nodes.find((n) => n.el === 'N');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (!N || Hs.length !== 4 || edges.length !== 4) return null;
      if (viewMode !== 'ctct' && (N.loneE !== 0 || Hs.some((h) => h.loneE !== 0))) return null;
      if (!Hs.every((h) => hasEdgeBetween(edges, N.id, h.id))) return null;
      const dativeCount = edges.filter((e) => e.type === 'dative' && e.from === N.id).length;
      const singleCount = edges.filter((e) => e.type === 'single').length;
      if (dativeCount === 1 && singleCount === 3) {
        return 'Chính xác ion NH₄⁺ (3 liên kết đơn N–H, 1 liên kết cho–nhận N→H)';
      }
      if (singleCount === 4 && N.charge === '+1') {
        return 'Chính xác công thức Lewis ion NH₄⁺ (4 liên kết N–H tương đương, điện tích +1)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_h3o',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'H₃O⁺ (Ion hydronium · O→H)',
    formula: 'H₃O⁺',
    name: 'Ion hydronium (liên kết cho–nhận O→H)',
    atoms: { H: 3, O: 1 },
    totalValence: 8,
    stepByStepHint: [
      'Tổng e = 3×1 + 6 − 1 (điện tích +1) = 8e.',
      'Đặt O ở giữa: nối đơn với 2 nguyên tử H, kéo 1 mũi tên cho–nhận O→H tới H thứ ba; trên O vẫn còn 1 cặp e tự do (2e)!',
    ],
    coreExplanation: 'Phân tử H₂O dùng 1 trong 2 cặp electron tự do của O cho vào AO 1s trống của proton H⁺ tạo ion H₃O⁺ (2 liên kết đơn O–H, 1 liên kết cho–nhận O→H và còn 1 cặp e tự do trên O).',
    sample: () => ({
      nodes: [
        { id: 'o1', el: 'O', x: 285, y: 175, loneE: 2, charge: '+1' },
        { id: 'h1', el: 'H', x: 185, y: 255, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 385, y: 255, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 285, y: 285, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'o1', to: 'h1', type: 'single' },
        { id: 'e2', from: 'o1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'o1', to: 'h3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const O = nodes.find((n) => n.el === 'O');
      const Hs = nodes.filter((n) => n.el === 'H');
      if (!O || Hs.length !== 3 || edges.length !== 3) return null;
      if (viewMode !== 'ctct' && (O.loneE !== 2 || Hs.some((h) => h.loneE !== 0))) return null;
      if (!Hs.every((h) => hasEdgeBetween(edges, O.id, h.id))) return null;
      const dativeCount = edges.filter((e) => e.type === 'dative' && e.from === O.id).length;
      const singleCount = edges.filter((e) => e.type === 'single').length;
      if (dativeCount === 1 && singleCount === 2) {
        return 'Chính xác ion H₃O⁺ (2 liên kết đơn O–H, 1 liên kết cho–nhận O→H, còn 1 cặp e tự do trên O)';
      }
      if (singleCount === 3 && O.charge === '+1') {
        return 'Chính xác công thức Lewis ion H₃O⁺ (3 liên kết O–H tương đương, điện tích +1 trên O)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_o3',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'O₃ (Ozone · O=O→O)',
    formula: 'O₃',
    name: 'Ozone (1 nối đôi + 1 cho–nhận)',
    atoms: { O: 3 },
    totalValence: 18,
    stepByStepHint: [
      'Tổng e hóa trị = 3 × 6 = 18e.',
      'Đặt 1 O ở giữa (còn 2e tự do) nối đôi O=O với O bên trái (4e tự do) và phóng 1 mũi tên cho–nhận O→O sang O bên phải (6e tự do).',
    ],
    coreExplanation: 'Phân tử O₃ dạng góc chữ V gồm 1 liên kết đôi và 1 liên kết cho–nhận O→O để cả 3 nguyên tử O đều đạt đúng Octet (8e).',
    sample: () => ({
      nodes: [
        { id: 'o1', el: 'O', x: 170, y: 230, loneE: 4, charge: '' },
        { id: 'o2', el: 'O', x: 285, y: 165, loneE: 2, charge: '' },
        { id: 'o3', el: 'O', x: 400, y: 230, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'o1', to: 'o2', type: 'double' },
        { id: 'e2', from: 'o2', to: 'o3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Os = nodes.filter((n) => n.el === 'O');
      if (Os.length !== 3 || edges.length !== 2) return null;
      const center = Os.find((o) => edges.filter((e) => e.from === o.id || e.to === o.id).length === 2);
      if (!center || (viewMode !== 'ctct' && center.loneE !== 2)) return null;
      const terms = Os.filter((o) => o.id !== center.id);
      const dblO = terms.find(
        (o) => hasEdgeBetween(edges, center.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4),
      );
      const datO = terms.find(
        (o) =>
          o.id !== dblO?.id &&
          hasDirectedEdge(edges, center.id, o.id, 'dative') &&
          (viewMode === 'ctct' || o.loneE === 6),
      );
      return dblO && datO ? 'Chuẩn Octet O₃ (O=O→O · 2σ, 1π, 1 cho–nhận)' : null;
    },
  },
  {
    id: 'lew_10_no2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'NO₂ (Gốc tự do 1e lẻ + N→O)',
    formula: 'NO₂',
    name: 'Nitrogen dioxide (1e lẻ + N→O)',
    atoms: { N: 1, O: 2 },
    totalValence: 17,
    stepByStepHint: [
      'Tổng 17e lẻ → nguyên tử trung tâm N còn 1e độc thân (•).',
      'N nối đôi 1 O (4e tự do) và tạo liên kết cho–nhận N→O với O còn lại (6e tự do).',
    ],
    coreExplanation: 'NO₂ có 17e hóa trị lẻ (gốc tự do nên dễ nhị hợp thành N₂O₄); N ở chu kì 2 dùng 1 liên kết cho–nhận N→O.',
    sample: () => ({
      nodes: [
        { id: 'o1', el: 'O', x: 170, y: 225, loneE: 4, charge: '' },
        { id: 'n1', el: 'N', x: 285, y: 170, loneE: 1, charge: '' },
        { id: 'o2', el: 'O', x: 400, y: 225, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'o1', to: 'n1', type: 'double' },
        { id: 'e2', from: 'n1', to: 'o2', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const N = nodes.find((n) => n.el === 'N');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!N || Os.length !== 2 || edges.length !== 2) return null;
      if (viewMode !== 'ctct' && N.loneE !== 1) return null;
      const dblO = Os.find(
        (o) => hasEdgeBetween(edges, N.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4),
      );
      const datO = Os.find(
        (o) =>
          o.id !== dblO?.id &&
          hasDirectedEdge(edges, N.id, o.id, 'dative') &&
          (viewMode === 'ctct' || o.loneE === 6),
      );
      return dblO && datO ? 'Chính xác gốc tự do NO₂ (1 nối đôi N=O, 1 mũi tên N→O, 1e lẻ trên N)' : null;
    },
  },
  {
    id: 'lew_10_so2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'SO₂ (Sulfur dioxide · S→O)',
    formula: 'SO₂',
    name: 'Sulfur dioxide (1 S=O + 1 S→O)',
    atoms: { S: 1, O: 2 },
    totalValence: 18,
    stepByStepHint: [
      'Tổng 18e, đặt S ở giữa (còn 1 cặp e tự do).',
      'Vẽ 1 nối đôi S=O (O: 4e) và 1 mũi tên S→O (O: 6e) chuẩn Octet (hoặc 2 nối đôi S=O mở rộng Octet).',
    ],
    coreExplanation: 'S có độ âm điện nhỏ hơn O nên đứng giữa; viết 1 nối đôi + 1 cho–nhận S→O tuân thủ chặt quy tắc Octet chuẩn SGK KNTT.',
    sample: () => ({
      nodes: [
        { id: 'o1', el: 'O', x: 170, y: 225, loneE: 4, charge: '' },
        { id: 's1', el: 'S', x: 285, y: 170, loneE: 2, charge: '' },
        { id: 'o2', el: 'O', x: 400, y: 225, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'o1', to: 's1', type: 'double' },
        { id: 'e2', from: 's1', to: 'o2', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const S = nodes.find((n) => n.el === 'S');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!S || Os.length !== 2 || edges.length !== 2) return null;
      if (viewMode !== 'ctct' && S.loneE !== 2) return null;
      const dblO = Os.find(
        (o) => hasEdgeBetween(edges, S.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4),
      );
      const datO = Os.find(
        (o) =>
          o.id !== dblO?.id &&
          hasDirectedEdge(edges, S.id, o.id, 'dative') &&
          (viewMode === 'ctct' || o.loneE === 6),
      );
      if (dblO && datO) return 'Chuẩn Octet (1 nối đôi S=O, 1 mũi tên cho–nhận S→O)';
      if (Os.every((o) => hasEdgeBetween(edges, S.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4))) {
        return 'Mở rộng Octet (2 liên kết đôi S=O)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_so3',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'SO₃ (Sulfur trioxide · 1 S=O + 2 S→O)',
    formula: 'SO₃',
    name: 'Sulfur trioxide (2 mũi tên S→O)',
    atoms: { S: 1, O: 3 },
    totalValence: 24,
    stepByStepHint: [
      'Tổng e hóa trị = 6 + 3×6 = 24e; đặt S ở tâm tam giác đều.',
      'Chuẩn Octet: nối 1 O bằng liên kết đôi S=O (4e tự do) và 2 O còn lại bằng 2 mũi tên cho–nhận S→O (mỗi O 6e tự do, S hết e tự do).',
    ],
    coreExplanation: 'Trong SO₃ chuẩn Octet, nguyên tử S dùng 2e độc thân tạo S=O và dùng cả 2 cặp e tự do cho sang 2 nguyên tử O còn lại (cũng chấp nhận mở rộng Octet 3 nối đôi S=O).',
    sample: () => ({
      nodes: [
        { id: 's1', el: 'S', x: 285, y: 205, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 285, y: 105, loneE: 4, charge: '' },
        { id: 'o2', el: 'O', x: 190, y: 270, loneE: 6, charge: '' },
        { id: 'o3', el: 'O', x: 380, y: 270, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 's1', to: 'o1', type: 'double' },
        { id: 'e2', from: 's1', to: 'o2', type: 'dative' },
        { id: 'e3', from: 's1', to: 'o3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const S = nodes.find((n) => n.el === 'S');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!S || Os.length !== 3 || edges.length !== 3) return null;
      if (viewMode !== 'ctct' && S.loneE !== 0) return null;
      const dblOs = Os.filter(
        (o) => hasEdgeBetween(edges, S.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4),
      );
      const datOs = Os.filter(
        (o) => hasDirectedEdge(edges, S.id, o.id, 'dative') && (viewMode === 'ctct' || o.loneE === 6),
      );
      if (dblOs.length === 1 && datOs.length === 2) return 'Chuẩn Octet SO₃ (1 nối đôi S=O + 2 mũi tên S→O · 3σ, 1π)';
      if (dblOs.length === 3) return 'Mở rộng Octet SO₃ (3 nối đôi S=O · 3σ, 3π)';
      return null;
    },
  },
  {
    id: 'lew_10_hno3',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'HNO₃ (Nitric acid · Bắt buộc N→O)',
    formula: 'HNO₃',
    name: 'Nitric acid (H–O–N(=O)→O)',
    atoms: { H: 1, N: 1, O: 3 },
    totalValence: 24,
    stepByStepHint: [
      'Nối khung H–O–N (O này có 4e tự do) và gắn 2 O còn lại vào N.',
      'Dùng 1 nối đôi N=O (O còn 4e) và bắt buộc 1 mũi tên cho–nhận N→O (O còn 6e).',
      'Lưu ý hóa trị: N có cộng hóa trị (hóa trị) = 4 (gồm 3 cặp góp chung + 1 cho–nhận), KHÁC với số oxi hóa +5.',
    ],
    coreExplanation: 'N ở chu kì 2 không có phân lớp d nên tối đa chỉ tạo 4 liên kết (không thể mở rộng Octet thành 5 gạch!). Vì vậy trong HNO₃, cộng hóa trị (hóa trị) của N bằng 4 (gồm 1 nối đơn H–O–N, 1 nối đôi N=O và 1 liên kết cho–nhận N→O), khác với số oxi hóa của N là +5.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 115, y: 205, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 205, y: 205, loneE: 4, charge: '' },
        { id: 'n1', el: 'N', x: 305, y: 205, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 400, y: 130, loneE: 4, charge: '' },
        { id: 'o3', el: 'O', x: 400, y: 280, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' },
        { id: 'e2', from: 'o1', to: 'n1', type: 'single' },
        { id: 'e3', from: 'n1', to: 'o2', type: 'double' },
        { id: 'e4', from: 'n1', to: 'o3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const N = nodes.find((n) => n.el === 'N');
      const H = nodes.find((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!N || !H || Os.length !== 3 || edges.length !== 4) return null;
      if (viewMode !== 'ctct' && (N.loneE !== 0 || H.loneE !== 0)) return null;
      const ohO = Os.find(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, H.id, o.id, 'single') &&
          hasEdgeBetween(edges, N.id, o.id, 'single'),
      );
      if (!ohO) return null;
      const rem = Os.filter((o) => o.id !== ohO.id);
      const dblO = rem.find(
        (o) => hasEdgeBetween(edges, N.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4),
      );
      const datO = rem.find(
        (o) =>
          o.id !== dblO?.id &&
          hasDirectedEdge(edges, N.id, o.id, 'dative') &&
          (viewMode === 'ctct' || o.loneE === 6),
      );
      return dblO && datO ? 'Chính xác HNO₃ chuẩn Octet (H–O–N(=O)→O · 4σ, 1π, 1 cho–nhận)' : null;
    },
  },
  {
    id: 'lew_10_h2so3',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'H₂SO₃ (Sulfurous acid · 1 mũi tên S→O)',
    formula: 'H₂SO₃',
    name: 'Sulfurous acid ((HO)₂S→O)',
    atoms: { H: 2, S: 1, O: 3 },
    totalValence: 26,
    stepByStepHint: [
      'Tổng e hóa trị = 2×1 + 6 + 3×6 = 26e.',
      'Đặt S ở giữa nối 2 nhóm –O–H (mỗi O có 4e tự do) và 1 mũi tên S→O tới O thứ ba (6e tự do); trên S còn 1 cặp e tự do (2e).',
    ],
    coreExplanation: 'Trong H₂SO₃ chuẩn Octet, S tạo 2 liên kết đơn với 2 nhóm –OH, dùng 1 cặp e tự do tạo liên kết cho–nhận S→O và vẫn còn 1 cặp e tự do trên S.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 105, y: 225, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 190, y: 225, loneE: 4, charge: '' },
        { id: 's1', el: 'S', x: 285, y: 225, loneE: 2, charge: '' },
        { id: 'o2', el: 'O', x: 380, y: 225, loneE: 4, charge: '' },
        { id: 'h2', el: 'H', x: 465, y: 225, loneE: 0, charge: '' },
        { id: 'o3', el: 'O', x: 285, y: 120, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' },
        { id: 'e2', from: 'o1', to: 's1', type: 'single' },
        { id: 'e3', from: 's1', to: 'o2', type: 'single' },
        { id: 'e4', from: 'o2', to: 'h2', type: 'single' },
        { id: 'e5', from: 's1', to: 'o3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const S = nodes.find((n) => n.el === 'S');
      const Hs = nodes.filter((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!S || Hs.length !== 2 || Os.length !== 3 || edges.length !== 5) return null;
      if (viewMode !== 'ctct' && (S.loneE !== 2 || Hs.some((h) => h.loneE !== 0))) return null;
      const ohOs = Os.filter(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, S.id, o.id, 'single') &&
          Hs.some((h) => hasEdgeBetween(edges, h.id, o.id, 'single')),
      );
      if (ohOs.length !== 2) return null;
      const termO = Os.find((o) => !ohOs.some((x) => x.id === o.id));
      if (!termO) return null;
      if (hasDirectedEdge(edges, S.id, termO.id, 'dative') && (viewMode === 'ctct' || termO.loneE === 6)) {
        return 'Chuẩn Octet H₂SO₃ ((HO)₂S→O · 5σ, 1 cho–nhận, S còn 1 cặp e tự do)';
      }
      if (hasEdgeBetween(edges, S.id, termO.id, 'double') && (viewMode === 'ctct' || termO.loneE === 4)) {
        return 'Mở rộng Octet H₂SO₃ ((HO)₂S=O)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_h2so4',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'H₂SO₄ (Sulfuric acid · 2 mũi tên S→O)',
    formula: 'H₂SO₄',
    name: 'Sulfuric acid ((HO)₂S(→O)₂)',
    atoms: { H: 2, S: 1, O: 4 },
    totalValence: 32,
    stepByStepHint: [
      'Đặt S ở giữa nối 2 nhóm –O–H (mỗi O có 4e tự do).',
      'Nối 2 O còn lại bằng 2 mũi tên S→O (chuẩn Octet) hoặc 2 nối đôi S=O (mở rộng Octet).',
    ],
    coreExplanation: 'Hai nguyên tử H linh động gắn qua O tạo 2 nhóm –OH (cơ sở tạo muối sulfate SO₄²⁻ khi thay 2 H⁺ bằng cation kim loại).',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 95, y: 205, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 185, y: 205, loneE: 4, charge: '' },
        { id: 's1', el: 'S', x: 285, y: 205, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 385, y: 205, loneE: 4, charge: '' },
        { id: 'h2', el: 'H', x: 475, y: 205, loneE: 0, charge: '' },
        { id: 'o3', el: 'O', x: 285, y: 105, loneE: 6, charge: '' },
        { id: 'o4', el: 'O', x: 285, y: 305, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' },
        { id: 'e2', from: 'o1', to: 's1', type: 'single' },
        { id: 'e3', from: 's1', to: 'o2', type: 'single' },
        { id: 'e4', from: 'o2', to: 'h2', type: 'single' },
        { id: 'e5', from: 's1', to: 'o3', type: 'dative' },
        { id: 'e6', from: 's1', to: 'o4', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const S = nodes.find((n) => n.el === 'S');
      const Hs = nodes.filter((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!S || Hs.length !== 2 || Os.length !== 4 || edges.length !== 6) return null;
      if (viewMode !== 'ctct' && (S.loneE !== 0 || Hs.some((h) => h.loneE !== 0))) return null;
      const ohOs = Os.filter(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, S.id, o.id, 'single') &&
          Hs.some((h) => hasEdgeBetween(edges, h.id, o.id, 'single')),
      );
      if (ohOs.length !== 2) return null;
      const termOs = Os.filter((o) => !ohOs.some((x) => x.id === o.id));
      if (termOs.every((o) => hasDirectedEdge(edges, S.id, o.id, 'dative') && (viewMode === 'ctct' || o.loneE === 6))) {
        return 'Chuẩn Octet (2 mũi tên S→O · 6σ, 0π)';
      }
      if (termOs.every((o) => hasEdgeBetween(edges, S.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4))) {
        return 'Mở rộng Octet (2 liên kết đôi S=O · 6σ, 2π)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_h3po4',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'H₃PO₄ (Phosphoric acid · 1 mũi tên P→O)',
    formula: 'H₃PO₄',
    name: 'Phosphoric acid ((HO)₃P→O)',
    atoms: { H: 3, P: 1, O: 4 },
    totalValence: 32,
    stepByStepHint: [
      'Tổng e hóa trị = 3×1 + 5 + 4×6 = 32e.',
      'Đặt P ở giữa nối đơn với 3 nhóm –O–H (mỗi O có 4e tự do) và phóng 1 mũi tên cho–nhận P→O tới O thứ tư (6e tự do).',
    ],
    coreExplanation: 'P có 5e hóa trị: dùng 3e độc thân nối với 3 nhóm –OH và dùng cặp e tự do cho sang O thứ tư (P→O) để đạt chuẩn Octet (tạo gốc PO₄³⁻ trong muối phosphate).',
    sample: () => ({
      nodes: [
        { id: 'p1', el: 'P', x: 285, y: 205, loneE: 0, charge: '' },
        { id: 'o_top', el: 'O', x: 285, y: 100, loneE: 6, charge: '' },
        { id: 'o1', el: 'O', x: 180, y: 205, loneE: 4, charge: '' },
        { id: 'h1', el: 'H', x: 95, y: 205, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 390, y: 205, loneE: 4, charge: '' },
        { id: 'h2', el: 'H', x: 475, y: 205, loneE: 0, charge: '' },
        { id: 'o3', el: 'O', x: 285, y: 300, loneE: 4, charge: '' },
        { id: 'h3', el: 'H', x: 375, y: 325, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'o_top', type: 'dative' },
        { id: 'e2', from: 'p1', to: 'o1', type: 'single' },
        { id: 'e3', from: 'o1', to: 'h1', type: 'single' },
        { id: 'e4', from: 'p1', to: 'o2', type: 'single' },
        { id: 'e5', from: 'o2', to: 'h2', type: 'single' },
        { id: 'e6', from: 'p1', to: 'o3', type: 'single' },
        { id: 'e7', from: 'o3', to: 'h3', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const P = nodes.find((n) => n.el === 'P');
      const Hs = nodes.filter((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!P || Hs.length !== 3 || Os.length !== 4 || edges.length !== 7) return null;
      if (viewMode !== 'ctct' && (P.loneE !== 0 || Hs.some((h) => h.loneE !== 0))) return null;
      const ohOs = Os.filter(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, P.id, o.id, 'single') &&
          Hs.some((h) => hasEdgeBetween(edges, h.id, o.id, 'single')),
      );
      if (ohOs.length !== 3) return null;
      const termO = Os.find((o) => !ohOs.some((x) => x.id === o.id));
      if (!termO) return null;
      if (hasDirectedEdge(edges, P.id, termO.id, 'dative') && (viewMode === 'ctct' || termO.loneE === 6)) {
        return 'Chuẩn Octet H₃PO₄ ((HO)₃P→O · 7σ, 1 cho–nhận)';
      }
      if (hasEdgeBetween(edges, P.id, termO.id, 'double') && (viewMode === 'ctct' || termO.loneE === 4)) {
        return 'Mở rộng Octet H₃PO₄ ((HO)₃P=O · 7σ, 1π)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_h2co3',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'H₂CO₃ (Carbonic acid · Nền gốc CO₃²⁻)',
    formula: 'H₂CO₃',
    name: 'Carbonic acid ((HO)₂C=O)',
    atoms: { H: 2, C: 1, O: 3 },
    totalValence: 24,
    stepByStepHint: [
      'Tổng e hóa trị = 2×1 + 4 + 3×6 = 24e.',
      'Đặt C ở giữa nối đôi với 1 O (C=O, O có 4e) và nối đơn với 2 nhóm –O–H (mỗi O có 4e tự do).',
    ],
    coreExplanation: 'Khác với HNO₃ hay H₂SO₄, C có 4e độc thân nên tạo thẳng 1 nối đôi C=O và 2 nối đơn C–OH không cần liên kết cho–nhận; khi tách 2 H⁺ sẽ thu được gốc carbonate [CO₃]²⁻.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 285, y: 215, loneE: 0, charge: '' },
        { id: 'o_top', el: 'O', x: 285, y: 110, loneE: 4, charge: '' },
        { id: 'o1', el: 'O', x: 185, y: 245, loneE: 4, charge: '' },
        { id: 'h1', el: 'H', x: 100, y: 245, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 385, y: 245, loneE: 4, charge: '' },
        { id: 'h2', el: 'H', x: 470, y: 245, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'o_top', type: 'double' },
        { id: 'e2', from: 'c1', to: 'o1', type: 'single' },
        { id: 'e3', from: 'o1', to: 'h1', type: 'single' },
        { id: 'e4', from: 'c1', to: 'o2', type: 'single' },
        { id: 'e5', from: 'o2', to: 'h2', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const C = nodes.find((n) => n.el === 'C');
      const Hs = nodes.filter((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!C || Hs.length !== 2 || Os.length !== 3 || edges.length !== 5) return null;
      if (viewMode !== 'ctct' && (C.loneE !== 0 || Hs.some((h) => h.loneE !== 0))) return null;
      const ohOs = Os.filter(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, C.id, o.id, 'single') &&
          Hs.some((h) => hasEdgeBetween(edges, h.id, o.id, 'single')),
      );
      if (ohOs.length !== 2) return null;
      const termO = Os.find((o) => !ohOs.some((x) => x.id === o.id));
      return termO && hasEdgeBetween(edges, C.id, termO.id, 'double') && (viewMode === 'ctct' || termO.loneE === 4)
        ? 'Chuẩn Octet H₂CO₃ ((HO)₂C=O · 5σ, 1π)'
        : null;
    },
  },
  {
    id: 'lew_10_hclo4',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b10',
    bondGroup: 'dative',
    title: 'HClO₄ (Perchloric acid · 3 mũi tên Cl→O)',
    formula: 'HClO₄',
    name: 'Perchloric acid (H–O–Cl(→O)₃)',
    atoms: { H: 1, Cl: 1, O: 4 },
    totalValence: 32,
    stepByStepHint: [
      'Tổng e hóa trị = 1 (H) + 7 (Cl) + 4×6 (O) = 32e.',
      'Đặt Cl ở giữa nối đơn với nhóm –O–H (O có 4e tự do), rồi dùng 3 mũi tên Cl→O nối 3 O còn lại (chuẩn Octet, mỗi O nhận có 6e tự do) hoặc 3 nối đôi Cl=O.',
    ],
    coreExplanation: 'HClO₄ là acid vô cơ mạnh nhất trong dãy oxoacid của chlorine (Cl đạt số oxi hóa cao nhất +7), gồm 1 nhóm H–O–Cl và 3 liên kết cho–nhận Cl→O theo chuẩn Octet.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 105, y: 215, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 195, y: 215, loneE: 4, charge: '' },
        { id: 'cl1', el: 'Cl', x: 300, y: 215, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 300, y: 112, loneE: 6, charge: '' },
        { id: 'o3', el: 'O', x: 405, y: 215, loneE: 6, charge: '' },
        { id: 'o4', el: 'O', x: 300, y: 318, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' },
        { id: 'e2', from: 'o1', to: 'cl1', type: 'single' },
        { id: 'e3', from: 'cl1', to: 'o2', type: 'dative' },
        { id: 'e4', from: 'cl1', to: 'o3', type: 'dative' },
        { id: 'e5', from: 'cl1', to: 'o4', type: 'dative' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Cl = nodes.find((n) => n.el === 'Cl');
      const H = nodes.find((n) => n.el === 'H');
      const Os = nodes.filter((n) => n.el === 'O');
      if (!Cl || !H || Os.length !== 4 || edges.length !== 5) return null;
      if (viewMode !== 'ctct' && (Cl.loneE !== 0 || H.loneE !== 0)) return null;
      const ohO = Os.find(
        (o) =>
          (viewMode === 'ctct' || o.loneE === 4) &&
          hasEdgeBetween(edges, Cl.id, o.id, 'single') &&
          hasEdgeBetween(edges, H.id, o.id, 'single'),
      );
      if (!ohO) return null;
      const termOs = Os.filter((o) => o.id !== ohO.id);
      if (termOs.every((o) => hasDirectedEdge(edges, Cl.id, o.id, 'dative') && (viewMode === 'ctct' || o.loneE === 6))) {
        return 'Chuẩn Octet HClO₄ (3 mũi tên Cl→O · 5σ, 0π)';
      }
      if (termOs.every((o) => hasEdgeBetween(edges, Cl.id, o.id, 'double') && (viewMode === 'ctct' || o.loneE === 4))) {
        return 'Mở rộng Octet HClO₄ (3 nối đôi Cl=O · 5σ, 3π)';
      }
      return null;
    },
  },

  // =========================================================================
  // NHÓM 4: LIÊN KẾT ION & MUỐI (15 CHẤT = 7 MUỐI KHÔNG OXI/OXIDE + 8 MUỐI GỐC ACID)
  // =========================================================================
  makeBinaryIonicItem({
    id: 'lew_10_nacl',
    formula: 'NaCl',
    name: 'Sodium chloride · Ion 1:1',
    metalEl: 'Na',
    metalQty: 1,
    metalCharge: '+1',
    nonMetalEl: 'Cl',
    nonMetalQty: 1,
    nonMetalCharge: '-1',
    totalValence: 8,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'monoatomic', anionEl: 'Cl', anionCharge: '⁻',
      summaryNote: '1 liên kết ion (hút tĩnh điện Na⁺ và Cl⁻) · 0 liên kết cộng hóa trị',
    },
    hint: [
      'Na nhường 1e tạo Na⁺ (0e, điện tích ⁺); Cl nhận 1e tạo Cl⁻ (8e tự do, điện tích ⁻).',
      'Dùng công cụ Liên kết Ion (tia điện ⚡) nối giữa Na⁺ và Cl⁻ (không dùng gạch đơn cộng hóa trị!).',
    ],
    explanation: 'Hiệu độ âm điện Δχ = 3,16 − 0,93 = 2,23 ≥ 1,7: lực hút tĩnh điện giữa Na⁺ và Cl⁻ tạo mạng tinh thể muối ăn bền vững (t°nc = 801 °C).',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_naf',
    formula: 'NaF',
    name: 'Sodium fluoride · Ion 1:1',
    metalEl: 'Na',
    metalQty: 1,
    metalCharge: '+1',
    nonMetalEl: 'F',
    nonMetalQty: 1,
    nonMetalCharge: '-1',
    totalValence: 8,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'monoatomic', anionEl: 'F', anionCharge: '⁻',
      summaryNote: '1 liên kết ion (Na⁺ hút F⁻) · cả hai ion đều đạt cấu hình bền 1s²2s²2p⁶ của Neon',
    },
    hint: [
      'Đặt Na gắn điện tích ⁺ (0e) và F gắn điện tích ⁻ (8e tự do).',
      'Nối bằng công cụ Liên kết Ion (tia điện ⚡).',
    ],
    explanation: 'Bán kính F⁻ nhỏ hơn Cl⁻ nên khoảng cách tâm ion trong NaF ngắn hơn, làm t°nc của NaF (993 °C) cao hơn NaCl (801 °C).',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_kbr',
    formula: 'KBr',
    name: 'Potassium bromide · Ion 1:1',
    metalEl: 'K',
    metalQty: 1,
    metalCharge: '+1',
    nonMetalEl: 'Br',
    nonMetalQty: 1,
    nonMetalCharge: '-1',
    totalValence: 8,
    notebookMeta: {
      cationCoef: 1, cationEl: 'K', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'monoatomic', anionEl: 'Br', anionCharge: '⁻',
      summaryNote: '1 liên kết ion (hút tĩnh điện giữa K⁺ và Br⁻)',
    },
    hint: [
      'K (Z=19) nhường 1e lớp 4s¹ thành K⁺ (0e, điện tích ⁺); Br nhận 1e thành Br⁻ (8e, điện tích ⁻).',
      'Nối K⁺ và Br⁻ bằng công cụ Liên kết Ion (tia điện ⚡).',
    ],
    explanation: 'KBr là hợp chất ion điển hình giữa kim loại kiềm mạnh K và phi kim halogen Br (t°nc = 734 °C).',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_mgo',
    formula: 'MgO',
    name: 'Magnesium oxide · Ion 2+:2−',
    metalEl: 'Mg',
    metalQty: 1,
    metalCharge: '+2',
    nonMetalEl: 'O',
    nonMetalQty: 1,
    nonMetalCharge: '-2',
    totalValence: 8,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Mg', cationCharge: '²⁺',
      anionCoef: 1, radicalType: 'monoatomic', anionEl: 'O', anionCharge: '²⁻',
      summaryNote: 'Liên kết ion 2+ : 2− cực bền (t°nc = 2852 °C, vật liệu chịu lửa)',
    },
    hint: [
      'Mg nhường 2e tạo Mg²⁺ (0e, điện tích ²⁺); O nhận 2e tạo O²⁻ (8e tự do, điện tích ²⁻).',
      'Dùng công cụ Liên kết Ion (⚡) nối giữa Mg²⁺ và O²⁻.',
    ],
    explanation: 'Tích điện tích |+2 × −2| = 4 rất lớn kết hợp bán kính ion nhỏ khiến MgO nóng chảy tới 2852 °C.',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_mgf2',
    formula: 'MgF₂',
    name: 'Magnesium fluoride · Ion 1:2',
    metalEl: 'Mg',
    metalQty: 1,
    metalCharge: '+2',
    nonMetalEl: 'F',
    nonMetalQty: 2,
    nonMetalCharge: '-1',
    totalValence: 16,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Mg', cationCharge: '²⁺',
      anionCoef: 2, radicalType: 'monoatomic', anionEl: 'F', anionCharge: '⁻',
      summaryNote: 'Cation [Mg]²⁺ hút tĩnh điện 2 anion [F]⁻ (tỉ lệ 1 : 2)',
    },
    hint: [
      'Mg ở giữa mang điện tích ²⁺ (0e); hai nguyên tử F ở hai bên mang điện tích ⁻ (mỗi F đủ 8e tự do).',
      'Nối Mg²⁺ với từng ion F⁻ bằng công cụ Liên kết Ion (⚡).',
    ],
    explanation: 'Mỗi nguyên tử Mg nhường 2e cho 2 nguyên tử F tạo 1 cation Mg²⁺ và 2 anion F⁻.',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_mgcl2',
    formula: 'MgCl₂',
    name: 'Magnesium chloride · Ion 1:2',
    metalEl: 'Mg',
    metalQty: 1,
    metalCharge: '+2',
    nonMetalEl: 'Cl',
    nonMetalQty: 2,
    nonMetalCharge: '-1',
    totalValence: 16,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Mg', cationCharge: '²⁺',
      anionCoef: 2, radicalType: 'monoatomic', anionEl: 'Cl', anionCharge: '⁻',
      summaryNote: 'Cation [Mg]²⁺ hút tĩnh điện 2 anion [Cl]⁻ (không có liên kết CHT)',
    },
    hint: [
      'Mg nhường 2e tạo Mg²⁺ (0e, điện tích ²⁺); mỗi Cl nhận 1e tạo Cl⁻ (8e tự do, điện tích ⁻).',
      'Dùng công cụ Liên kết Ion (⚡) nối Mg²⁺ với 2 Cl⁻.',
    ],
    explanation: 'MgCl₂ có nhiều trong nước biển, gồm lực hút tĩnh điện giữa 1 ion Mg²⁺ và 2 ion Cl⁻.',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_na2s',
    formula: 'Na₂S',
    name: 'Sodium sulfide · Ion 2:1',
    metalEl: 'Na',
    metalQty: 2,
    metalCharge: '+1',
    nonMetalEl: 'S',
    nonMetalQty: 1,
    nonMetalCharge: '-2',
    totalValence: 8,
    notebookMeta: {
      cationCoef: 2, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'monoatomic', anionEl: 'S', anionCharge: '²⁻',
      summaryNote: '2 cation [Na]⁺ hút tĩnh điện 1 anion [S]²⁻ (tỉ lệ 2 : 1)',
    },
    hint: [
      'Hai nguyên tử Na nhường tổng cộng 2e tạo 2 ion Na⁺ (0e, điện tích ⁺); S nhận 2e tạo S²⁻ (8e tự do, điện tích ²⁻).',
      'Đặt S²⁻ ở giữa và nối tia điện Ion (⚡) tới 2 ion Na⁺ ở hai bên.',
    ],
    explanation: 'Cả Na⁺ ([Ne]) và S²⁻ ([Ar]) đều đạt cấu hình bền của khí hiếm nhờ sự nhường – nhận hoàn toàn electron.',
  }),
  makeBinaryIonicItem({
    id: 'lew_10_caf2',
    formula: 'CaF₂',
    name: 'Calcium fluoride · Ion 1:2',
    metalEl: 'Ca',
    metalQty: 1,
    metalCharge: '+2',
    nonMetalEl: 'F',
    nonMetalQty: 2,
    nonMetalCharge: '-1',
    totalValence: 16,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Ca', cationCharge: '²⁺',
      anionCoef: 2, radicalType: 'monoatomic', anionEl: 'F', anionCharge: '⁻',
      summaryNote: '1 cation [Ca]²⁺ hút tĩnh điện 2 anion [:F:]⁻ (tỉ lệ 1 : 2)',
    },
    hint: [
      'Ca (Z = 20, nhóm IIA) nhường 2e tạo cation Ca²⁺ (0e tự do, điện tích ²⁺).',
      '2 nguyên tử F (nhóm VIIA) mỗi nguyên tử nhận 1e thành anion F⁻ (8e tự do, điện tích ⁻); đặt [:F:]⁻ [Ca]²⁺ [:F:]⁻ và nối 2 tia điện Ion (⚡).',
    ],
    explanation: 'Trong CaF₂, Ca nhường 2e hóa trị cho 2 nguyên tử F để tạo 1 cation Ca²⁺ ([Ar]) hút tĩnh điện với 2 anion F⁻ ([Ne]) đối xứng [:F:]⁻ [Ca]²⁺ [:F:]⁻.',
  }),

  // ---------- 8 MUỐI CÓ GỐC ACID (TÍCH HỢP ĐỦ TIA ĐIỆN ION ⚡ THEO ĐÚNG HÓA TRỊ + GỐC CHT OCTET) ----------
  makeOxySaltItem({
    id: 'lew_10_nano3',
    formula: 'NaNO₃',
    name: 'Sodium nitrate · Muối gốc NO₃⁻',
    metalEl: 'Na',
    metalQty: 1,
    metalCharge: '+1',
    centerEl: 'N',
    radicalQty: 1,
    radicalType: 'NO3',
    oxyTotal: 3,
    totalValence: 24,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'NO3', anionCharge: '⁻',
      summaryNote: 'Giữa [Na]⁺ và [NO₃]⁻: 1 liên kết ion · Trong [NO₃]⁻: 3σ + 1π (1 nối đơn, 1 nối đôi, 1 cho–nhận N→O)',
    },
    hint: [
      'Cation: đặt Na gắn điện tích ⁺ (0e). Gốc [NO₃]⁻: N ở giữa nối đơn với 1 O⁻ (6e, điện tích ⁻), nối đôi N=O (4e) và cho–nhận N→O (6e).',
      'Nối Na⁺ với đầu O⁻ bằng 1 tia điện Ion (⚡) — không vẽ gạch đơn cộng hóa trị giữa Na và O!',
    ],
    explanation: 'NaNO₃ vừa chứa liên kết ion (1 tia ⚡ giữa Na⁺ và đầu O⁻ của gốc NO₃⁻) vừa chứa liên kết cộng hóa trị phân cực và liên kết cho–nhận N→O bên trong gốc nitrate.',
    buildSample: (mode = 'ion') => {
      const grp = buildNO3Group(0, 360, 215, mode, false);
      return {
        nodes: [
          { id: 'na1', el: 'Na', x: 165, y: 215, loneE: 0, charge: mode === 'ion' ? '+1' : '' },
          ...grp.nodes,
        ],
        edges: [
          ...grp.edges,
          { id: 'ei1', from: 'na1', to: 'o_ion_0', type: mode === 'ion' ? 'ionic' : 'single' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_mgno32',
    formula: 'Mg(NO₃)₂',
    name: 'Magnesium nitrate · Mg²⁺ + 2[NO₃]⁻',
    metalEl: 'Mg',
    metalQty: 1,
    metalCharge: '+2',
    centerEl: 'N',
    radicalQty: 2,
    radicalType: 'NO3',
    oxyTotal: 6,
    totalValence: 48,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Mg', cationCharge: '²⁺',
      anionCoef: 2, radicalType: 'NO3', anionCharge: '⁻',
      summaryNote: 'Giữa [Mg]²⁺ và 2[NO₃]⁻: 2 tia liên kết ion · Trong 2 gốc [NO₃]⁻: tổng 6σ + 2π + 2 mũi tên N→O',
    },
    hint: [
      'Đặt Mg²⁺ (0e, điện tích ²⁺) ở chính giữa và dựng 2 gốc [NO₃]⁻ đối xứng hai bên.',
      'Mỗi gốc [NO₃]⁻ gồm 1 O⁻ (điện tích ⁻, 6e), 1 N=O (4e), 1 N→O (6e); nối Mg²⁺ bằng 2 tia điện Ion (⚡) tới đủ cả 2 đầu O⁻.',
    ],
    explanation: 'Ion Mg²⁺ (hóa trị II) nhường 2e cho 2 gốc nitrate tạo 2 anion NO₃⁻, nối đối xứng 2 tia điện ion ⚡ từ Mg²⁺ tới 2 nguyên tử O⁻.',
    buildSample: (mode = 'ion') => {
      const left = buildNO3Group(0, 138, 215, mode, true);
      const right = buildNO3Group(1, 462, 215, mode, false);
      return {
        nodes: [
          { id: 'mg1', el: 'Mg', x: 300, y: 215, loneE: 0, charge: mode === 'ion' ? '+2' : '' },
          ...left.nodes,
          ...right.nodes,
        ],
        edges: [
          ...left.edges,
          ...right.edges,
          { id: 'ei1', from: 'mg1', to: 'o_ion_0', type: mode === 'ion' ? 'ionic' : 'single' },
          { id: 'ei2', from: 'mg1', to: 'o_ion_1', type: mode === 'ion' ? 'ionic' : 'single' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_na2so4',
    formula: 'Na₂SO₄',
    name: 'Sodium sulfate · 2Na⁺ + [SO₄]²⁻',
    metalEl: 'Na',
    metalQty: 2,
    metalCharge: '+1',
    centerEl: 'S',
    radicalQty: 1,
    radicalType: 'SO4',
    oxyTotal: 4,
    totalValence: 32,
    notebookMeta: {
      cationCoef: 2, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'SO4', anionCharge: '²⁻',
      summaryNote: 'Giữa 2[Na]⁺ và [SO₄]²⁻: 2 tia liên kết ion · Trong [SO₄]²⁻ chuẩn Octet: 4σ + 2 cho–nhận S→O',
    },
    hint: [
      'Gốc [SO₄]²⁻ ở giữa: S nối đơn với 2 O⁻ (6e, điện tích ⁻) trái–phải và phóng 2 mũi tên S→O (6e) lên–xuống.',
      'Đặt 2 ion Na⁺ (0e, điện tích ⁺) ở hai đầu và nối đủ 2 tia điện Ion (⚡) vào 2 nguyên tử O⁻.',
    ],
    explanation: 'Thay 2 nguyên tử H của H₂SO₄ bằng 2 ion Na⁺: 2 cation Na⁺ nối 2 tia điện ion ⚡ vào 2 đầu O⁻ của gốc [SO₄]²⁻.',
    buildSample: (mode = 'ion') => {
      const grp = buildSO4Group(0, 300, 215, mode);
      return {
        nodes: [
          { id: 'na1', el: 'Na', x: 112, y: 215, loneE: 0, charge: mode === 'ion' ? '+1' : '' },
          { id: 'na2', el: 'Na', x: 488, y: 215, loneE: 0, charge: mode === 'ion' ? '+1' : '' },
          ...grp.nodes,
        ],
        edges: [
          ...grp.edges,
          { id: 'ei1', from: 'na1', to: 'ol_0', type: mode === 'ion' ? 'ionic' : 'single' },
          { id: 'ei2', from: 'na2', to: 'or_0', type: mode === 'ion' ? 'ionic' : 'single' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_mgso4',
    formula: 'MgSO₄',
    name: 'Magnesium sulfate · Mg²⁺ + [SO₄]²⁻',
    metalEl: 'Mg',
    metalQty: 1,
    metalCharge: '+2',
    centerEl: 'S',
    radicalQty: 1,
    radicalType: 'SO4',
    oxyTotal: 4,
    totalValence: 32,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Mg', cationCharge: '²⁺',
      anionCoef: 1, radicalType: 'SO4', anionCharge: '²⁻',
      summaryNote: 'Giữa [Mg]²⁺ và [SO₄]²⁻: 2 tia liên kết ion nối vào 2 đầu O⁻ · Trong [SO₄]²⁻ chuẩn Octet: 4σ + 2 cho–nhận S→O',
    },
    hint: [
      'Đặt Mg²⁺ (0e, điện tích ²⁺) bên trái và gốc [SO₄]²⁻ bên phải (S nối đơn 2 đầu O⁻ quay về phía Mg²⁺ và phóng 2 mũi tên S→O sang phải).',
      'Vì Mg²⁺ mang điện tích 2+, bắt buộc nối đủ 2 tia điện Ion (⚡) từ Mg²⁺ tới cả 2 nguyên tử O⁻ (không bỏ trống O⁻ nào).',
    ],
    explanation: 'MgSO₄ gồm cation hóa trị II Mg²⁺ hút tĩnh điện (2 tia ⚡) với cả 2 đầu O⁻ của anion đa nguyên tử [SO₄]²⁻; bên trong gốc sulfate là 2 liên kết đơn S–O⁻ và 2 liên kết cho–nhận S→O.',
    buildSample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      const bondType = isIon ? 'ionic' : 'single';
      return {
        nodes: [
          { id: 'mg1', el: 'Mg', x: 155, y: 215, loneE: 0, charge: isIon ? '+2' : '' },
          { id: 'ol_0', el: 'O', x: 282, y: 148, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'or_0', el: 'O', x: 282, y: 282, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 's_0', el: 'S', x: 365, y: 215, loneE: 0, charge: '' },
          { id: 'ot_0', el: 'O', x: 452, y: 148, loneE: 6, charge: '' },
          { id: 'ob_0', el: 'O', x: 452, y: 282, loneE: 6, charge: '' },
        ],
        edges: [
          { id: 'es1_0', from: 's_0', to: 'ot_0', type: 'dative' },
          { id: 'es2_0', from: 's_0', to: 'ob_0', type: 'dative' },
          { id: 'es3_0', from: 's_0', to: 'ol_0', type: 'single' },
          { id: 'es4_0', from: 's_0', to: 'or_0', type: 'single' },
          { id: 'ei1', from: 'mg1', to: 'ol_0', type: bondType },
          { id: 'ei2', from: 'mg1', to: 'or_0', type: bondType },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_al2so43',
    formula: 'Al₂(SO₄)₃',
    name: 'Aluminium sulfate · 2Al³⁺ + 3[SO₄]²⁻',
    metalEl: 'Al',
    metalQty: 2,
    metalCharge: '+3',
    centerEl: 'S',
    radicalQty: 3,
    radicalType: 'SO4',
    oxyTotal: 12,
    totalValence: 96,
    notebookMeta: {
      cationCoef: 2, cationEl: 'Al', cationCharge: '³⁺',
      anionCoef: 3, radicalType: 'SO4', anionCharge: '²⁻',
      summaryNote: 'Giữa 2[Al]³⁺ và 3[SO₄]²⁻: 6 tia liên kết ion (mỗi Al³⁺ nối 3 tia ⚡) · Trong 3 gốc [SO₄]²⁻ chuẩn Octet: 12σ + 6 cho–nhận S→O',
    },
    hint: [
      'Chế độ "Bản chất Ion (⚡)": mỗi cation Al³⁺ (0e, điện tích ³⁺) nối đủ 3 tia điện ⚡ (tổng 6 tia ⚡) tới đủ 6 nguyên tử O⁻ của 3 gốc [SO₄]²⁻.',
      'Có thể bấm chuyển "CTCT Octet quy ước" để đối chiếu sơ đồ 6 cầu nối quy ước Al–O–S tương ứng.',
    ],
    explanation: 'Về bản chất, Al₂(SO₄)₃ gồm 2 cation Al³⁺ (tổng điện tích +6) hút tĩnh điện bằng 6 tia điện ion ⚡ với 6 đầu O⁻ của 3 anion SO₄²⁻; bên trong mỗi gốc SO₄²⁻ là liên kết cộng hóa trị phân cực và cho–nhận S→O.',
    buildSample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      const bridgeType = isIon ? 'ionic' : 'single';
      const oIonLone = isIon ? 6 : 4;
      const oIonCharge = isIon ? '-1' : '';
      return {
        nodes: [
          { id: 'al1', el: 'Al', x: 290, y: 132, loneE: 0, charge: isIon ? '+3' : '' },
          { id: 'al2', el: 'Al', x: 290, y: 292, loneE: 0, charge: isIon ? '+3' : '' },
          // Gốc SO₄²⁻ số 1 (trái trên)
          { id: 'o1', el: 'O', x: 194, y: 84, loneE: oIonLone, charge: oIonCharge },
          { id: 'o2', el: 'O', x: 194, y: 162, loneE: oIonLone, charge: oIonCharge },
          { id: 's1', el: 'S', x: 120, y: 123, loneE: 0, charge: '' },
          { id: 'o1t', el: 'O', x: 52, y: 80, loneE: 6, charge: '' },
          { id: 'o2t', el: 'O', x: 52, y: 166, loneE: 6, charge: '' },
          // Gốc SO₄²⁻ số 2 (phải giữa — cầu nối giữa 2 Al³⁺)
          { id: 'o3', el: 'O', x: 386, y: 164, loneE: oIonLone, charge: oIonCharge },
          { id: 'o4', el: 'O', x: 386, y: 260, loneE: oIonLone, charge: oIonCharge },
          { id: 's2', el: 'S', x: 462, y: 212, loneE: 0, charge: '' },
          { id: 'o3t', el: 'O', x: 536, y: 164, loneE: 6, charge: '' },
          { id: 'o4t', el: 'O', x: 536, y: 260, loneE: 6, charge: '' },
          // Gốc SO₄²⁻ số 3 (trái dưới)
          { id: 'o5', el: 'O', x: 194, y: 262, loneE: oIonLone, charge: oIonCharge },
          { id: 'o6', el: 'O', x: 194, y: 340, loneE: oIonLone, charge: oIonCharge },
          { id: 's3', el: 'S', x: 120, y: 301, loneE: 0, charge: '' },
          { id: 'o5t', el: 'O', x: 52, y: 258, loneE: 6, charge: '' },
          { id: 'o6t', el: 'O', x: 52, y: 344, loneE: 6, charge: '' },
        ],
        edges: [
          // 6 tia điện ion ⚡ (hoặc 6 cầu nối quy ước khi chuyển chế độ) từ 2 Al³⁺ tới đủ 6 đầu O⁻
          { id: 'ei1', from: 'al1', to: 'o1', type: bridgeType },
          { id: 'ei2', from: 'al1', to: 'o2', type: bridgeType },
          { id: 'ei3', from: 'al1', to: 'o3', type: bridgeType },
          { id: 'ei4', from: 'al2', to: 'o4', type: bridgeType },
          { id: 'ei5', from: 'al2', to: 'o5', type: bridgeType },
          { id: 'ei6', from: 'al2', to: 'o6', type: bridgeType },
          // Nội bộ 3 gốc SO₄²⁻ chuẩn Octet
          { id: 'e7', from: 's1', to: 'o1', type: 'single' },
          { id: 'e8', from: 's1', to: 'o2', type: 'single' },
          { id: 'e9', from: 's1', to: 'o1t', type: 'dative' },
          { id: 'e10', from: 's1', to: 'o2t', type: 'dative' },
          { id: 'e11', from: 's2', to: 'o3', type: 'single' },
          { id: 'e12', from: 's2', to: 'o4', type: 'single' },
          { id: 'e13', from: 's2', to: 'o3t', type: 'dative' },
          { id: 'e14', from: 's2', to: 'o4t', type: 'dative' },
          { id: 'e15', from: 's3', to: 'o5', type: 'single' },
          { id: 'e16', from: 's3', to: 'o6', type: 'single' },
          { id: 'e17', from: 's3', to: 'o5t', type: 'dative' },
          { id: 'e18', from: 's3', to: 'o6t', type: 'dative' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_na3po4',
    formula: 'Na₃PO₄',
    name: 'Sodium phosphate · 3Na⁺ + [PO₄]³⁻',
    metalEl: 'Na',
    metalQty: 3,
    metalCharge: '+1',
    centerEl: 'P',
    radicalQty: 1,
    radicalType: 'PO4',
    oxyTotal: 4,
    totalValence: 32,
    notebookMeta: {
      cationCoef: 3, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'PO4', anionCharge: '³⁻',
      summaryNote: 'Giữa 3[Na]⁺ và [PO₄]³⁻: 3 tia liên kết ion · Trong [PO₄]³⁻ chuẩn Octet: 4σ (3 đơn P–O⁻ + 1 cho–nhận P→O)',
    },
    hint: [
      'Gốc [PO₄]³⁻ ở giữa: P nối đơn với 3 nguyên tử O⁻ (mỗi O⁻ có 6e, điện tích ⁻) và phóng 1 mũi tên P→O (6e).',
      'Đặt 3 ion Na⁺ (0e, điện tích ⁺) nối đủ 3 tia điện Ion (⚡) tới cả 3 nguyên tử O⁻.',
    ],
    explanation: 'Ba nguyên tử H trong H₃PO₄ được thay thế hoàn toàn bằng 3 cation Na⁺ nối 3 tia điện ion ⚡ vào 3 đầu O⁻ tạo muối trung hòa Na₃PO₄.',
    buildSample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      return {
        nodes: [
          { id: 'p_0', el: 'P', x: 300, y: 184, loneE: 0, charge: '' },
          { id: 'ot_0', el: 'O', x: 300, y: 104, loneE: 6, charge: '' },
          { id: 'ol_0', el: 'O', x: 214, y: 184, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'or_0', el: 'O', x: 386, y: 184, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'ob_0', el: 'O', x: 300, y: 262, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'na1', el: 'Na', x: 116, y: 184, loneE: 0, charge: isIon ? '+1' : '' },
          { id: 'na2', el: 'Na', x: 484, y: 184, loneE: 0, charge: isIon ? '+1' : '' },
          { id: 'na3', el: 'Na', x: 300, y: 342, loneE: 0, charge: isIon ? '+1' : '' },
        ],
        edges: [
          { id: 'ep1', from: 'p_0', to: 'ot_0', type: 'dative' },
          { id: 'ep2', from: 'p_0', to: 'ol_0', type: 'single' },
          { id: 'ep3', from: 'p_0', to: 'or_0', type: 'single' },
          { id: 'ep4', from: 'p_0', to: 'ob_0', type: 'single' },
          { id: 'ei1', from: 'na1', to: 'ol_0', type: isIon ? 'ionic' : 'single' },
          { id: 'ei2', from: 'na2', to: 'or_0', type: isIon ? 'ionic' : 'single' },
          { id: 'ei3', from: 'na3', to: 'ob_0', type: isIon ? 'ionic' : 'single' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_na2co3',
    formula: 'Na₂CO₃',
    name: 'Sodium carbonate · 2Na⁺ + [CO₃]²⁻',
    metalEl: 'Na',
    metalQty: 2,
    metalCharge: '+1',
    centerEl: 'C',
    radicalQty: 1,
    radicalType: 'CO3',
    oxyTotal: 3,
    totalValence: 24,
    notebookMeta: {
      cationCoef: 2, cationEl: 'Na', cationCharge: '⁺',
      anionCoef: 1, radicalType: 'CO3', anionCharge: '²⁻',
      summaryNote: 'Giữa 2[Na]⁺ và [CO₃]²⁻: 2 tia liên kết ion · Trong [CO₃]²⁻: 3σ + 1π (1 nối đôi C=O và 2 nối đơn C–O⁻)',
    },
    hint: [
      'Gốc [CO₃]²⁻: C ở giữa nối đôi với 1 O (4e tự do) và nối đơn với 2 O⁻ (mỗi O⁻ có 6e tự do, điện tích ⁻).',
      'Đặt 2 ion Na⁺ (0e, điện tích ⁺) hai bên và nối đủ 2 tia điện Ion (⚡) tới 2 nguyên tử O⁻.',
    ],
    explanation: 'Soda (Na₂CO₃) gồm 2 cation Na⁺ nối 2 tia điện ion ⚡ với 2 đầu O⁻ của anion carbonate [CO₃]²⁻; bên trong [CO₃]²⁻ không cần liên kết cho–nhận vì C có sẵn 4e độc thân.',
    buildSample: (mode = 'ion') => {
      const grp = buildCO3Group(300, 218, mode);
      return {
        nodes: [
          { id: 'na1', el: 'Na', x: 122, y: 272, loneE: 0, charge: mode === 'ion' ? '+1' : '' },
          { id: 'na2', el: 'Na', x: 478, y: 272, loneE: 0, charge: mode === 'ion' ? '+1' : '' },
          ...grp.nodes,
        ],
        edges: [
          ...grp.edges,
          { id: 'ei1', from: 'na1', to: 'ol_0', type: mode === 'ion' ? 'ionic' : 'single' },
          { id: 'ei2', from: 'na2', to: 'or_0', type: mode === 'ion' ? 'ionic' : 'single' },
        ],
      };
    },
  }),
  makeOxySaltItem({
    id: 'lew_10_caco3',
    formula: 'CaCO₃',
    name: 'Calcium carbonate · Đá vôi [Ca]²⁺[CO₃]²⁻',
    metalEl: 'Ca',
    metalQty: 1,
    metalCharge: '+2',
    centerEl: 'C',
    radicalQty: 1,
    radicalType: 'CO3',
    oxyTotal: 3,
    totalValence: 24,
    notebookMeta: {
      cationCoef: 1, cationEl: 'Ca', cationCharge: '²⁺',
      anionCoef: 1, radicalType: 'CO3', anionCharge: '²⁻',
      summaryNote: 'Giữa [Ca]²⁺ và [CO₃]²⁻: 2 tia liên kết ion nối vào 2 đầu O⁻ · Trong [CO₃]²⁻: 3σ + 1π (1 nối đôi C=O và 2 nối đơn C–O⁻)',
    },
    hint: [
      'Đặt Ca²⁺ (0e, điện tích ²⁺) bên trái và dựng gốc [CO₃]²⁻ bên phải gồm C nối đôi 1 O (4e) + nối đơn 2 O⁻ (6e, điện tích ⁻) quay về phía Ca²⁺.',
      'Vì Ca²⁺ có hóa trị II (+2), hãy nối đủ 2 tia điện Ion (⚡) từ Ca²⁺ tới cả 2 nguyên tử O⁻ của gốc carbonate.',
    ],
    explanation: 'CaCO₃ (thành phần chính của đá vôi, vỏ sò, san hô) gồm cation Ca²⁺ nối 2 tia điện ion ⚡ vào 2 đầu O⁻ của gốc [CO₃]²⁻ và liên kết cộng hóa trị (3σ + 1π) bên trong [CO₃]²⁻.',
    buildSample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      const bondType = isIon ? 'ionic' : 'single';
      return {
        nodes: [
          { id: 'ca1', el: 'Ca', x: 160, y: 215, loneE: 0, charge: isIon ? '+2' : '' },
          { id: 'ol_0', el: 'O', x: 286, y: 148, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'or_0', el: 'O', x: 286, y: 282, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'c_0', el: 'C', x: 370, y: 215, loneE: 0, charge: '' },
          { id: 'ot_0', el: 'O', x: 458, y: 215, loneE: 4, charge: '' },
        ],
        edges: [
          { id: 'ec1', from: 'c_0', to: 'ot_0', type: 'double' },
          { id: 'ec2', from: 'c_0', to: 'ol_0', type: 'single' },
          { id: 'ec3', from: 'c_0', to: 'or_0', type: 'single' },
          { id: 'ei1', from: 'ca1', to: 'ol_0', type: bondType },
          { id: 'ei2', from: 'ca1', to: 'or_0', type: bondType },
        ],
      };
    },
  }),
  {
    id: 'lew_10_naclo',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isSalt: true,
    title: 'NaClO (Sodium hypochlorite · [Na]⁺[O⁻–Cl])',
    formula: 'NaClO',
    name: 'Sodium hypochlorite · [Na]⁺ + [Cl–O]⁻',
    atoms: { Na: 1, Cl: 1, O: 1 },
    totalValence: 14,
    notebookMeta: {
      cationCoef: 1,
      cationEl: 'Na',
      cationCharge: '⁺',
      anionCoef: 1,
      radicalType: 'ClO',
      anionCharge: '⁻',
      summaryNote: 'Giữa [Na]⁺ và [O⁻–Cl]: 1 tia liên kết ion · Bên trong anion [ClO]⁻: 1 liên kết đơn O–Cl (1σ, 0π)',
    },
    stepByStepHint: [
      'Tổng e hóa trị = 1 (Na) + 6 (O) + 7 (Cl) = 14e.',
      'Đặt Na⁺ (0e, điện tích ⁺) nối 1 tia điện Ion (⚡) với O⁻ (6e tự do, điện tích ⁻); O⁻ nối đơn với Cl (6e tự do).',
    ],
    coreExplanation: 'Nước Javel (chứa muối NaClO) có chứa cation Na⁺ liên kết ion với anion hypochlorite [O⁻–Cl], trong đó Cl có số oxi hóa +1 gây tính tẩy màu và sát khuẩn mạnh.',
    sample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      return {
        nodes: [
          { id: 'na1', el: 'Na', x: 165, y: 215, loneE: 0, charge: isIon ? '+1' : '' },
          { id: 'o1', el: 'O', x: 300, y: 215, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'cl1', el: 'Cl', x: 425, y: 215, loneE: 6, charge: '' },
        ],
        edges: [
          { id: 'ei1', from: 'na1', to: 'o1', type: isIon ? 'ionic' : 'single' },
          { id: 'ec1', from: 'o1', to: 'cl1', type: 'single' },
        ],
      };
    },
    validate: (nodes, edges, viewMode = 'lewis') => {
      if (nodes.length !== 3 || edges.length !== 2) return null;
      const Na = nodes.find((n) => n.el === 'Na');
      const O = nodes.find((n) => n.el === 'O');
      const Cl = nodes.find((n) => n.el === 'Cl');
      if (!Na || !O || !Cl) return null;
      const cov = nonIonicEdgesOf(edges);
      const ionE = ionicEdgesOf(edges);
      const oClEdges = cov.filter(
        (e) => (e.from === O.id && e.to === Cl.id) || (e.from === Cl.id && e.to === O.id),
      );
      const oClOk =
        oClEdges.length === 1 &&
        oClEdges[0].type === 'single' &&
        !Cl.charge &&
        (viewMode === 'ctct' || Cl.loneE === 6);
      if (!oClOk) return null;

      if (ionE.length === 1 && cov.length === 1) {
        const sparkOk =
          Na.charge === '+1' &&
          O.charge === '-1' &&
          (viewMode === 'ctct' || (Na.loneE === 0 && O.loneE === 6)) &&
          hasEdgeBetween(ionE, Na.id, O.id, 'ionic');
        return sparkOk ? 'Chính xác NaClO chuẩn Bản chất Ion (1 tia ⚡ từ Na⁺ tới O⁻–Cl)' : null;
      }
      if (ionE.length === 0 && cov.length === 2) {
        const naOEdges = cov.filter(
          (e) => (e.from === Na.id && e.to === O.id) || (e.from === O.id && e.to === Na.id),
        );
        const bridgeOk =
          !Na.charge &&
          !O.charge &&
          naOEdges.length === 1 &&
          naOEdges[0].type === 'single' &&
          (viewMode === 'ctct' || (Na.loneE === 0 && O.loneE === 4));
        return bridgeOk ? 'Chính xác CTCT quy ước Na–O–Cl (bản chất giữa Na⁺ và O⁻ là liên kết ion ⚡)' : null;
      }
      return null;
    },
  },
  {
    id: 'lew_10_na2o2',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isSalt: true,
    title: 'Na₂O₂ (Sodium peroxide · 2[Na]⁺[O⁻–O⁻])',
    formula: 'Na₂O₂',
    name: 'Sodium peroxide · 2Na⁺ + [O–O]²⁻',
    atoms: { Na: 2, O: 2 },
    totalValence: 14,
    notebookMeta: {
      cationCoef: 2,
      cationEl: 'Na',
      cationCharge: '⁺',
      anionCoef: 1,
      radicalType: 'O2_peroxide',
      anionCharge: '²⁻',
      summaryNote: 'Giữa 2[Na]⁺ và cầu peroxide [O⁻–O⁻]: 2 tia liên kết ion · Bên trong [O₂]²⁻: 1 liên kết đơn O–O (1σ, 0π)',
    },
    stepByStepHint: [
      'Tổng e hóa trị = 2×1 (Na) + 2×6 (O) = 14e.',
      'Hai nguyên tử O nối đơn với nhau thành cầu peroxide [⁻O–O⁻]²⁻ (mỗi O mang 6e tự do, điện tích ⁻); mỗi Na⁺ (0e, điện tích ⁺) nối 1 tia điện ⚡ tới mỗi O⁻.',
    ],
    coreExplanation: 'Na₂O₂ dùng trong bình lặn và tàu ngầm để tái tạo O₂ từ CO₂; chứa anion peroxide [⁻O–O⁻]²⁻ liên kết ion với 2 cation Na⁺ (số oxi hóa của O bằng -1).',
    sample: (mode = 'ion') => {
      const isIon = mode === 'ion';
      const bridgeType = isIon ? 'ionic' : 'single';
      return {
        nodes: [
          { id: 'na1', el: 'Na', x: 115, y: 215, loneE: 0, charge: isIon ? '+1' : '' },
          { id: 'o1', el: 'O', x: 245, y: 215, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'o2', el: 'O', x: 355, y: 215, loneE: isIon ? 6 : 4, charge: isIon ? '-1' : '' },
          { id: 'na2', el: 'Na', x: 485, y: 215, loneE: 0, charge: isIon ? '+1' : '' },
        ],
        edges: [
          { id: 'ei1', from: 'na1', to: 'o1', type: bridgeType },
          { id: 'ec1', from: 'o1', to: 'o2', type: 'single' },
          { id: 'ei2', from: 'na2', to: 'o2', type: bridgeType },
        ],
      };
    },
    validate: (nodes, edges, viewMode = 'lewis') => {
      const Nas = nodes.filter((n) => n.el === 'Na');
      const Os = nodes.filter((n) => n.el === 'O');
      if (nodes.length !== 4 || Nas.length !== 2 || Os.length !== 2 || edges.length !== 3) return null;
      const cov = nonIonicEdgesOf(edges);
      const ionE = ionicEdgesOf(edges);
      const ooEdges = cov.filter(
        (e) => (e.from === Os[0].id && e.to === Os[1].id) || (e.from === Os[1].id && e.to === Os[0].id),
      );
      if (ooEdges.length !== 1 || ooEdges[0].type !== 'single') return null;

      if (ionE.length === 2 && cov.length === 1) {
        const naOk = Nas.every(
          (na) =>
            na.charge === '+1' &&
            (viewMode === 'ctct' || na.loneE === 0) &&
            ionE.filter((e) => e.from === na.id || e.to === na.id).length === 1,
        );
        const oOk = Os.every(
          (o) =>
            o.charge === '-1' &&
            (viewMode === 'ctct' || o.loneE === 6) &&
            ionE.filter((e) => e.from === o.id || e.to === o.id).length === 1,
        );
        const pairOk = ionE.every((e) => {
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          return (a?.el === 'Na' && b?.el === 'O') || (a?.el === 'O' && b?.el === 'Na');
        });
        return naOk && oOk && pairOk
          ? 'Chính xác Na₂O₂ chuẩn Bản chất Ion (2 tia ⚡ + cầu đơn peroxide O–O)'
          : null;
      }
      if (ionE.length === 0 && cov.length === 3) {
        if (nodes.some((n) => Boolean(n.charge))) return null;
        if (!cov.every((e) => e.type === 'single')) return null;
        const oxyIdSet = new Set(Os.map((o) => o.id));
        const bridgedOxyIds = new Set();
        const naCovOk = Nas.every((na) => {
          if (viewMode !== 'ctct' && na.loneE !== 0) return false;
          const mEdges = cov.filter((e) => e.from === na.id || e.to === na.id);
          if (mEdges.length !== 1 || mEdges[0].type !== 'single') return false;
          const otherId = mEdges[0].from === na.id ? mEdges[0].to : mEdges[0].from;
          if (!oxyIdSet.has(otherId)) return false;
          bridgedOxyIds.add(otherId);
          return true;
        });
        const oCovOk = bridgedOxyIds.size === 2 && Os.every((o) => viewMode === 'ctct' || o.loneE === 4);
        return naCovOk && oCovOk
          ? 'Chính xác CTCT quy ước Na–O–O–Na (bản chất là 2 cation Na⁺ và anion [O–O]²⁻)'
          : null;
      }
      return null;
    },
  },
  {
    id: 'lew_10_naoh',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isSalt: true,
    disallowCovalentMetalBridge: true,
    title: 'NaOH (Sodium hydroxide · [Na]⁺ [:O:H]⁻)',
    formula: 'NaOH',
    name: 'Sodium hydroxide · [Na]⁺ + [:O–H]⁻',
    atoms: { Na: 1, O: 1, H: 1 },
    totalValence: 8,
    notebookMeta: {
      cationCoef: 1,
      cationEl: 'Na',
      cationCharge: '⁺',
      anionCoef: 1,
      radicalType: 'OH',
      anionCharge: '⁻',
      summaryNote: 'Giữa [Na]⁺ và [:O:H]⁻: 1 tia liên kết ion ⚡ · Bên trong ion hydroxide [O–H]⁻: 1 gạch đơn O–H (1σ) + 3 cặp e riêng quanh O (tuyệt đối không vẽ gạch CHT Na–O)',
    },
    stepByStepHint: [
      'Tổng e hóa trị = 1 (Na) + 6 (O) + 1 (H) = 8e.',
      'Đặt Na⁺ (0e, điện tích ⁺) nối 1 tia điện Ion (⚡) tới O⁻ (6e tự do = 3 cặp ••, điện tích ⁻). Tuyệt đối KHÔNG nối gạch CHT Na–O.',
      'Trong cụm anion [:O:H]⁻, nối 1 liên kết đơn giữa O⁻ và H (0e tự do).',
    ],
    coreExplanation: 'Kiềm NaOH là hợp chất ion gồm cation [Na]⁺ hút tĩnh điện với anion hydroxide [:O:H]⁻. Bên trong ion OH⁻ có 1 liên kết cộng hóa trị đơn phân cực O–H (1σ) và O còn 3 cặp e riêng (6e tự do).',
    sample: () => ({
      nodes: [
        { id: 'na1', el: 'Na', x: 170, y: 215, loneE: 0, charge: '+1' },
        { id: 'o1', el: 'O', x: 325, y: 215, loneE: 6, charge: '-1' },
        { id: 'h1', el: 'H', x: 430, y: 215, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'ei1', from: 'na1', to: 'o1', type: 'ionic' },
        { id: 'ec1', from: 'o1', to: 'h1', type: 'single' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      if (nodes.length !== 3 || edges.length !== 2) return null;
      const Na = nodes.find((n) => n.el === 'Na');
      const O = nodes.find((n) => n.el === 'O');
      const H = nodes.find((n) => n.el === 'H');
      if (!Na || !O || !H) return null;
      const cov = nonIonicEdgesOf(edges);
      const ionE = ionicEdgesOf(edges);
      // Chặn hoàn toàn gạch cộng hóa trị Na–O
      if (ionE.length !== 1 || cov.length !== 1) return null;
      const sparkOk =
        Na.charge === '+1' &&
        O.charge === '-1' &&
        !H.charge &&
        (viewMode === 'ctct' || (Na.loneE === 0 && O.loneE === 6 && H.loneE === 0)) &&
        hasEdgeBetween(ionE, Na.id, O.id, 'ionic');
      const ohOk = hasEdgeBetween(cov, O.id, H.id, 'single');
      return sparkOk && ohOk
        ? 'Chính xác NaOH chuẩn [Na]⁺ [:O:H]⁻ (1 tia ion ⚡ + 1 gạch đơn O–H, 3 cặp e riêng quanh O)'
        : null;
    },
  },
  {
    id: 'lew_10_nh4cl',
    gameId: 'lewis',
    grade: 10,
    chapterId: 'k10_c3',
    lesson: 'k10_b9',
    bondGroup: 'ionic',
    isSalt: true,
    isPolyatomicCationSalt: true,
    disallowCovalentMetalBridge: true,
    title: 'NH₄Cl (Ammonium chloride · [NH₄]⁺ [:Cl:]⁻)',
    formula: 'NH₄Cl',
    name: 'Ammonium chloride · [NH₄]⁺ + [:Cl:]⁻',
    atoms: { N: 1, H: 4, Cl: 1 },
    totalValence: 16,
    notebookMeta: {
      cationCoef: 1,
      cationEl: 'NH₄',
      cationRadicalType: 'NH4',
      cationCharge: '⁺',
      anionCoef: 1,
      radicalType: 'monoatomic',
      anionEl: 'Cl',
      anionCharge: '⁻',
      summaryNote: 'Giữa cation [NH₄]⁺ và anion [:Cl:]⁻: 1 tia liên kết ion ⚡ · Bên trong [NH₄]⁺: 3 gạch đơn N–H (3σ) + 1 mũi tên cho–nhận N→H (1σ)',
    },
    stepByStepHint: [
      'Tổng e hóa trị = 5 (N) + 4×1 (H) + 7 (Cl) = 16e.',
      'Dựng cation [NH₄]⁺: nối 3 gạch đơn N–H và 1 mũi tên cho–nhận N→H (N không còn e tự do, gắn điện tích ⁺).',
      'Đặt Cl⁻ bên cạnh (8e tự do, gắn điện tích ⁻) và nối 1 tia điện Ion (⚡) từ N⁺ sang Cl⁻.',
    ],
    coreExplanation: 'NH₄Cl là hợp chất ion đặc biệt KHÔNG chứa kim loại: gồm cation đa nguyên tử [NH₄]⁺ (3 liên kết đơn N–H + 1 liên kết cho–nhận N→H) hút tĩnh điện với anion [:Cl:]⁻.',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 225, y: 215, loneE: 0, charge: '+1' },
        { id: 'h1', el: 'H', x: 155, y: 145, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 155, y: 285, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 295, y: 285, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 295, y: 145, loneE: 0, charge: '' },
        { id: 'cl1', el: 'Cl', x: 465, y: 215, loneE: 8, charge: '-1' },
      ],
      edges: [
        { id: 'ec1', from: 'n1', to: 'h1', type: 'single' },
        { id: 'ec2', from: 'n1', to: 'h2', type: 'single' },
        { id: 'ec3', from: 'n1', to: 'h3', type: 'single' },
        { id: 'ed1', from: 'n1', to: 'h4', type: 'dative' },
        { id: 'ei1', from: 'n1', to: 'cl1', type: 'ionic' },
      ],
    }),
    validate: (nodes, edges, viewMode = 'lewis') => {
      const N = nodes.find((n) => n.el === 'N');
      const Hs = nodes.filter((n) => n.el === 'H');
      const Cl = nodes.find((n) => n.el === 'Cl');
      if (!N || Hs.length !== 4 || !Cl || nodes.length !== 6 || edges.length !== 5) return null;
      const cov = nonIonicEdgesOf(edges);
      const ionE = ionicEdgesOf(edges);
      if (cov.length !== 4 || ionE.length !== 1) return null;
      if (N.charge !== '+1' || Cl.charge !== '-1' || Hs.some((h) => Boolean(h.charge))) return null;
      if (viewMode !== 'ctct' && (N.loneE !== 0 || Cl.loneE !== 8 || Hs.some((h) => h.loneE !== 0))) return null;
      const singleCount = Hs.filter((h) => hasEdgeBetween(cov, N.id, h.id, 'single')).length;
      const dativeCount = Hs.filter((h) => hasDirectedEdge(cov, N.id, h.id, 'dative')).length;
      if (singleCount !== 3 || dativeCount !== 1) return null;
      const sparkOk =
        hasEdgeBetween(ionE, N.id, Cl.id, 'ionic') ||
        Hs.some((h) => hasEdgeBetween(ionE, h.id, Cl.id, 'ionic'));
      return sparkOk
        ? 'Chính xác NH₄Cl chuẩn [NH₄]⁺ [:Cl:]⁻ (3 N–H + 1 N→H + 1 tia ion ⚡ tới Cl⁻)'
        : null;
    },
  },
].map((it) => ({ ...it, difficulty: inferLewisDifficulty(it) }));
