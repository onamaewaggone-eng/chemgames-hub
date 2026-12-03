import { getBondOrder } from '../../utils/helpers';

export const ORGANIC_ATOM_META = {
  H: { valence: 1, hex: '#475569', fill: '#F8FAFC', bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-700' },
  C: { valence: 4, hex: '#1E293B', fill: '#E2E8F0', bg: 'bg-slate-100', border: 'border-slate-500', text: 'text-slate-900' },
  N: { valence: 3, hex: '#2563EB', fill: '#DBEAFE', bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-800' },
  O: { valence: 2, hex: '#DC2626', fill: '#FEE2E2', bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700' },
  Cl: { valence: 1, hex: '#16A34A', fill: '#DCFCE7', bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700' },
  Br: { valence: 1, hex: '#9A3412', fill: '#FFEDD5', bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-800' },
};

export const BOND_TOOLS = [
  { id: 'single', label: 'Đơn (—)', sym: '—' },
  { id: 'double', label: 'Đôi (=)', sym: '=' },
  { id: 'triple', label: 'Ba (≡)', sym: '≡' },
];

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

export function toSubscriptNumber(num) {
  if (num === null || num === undefined || num <= 1) return '';
  return String(num)
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getOrganicValence(el) {
  return ORGANIC_ATOM_META[el]?.valence ?? 1;
}

export function getBondSum(nodeId, edges) {
  return edges.reduce(
    (sum, edge) => (edge.from === nodeId || edge.to === nodeId ? sum + getBondOrder(edge.type) : sum),
    0,
  );
}

export function validateOrganicBondQuota(fromNode, toNode, bondType, otherEdges) {
  if (!fromNode || !toNode) return { ok: false, reason: 'Thiếu nguyên tử đầu hoặc cuối!' };
  if (fromNode.id === toNode.id) return { ok: false, reason: 'Không thể tự nối nguyên tử với chính nó!' };
  const addOrder = getBondOrder(bondType);
  for (const node of [fromNode, toNode]) {
    const maxV = getOrganicValence(node.el);
    const used = getBondSum(node.id, otherEdges);
    if (used + addOrder > maxV) {
      const roman = maxV === 4 ? 'IV' : maxV === 3 ? 'III' : maxV === 2 ? 'II' : 'I';
      return {
        ok: false,
        reason: `Nguyên tử ${node.el} chỉ có hóa trị ${roman} (tối đa ${maxV} gạch liên kết, hiện đã dùng ${used})!`,
      };
    }
  }
  return { ok: true };
}

export function stripHydrogens(nodes, edges) {
  const hIds = new Set(nodes.filter((n) => n.el === 'H').map((n) => n.id));
  return {
    nodes: nodes.filter((n) => !hIds.has(n.id)),
    edges: edges.filter((e) => !hIds.has(e.from) && !hIds.has(e.to)),
  };
}

export function findBenzeneRingInfo(nodes, edges) {
  const cNodes = nodes.filter((n) => n.el === 'C');
  const adj = {};
  cNodes.forEach((c) => {
    adj[c.id] = [];
  });
  edges.forEach((e) => {
    if (adj[e.from] && adj[e.to]) {
      adj[e.from].push({ to: e.to, edge: e });
      adj[e.to].push({ to: e.from, edge: e });
    }
  });

  const seenCycleKeys = new Set();
  const rings = [];
  const aromaticEdgeIds = new Set();
  const aromaticNodeIds = new Set();

  for (const start of cNodes) {
    const dfs = (curId, pathIds, pathEdges, lastType) => {
      if (pathIds.length === 6) {
        const back = adj[curId].find((x) => x.to === start.id);
        if (
          back &&
          ((lastType === 'single' && back.edge.type === 'double') ||
            (lastType === 'double' && back.edge.type === 'single'))
        ) {
          const cycleKey = [...pathIds].sort().join('|');
          if (!seenCycleKeys.has(cycleKey)) {
            seenCycleKeys.add(cycleKey);
            const allRingEdges = [...pathEdges, back.edge];
            rings.push({ nodeIds: [...pathIds], edgeIds: allRingEdges.map((e) => e.id) });
            pathIds.forEach((id) => aromaticNodeIds.add(id));
            allRingEdges.forEach((e) => aromaticEdgeIds.add(e.id));
          }
        }
        return;
      }
      for (const nb of adj[curId]) {
        if (pathIds.includes(nb.to)) continue;
        if (nb.edge.type !== 'single' && nb.edge.type !== 'double') continue;
        if (lastType && nb.edge.type === lastType) continue;
        dfs(nb.to, [...pathIds, nb.to], [...pathEdges, nb.edge], nb.edge.type);
      }
    };
    dfs(start.id, [start.id], [], null);
  }

  return { rings, aromaticEdgeIds, aromaticNodeIds };
}

function wlSignatureFromGraph(nodes, edges, aromaticEdgeIds) {
  if (!nodes.length) return 'empty';
  let labels = {};
  nodes.forEach((n) => {
    const deg = edges.filter((e) => e.from === n.id || e.to === n.id).length;
    labels[n.id] = `${n.el}#${deg}`;
  });
  const iters = Math.max(8, Math.min(14, nodes.length + 2));
  for (let it = 0; it < iters; it++) {
    const next = {};
    nodes.forEach((n) => {
      const neigh = edges
        .filter((e) => e.from === n.id || e.to === n.id)
        .map((e) => {
          const kind = aromaticEdgeIds?.has(e.id) ? 'aromatic' : e.type;
          const otherId = e.from === n.id ? e.to : e.from;
          return `${kind}:${labels[otherId]}`;
        })
        .sort()
        .join(',');
      next[n.id] = `${labels[n.id]}(${neigh})`;
    });
    labels = next;
  }
  return Object.values(labels).sort().join('|');
}

export function computeCanonicalSignature(nodes, edges) {
  const { nodes: heavyNodes, edges: heavyEdges } = stripHydrogens(nodes, edges);
  const { aromaticEdgeIds } = findBenzeneRingInfo(heavyNodes, heavyEdges);
  return wlSignatureFromGraph(heavyNodes, heavyEdges, aromaticEdgeIds);
}

export function hasRequiredFunctionalGroup(kind, nodes, edges) {
  const neighborsOf = (id) =>
    edges
      .filter((e) => e.from === id || e.to === id)
      .map((e) => ({ edge: e, node: nodes.find((n) => n.id === (e.from === id ? e.to : e.from)) }))
      .filter((x) => x.node);

  const heavyNeighborsOf = (id) => neighborsOf(id).filter((x) => x.node.el !== 'H');
  const { rings } = findBenzeneRingInfo(nodes, edges);
  const aromaticNodeSet = new Set(rings.flatMap((r) => r.nodeIds));

  if (kind === 'alcohol') {
    return nodes.some((o) => {
      if (o.el !== 'O') return false;
      const nb = heavyNeighborsOf(o.id);
      if (nb.length !== 1 || nb[0].node.el !== 'C' || nb[0].edge.type !== 'single') return false;
      const carbonNeighbors = heavyNeighborsOf(nb[0].node.id);
      const isAcidCarbonyl = carbonNeighbors.some((y) => y.node.el === 'O' && y.edge.type === 'double');
      const attachedToBenzene = aromaticNodeSet.has(nb[0].node.id);
      return !isAcidCarbonyl && !attachedToBenzene;
    });
  }
  if (kind === 'ether') {
    return nodes.some((o) => {
      if (o.el !== 'O') return false;
      const nb = heavyNeighborsOf(o.id);
      return (
        nb.length === 2 &&
        nb.every(
          (x) =>
            x.node.el === 'C' &&
            x.edge.type === 'single' &&
            !heavyNeighborsOf(x.node.id).some((y) => y.node.el === 'O' && y.edge.type === 'double'),
        )
      );
    });
  }
  if (kind === 'alkyne') {
    return edges.some((e) => {
      if (e.type !== 'triple') return false;
      const n1 = nodes.find((n) => n.id === e.from);
      const n2 = nodes.find((n) => n.id === e.to);
      return n1?.el === 'C' && n2?.el === 'C';
    });
  }
  if (kind === 'cis-trans-but2ene') {
    return edges.some((e) => {
      if (e.type !== 'double') return false;
      const n1 = nodes.find((n) => n.id === e.from);
      const n2 = nodes.find((n) => n.id === e.to);
      if (n1?.el !== 'C' || n2?.el !== 'C') return false;
      const nb1 = heavyNeighborsOf(e.from).filter((x) => x.node.id !== e.to && x.node.el === 'C');
      const nb2 = heavyNeighborsOf(e.to).filter((x) => x.node.id !== e.from && x.node.el === 'C');
      return nb1.length === 1 && nb2.length === 1;
    });
  }
  if (kind === 'arene') {
    return rings.length > 0;
  }
  if (kind === 'phenol') {
    if (rings.length === 0) return false;
    return nodes.some(
      (o) =>
        o.el === 'O' &&
        heavyNeighborsOf(o.id).length === 1 &&
        aromaticNodeSet.has(heavyNeighborsOf(o.id)[0].node.id) &&
        heavyNeighborsOf(o.id)[0].edge.type === 'single',
    );
  }
  if (kind === 'carbonyl') {
    return edges.some((e) => {
      if (e.type !== 'double') return false;
      const n1 = nodes.find((n) => n.id === e.from);
      const n2 = nodes.find((n) => n.id === e.to);
      return (n1?.el === 'C' && n2?.el === 'O') || (n1?.el === 'O' && n2?.el === 'C');
    });
  }
  if (kind === 'carboxylic-acid') {
    return nodes.some((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const hasOH = nb.some((x) => x.node.el === 'O' && x.edge.type === 'single' && heavyNeighborsOf(x.node.id).length === 1);
      return hasDoubleO && hasOH;
    });
  }
  if (kind === 'ester') {
    return nodes.some((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const hasBridgeO = nb.some(
        (x) =>
          x.node.el === 'O' &&
          x.edge.type === 'single' &&
          heavyNeighborsOf(x.node.id).some((y) => y.node.id !== c.id && y.node.el === 'C'),
      );
      return hasDoubleO && hasBridgeO;
    });
  }
  if (kind === 'methyl-acetate') {
    return nodes.some((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const methylC = nb.find((x) => x.node.el === 'C' && x.edge.type === 'single');
      const bridgeO = nb.find((x) => x.node.el === 'O' && x.edge.type === 'single');
      if (!hasDoubleO || !methylC || !bridgeO) return false;
      if (heavyNeighborsOf(methylC.node.id).length !== 1) return false;
      const alkoxyC = heavyNeighborsOf(bridgeO.node.id).find((y) => y.node.id !== c.id && y.node.el === 'C');
      if (!alkoxyC) return false;
      return heavyNeighborsOf(alkoxyC.node.id).length === 1;
    });
  }
  if (kind === 'ethyl-acetate') {
    return nodes.some((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const methylC = nb.find((x) => x.node.el === 'C' && x.edge.type === 'single');
      const bridgeO = nb.find((x) => x.node.el === 'O' && x.edge.type === 'single');
      if (!hasDoubleO || !methylC || !bridgeO) return false;
      if (heavyNeighborsOf(methylC.node.id).length !== 1) return false;
      const alkoxyC = heavyNeighborsOf(bridgeO.node.id).find((y) => y.node.id !== c.id && y.node.el === 'C');
      if (!alkoxyC) return false;
      const alkoxyNeighbors = heavyNeighborsOf(alkoxyC.node.id).filter((z) => z.node.id !== bridgeO.node.id && z.node.el === 'C');
      return alkoxyNeighbors.length === 1 && heavyNeighborsOf(alkoxyNeighbors[0].node.id).length === 1;
    });
  }
  if (kind === 'triester') {
    const esterCs = nodes.filter((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const hasBridgeO = nb.some(
        (x) =>
          x.node.el === 'O' &&
          x.edge.type === 'single' &&
          heavyNeighborsOf(x.node.id).some((y) => y.node.id !== c.id && y.node.el === 'C'),
      );
      return hasDoubleO && hasBridgeO;
    });
    return esterCs.length === 3;
  }
  if (kind === 'dipeptide' || kind === 'tripeptide') {
    const peptideBonds = nodes.filter((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      const hasDoubleO = nb.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const hasAmideN = nb.some((x) => x.node.el === 'N' && x.edge.type === 'single' && heavyNeighborsOf(x.node.id).length >= 2);
      return hasDoubleO && hasAmideN;
    }).length;
    const hasCOOH = nodes.some((c) => {
      if (c.el !== 'C') return false;
      const nb = heavyNeighborsOf(c.id);
      return (
        nb.some((x) => x.node.el === 'O' && x.edge.type === 'double') &&
        nb.some((x) => x.node.el === 'O' && x.edge.type === 'single' && heavyNeighborsOf(x.node.id).length === 1)
      );
    });
    const hasFreeNH2 = nodes.some((n) => n.el === 'N' && heavyNeighborsOf(n.id).length === 1);
    const reqBonds = kind === 'dipeptide' ? 1 : 2;
    return peptideBonds === reqBonds && hasCOOH && hasFreeNH2;
  }
  if (kind === 'alpha-amino-acid') {
    return nodes.some((c1) => {
      if (c1.el !== 'C') return false;
      const nb1 = heavyNeighborsOf(c1.id);
      const hasDoubleO = nb1.some((x) => x.node.el === 'O' && x.edge.type === 'double');
      const hasOH = nb1.some((x) => x.node.el === 'O' && x.edge.type === 'single' && heavyNeighborsOf(x.node.id).length === 1);
      if (!hasDoubleO || !hasOH) return false;
      const alphaC = nb1.find((x) => x.node.el === 'C' && x.edge.type === 'single');
      if (!alphaC) return false;
      return heavyNeighborsOf(alphaC.node.id).some(
        (y) => y.node.el === 'N' && y.edge.type === 'single' && heavyNeighborsOf(y.node.id).length === 1,
      );
    });
  }
  return true;
}

export function getFunctionalGroupErrorMessage(kind) {
  const messages = {
    alcohol: 'Chưa đúng nhóm chức ALCOHOL (–OH gắn vào C no)! Tránh chèn O vào giữa 2 C (ether).',
    ether: 'Chưa đúng cấu tạo ETHER (R–O–R′, O nằm giữa 2 nguyên tử C)!',
    alkyne: 'Chưa đúng ALKYNE — phân tử phải chứa 1 liên kết ba C≡C!',
    'cis-trans-but2ene': 'Chưa đúng but-2-ene! Liên kết đôi C=C phải nằm giữa mạch (CH₃–CH=CH–CH₃) mới có đồng phân cis–trans.',
    arene: 'Chưa có vòng benzene 6 cạnh (3 liên kết đôi xen kẽ 3 liên kết đơn)!',
    phenol: 'Chưa đúng cấu tạo Phenol — nhóm –OH phải gắn trực tiếp vào vòng benzene 6 cạnh!',
    carbonyl: 'Chưa đúng hợp chất CARBONYL — phân tử phải chứa liên kết đôi C=O (aldehyde hoặc ketone)!',
    'carboxylic-acid': 'Chưa đúng nhóm chức CARBOXYLIC ACID (–COOH gồm 1 nối đôi C=O và 1 nhóm –OH)!',
    'methyl-acetate': 'Chưa đúng cấu tạo Methyl acetate CH₃–C(=O)–O–CH₃ (gốc CH₃–COO– nối với gốc –CH₃)!',
    'ethyl-acetate': 'Chưa đúng cấu tạo Ethyl acetate CH₃–C(=O)–O–CH₂–CH₃ (gốc CH₃–COO– nối với gốc –CH₂–CH₃)!',
    ester: 'Chưa đúng nhóm chức ESTER (–COO– gắn 2 gốc C)! Kiểm tra lại để tránh vẽ nhầm carboxylic acid.',
    triester: 'Chưa đủ 3 nhóm chức ESTER gắn trên khung 3C của glycerol (–O–CH=O)!',
    dipeptide: 'Chưa đúng DIPEPTIDE — cần 1 liên kết peptide (–CO–NH–), 1 đầu –NH₂ và 1 đầu –COOH!',
    tripeptide: 'Chưa đúng TRIPEPTIDE — cần đủ 2 liên kết peptide (–CO–NH–), 1 đầu –NH₂ và 1 đầu –COOH!',
    'alpha-amino-acid': 'Chưa đúng cấu tạo α-amino acid (nhóm –NH₂ phải gắn vào Cα ngay cạnh nhóm –COOH)!',
  };
  return messages[kind] || 'Chưa đúng nhóm chức hoặc cấu tạo đặc trưng của chất!';
}

function longestCarbonChainLength(nodes, edges) {
  const cNodes = nodes.filter((n) => n.el === 'C');
  if (cNodes.length === 0) return 0;
  const cIds = new Set(cNodes.map((n) => n.id));
  const adj = {};
  cNodes.forEach((n) => {
    adj[n.id] = [];
  });
  edges.forEach((e) => {
    if (cIds.has(e.from) && cIds.has(e.to)) {
      adj[e.from].push(e.to);
      adj[e.to].push(e.from);
    }
  });

  let best = 1;
  const dfs = (cur, visited) => {
    if (visited.size > best) best = visited.size;
    for (const nxt of adj[cur]) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        dfs(nxt, visited);
        visited.delete(nxt);
      }
    }
  };
  cNodes.forEach((c) => dfs(c.id, new Set([c.id])));
  return best;
}

function summarizeHeavyTopology(nodes, edges) {
  const { nodes: hNodes, edges: hEdges } = stripHydrogens(nodes, edges);
  const { rings, aromaticEdgeIds } = findBenzeneRingInfo(hNodes, hEdges);
  let single = 0;
  let dbl = 0;
  let triple = 0;
  hEdges.forEach((e) => {
    if (aromaticEdgeIds.has(e.id)) return;
    if (e.type === 'double') dbl++;
    else if (e.type === 'triple') triple++;
    else single++;
  });

  const cNodes = hNodes.filter((n) => n.el === 'C');
  const cIds = new Set(cNodes.map((n) => n.id));
  const cEdges = hEdges.filter((e) => cIds.has(e.from) && cIds.has(e.to));
  const cDegrees = cNodes
    .map((c) => cEdges.filter((e) => e.from === c.id || e.to === c.id).length)
    .sort((a, b) => a - b)
    .join(',');

  const pureCarbonSig = wlSignatureFromGraph(
    cNodes,
    cEdges.map((e) => ({ ...e, type: aromaticEdgeIds.has(e.id) ? 'aromatic' : 'single' })),
    new Set(),
  );

  return {
    rings: rings.length,
    cycleCount: hEdges.length - hNodes.length + 1,
    doubleBonds: dbl,
    tripleBonds: triple,
    singleBonds: single,
    longestChain: longestCarbonChainLength(hNodes, hEdges),
    cDegrees,
    pureCarbonSig,
  };
}

export function diagnoseStructureMismatch(userNodes, userEdges, targetNodes, targetEdges) {
  if (!targetNodes?.length) {
    return 'Cấu tạo bạn vẽ chưa khớp với chất được yêu cầu. Hãy kiểm tra lại mạch carbon, nhánh và vị trí nhóm chức!';
  }
  const u = summarizeHeavyTopology(userNodes, userEdges);
  const t = summarizeHeavyTopology(targetNodes, targetEdges);

  if (u.rings !== t.rings || u.doubleBonds !== t.doubleBonds || u.tripleBonds !== t.tripleBonds || u.cycleCount !== t.cycleCount) {
    return 'Sai loại liên kết hoặc nhóm chức / số vòng! Hãy kiểm tra lại liên kết đôi, liên kết ba, vòng benzene hoặc nhóm chức của chất cần vẽ.';
  }

  const hasRings = u.cycleCount > 0 || t.cycleCount > 0;
  if (!hasRings && u.longestChain !== t.longestChain) {
    return `Sai mạch chính! Mạch carbon dài nhất bạn đang vẽ gồm ${u.longestChain} C, trong khi chất cần vẽ có mạch chính ${t.longestChain} C.`;
  }

  if (u.pureCarbonSig === t.pureCarbonSig) {
    return hasRings
      ? 'Đúng khung vòng & nhánh chính, nhưng sai vị trí nhóm chức hoặc nguyên tử thế!'
      : `Đúng khung mạch carbon (${u.longestChain} C), nhưng sai vị trí liên kết bội hoặc vị trí nhóm chức / nguyên tử thế!`;
  }

  if (u.cDegrees !== t.cDegrees) {
    return hasRings
      ? 'Đúng khung vòng nhưng sai cách phân nhánh (số nhánh hoặc bậc carbon của nhánh chưa khớp)!'
      : `Đúng độ dài mạch chính (${u.longestChain} C) nhưng sai cách phân nhánh (số nhánh hoặc bậc carbon của nhánh chưa khớp)!`;
  }

  return hasRings
    ? 'Đúng khung vòng nhưng sai vị trí nhánh hoặc vị trí gắn nhóm thế trên vòng!'
    : `Đúng độ dài mạch chính (${u.longestChain} C) nhưng sai vị trí nhánh hoặc vị trí gắn nhóm thế trên mạch!`;
}

export function formatFormulaFromCounts(counts) {
  const C = counts.C || 0;
  const H = counts.H || 0;
  const N = counts.N || 0;
  const O = counts.O || 0;
  const Cl = counts.Cl || 0;
  const Br = counts.Br || 0;
  if (C + H + N + O + Cl + Br === 0) return 'Chưa có nguyên tử';

  // Các phân tử vô cơ quen thuộc trong Sandbox khi chưa có C
  if (C === 0) {
    const parts = [];
    if (N > 0 && H > 0 && O === 0 && Cl === 0 && Br === 0) {
      parts.push(`N${toSubscriptNumber(N)}`, `H${toSubscriptNumber(H)}`);
      return parts.join('');
    }
    if (H > 0) parts.push(`H${toSubscriptNumber(H)}`);
    if (Cl > 0) parts.push(`Cl${toSubscriptNumber(Cl)}`);
    if (Br > 0) parts.push(`Br${toSubscriptNumber(Br)}`);
    if (N > 0) parts.push(`N${toSubscriptNumber(N)}`);
    if (O > 0) parts.push(`O${toSubscriptNumber(O)}`);
    return parts.join('');
  }

  // Hill system cho hợp chất hữu cơ: C, H, rồi theo thứ tự chữ cái (Br, Cl, N, O)
  const parts = [];
  parts.push(`C${toSubscriptNumber(C)}`);
  if (H > 0) parts.push(`H${toSubscriptNumber(H)}`);
  if (Br > 0) parts.push(`Br${toSubscriptNumber(Br)}`);
  if (Cl > 0) parts.push(`Cl${toSubscriptNumber(Cl)}`);
  if (N > 0) parts.push(`N${toSubscriptNumber(N)}`);
  if (O > 0) parts.push(`O${toSubscriptNumber(O)}`);
  return parts.join('');
}

export function summarizeMoleculeStats(nodes, edges, isExpandedMode) {
  const counts = { C: 0, H: 0, O: 0, N: 0, Cl: 0, Br: 0 };
  const overValenceNodes = [];
  const underValenceNodes = [];

  nodes.forEach((n) => {
    if (counts[n.el] !== undefined) counts[n.el] += 1;
    const used = getBondSum(n.id, edges);
    const maxV = getOrganicValence(n.el);
    if (used > maxV) overValenceNodes.push(n);
    else if (isExpandedMode && used < maxV) underValenceNodes.push(n);
  });

  if (!isExpandedMode) {
    counts.H = nodes.reduce((sum, n) => sum + Math.max(0, getOrganicValence(n.el) - getBondSum(n.id, edges)), 0);
  }

  let components = 0;
  if (nodes.length > 0) {
    const visited = new Set();
    nodes.forEach((start) => {
      if (visited.has(start.id)) return;
      components += 1;
      const q = [start.id];
      visited.add(start.id);
      while (q.length) {
        const cur = q.shift();
        edges.forEach((e) => {
          const nxt = e.from === cur ? e.to : e.to === cur ? e.from : null;
          if (nxt && !visited.has(nxt)) {
            visited.add(nxt);
            q.push(nxt);
          }
        });
      }
    });
  }

  const rawK = (2 * counts.C + 2 + counts.N - counts.H - counts.Cl - counts.Br) / 2;
  const k = nodes.length === 0 ? 0 : rawK;

  return {
    counts,
    formula: formatFormulaFromCounts(counts),
    k,
    overValenceNodes,
    underValenceNodes,
    hasOverValence: overValenceNodes.length > 0,
    components,
  };
}

export function getCondensedAtomLabel(node, edges, { isExpanded = false, isSkeletal = false } = {}) {
  if (isExpanded) return node.el;
  const remH = getOrganicValence(node.el) - getBondSum(node.id, edges);
  if (remH < 0) return `${node.el}!`;
  const degree = edges.filter((e) => e.from === node.id || e.to === node.id).length;

  if (isSkeletal && node.el === 'C') {
    return degree === 0 ? 'C' : '';
  }

  if (remH === 0) return node.el;
  if (node.el === 'O') return remH === 1 ? 'OH' : 'H₂O';
  if (node.el === 'Cl' || node.el === 'Br') return `H${node.el}`;
  return `${node.el}H${toSubscriptNumber(remH)}`;
}

function pointSegmentDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function scoreCandidatePosition(x, y, nodes, edges, ignoreNodeId, bounds) {
  const padX = 34;
  const padY = 44;
  const inBounds = x >= padX && x <= bounds.w - padX && y >= padY && y <= bounds.h - 34;
  let minDist = Infinity;
  nodes.forEach((n) => {
    if (n.id === ignoreNodeId) return;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < minDist) minDist = d;
  });
  edges.forEach((e) => {
    if (e.from === ignoreNodeId || e.to === ignoreNodeId) return;
    const a = nodes.find((n) => n.id === e.from);
    const b = nodes.find((n) => n.id === e.to);
    if (a && b) {
      const d = pointSegmentDist(x, y, a.x, a.y, b.x, b.y);
      if (d < minDist) minDist = d;
    }
  });
  const penalty = inBounds ? 0 : -1000;
  return penalty + Math.min(minDist, 140);
}

export function findNextZigZagPosition(originNode, nodes, edges, bounds = { w: 580, h: 410 }, bondLength = 68) {
  const incidentEdges = edges.filter((e) => e.from === originNode.id || e.to === originNode.id);
  const neighbors = incidentEdges
    .map((e) => ({
      edge: e,
      node: nodes.find((n) => n.id === (e.from === originNode.id ? e.to : e.from)),
    }))
    .filter((x) => x.node);

  const clampPt = (px, py) => ({
    x: Math.round(Math.max(32, Math.min(bounds.w - 32, px))),
    y: Math.round(Math.max(44, Math.min(bounds.h - 32, py))),
  });

  if (neighbors.length === 0) {
    const candidates = [-Math.PI / 6, Math.PI / 6, -5 * Math.PI / 6, 5 * Math.PI / 6, -Math.PI / 2, Math.PI / 2];
    let best = null;
    let bestScore = -Infinity;
    candidates.forEach((ang, idx) => {
      const cx = originNode.x + Math.cos(ang) * bondLength;
      const cy = originNode.y + Math.sin(ang) * bondLength;
      const sc = scoreCandidatePosition(cx, cy, nodes, edges, originNode.id, bounds) - idx * 0.5;
      if (sc > bestScore) {
        bestScore = sc;
        best = clampPt(cx, cy);
      }
    });
    return best;
  }

  if (neighbors.length === 1) {
    const prev = neighbors[0].node;
    const incEdge = neighbors[0].edge;
    const forwardAngle = Math.atan2(originNode.y - prev.y, originNode.x - prev.x);

    // Liên kết ba C≡C luôn ưu tiên thẳng hàng 180°
    if (incEdge.type === 'triple') {
      const linearPt = clampPt(
        originNode.x + Math.cos(forwardAngle) * bondLength,
        originNode.y + Math.sin(forwardAngle) * bondLength,
      );
      return linearPt;
    }

    // Tìm bước rẽ trước đó để giữ mạch zig-zag lên-xuống tự nhiên
    const prevNeighbors = edges
      .filter((e) => (e.from === prev.id || e.to === prev.id) && e.id !== incEdge.id)
      .map((e) => nodes.find((n) => n.id === (e.from === prev.id ? e.to : e.from)))
      .filter(Boolean);

    let preferredSign = -1;
    if (prevNeighbors.length > 0) {
      const gp = prevNeighbors[0];
      const v1x = prev.x - gp.x;
      const v1y = prev.y - gp.y;
      const v2x = originNode.x - prev.x;
      const v2y = originNode.y - prev.y;
      const cross = v1x * v2y - v1y * v2x;
      preferredSign = cross >= 0 ? -1 : 1;
    } else if (originNode.y < bounds.h * 0.45) {
      preferredSign = 1;
    }

    const candidates = [
      forwardAngle + preferredSign * (Math.PI / 3),
      forwardAngle - preferredSign * (Math.PI / 3),
      forwardAngle + preferredSign * (2 * Math.PI / 3),
      forwardAngle - preferredSign * (2 * Math.PI / 3),
      forwardAngle,
    ];

    let best = null;
    let bestScore = -Infinity;
    candidates.forEach((ang, idx) => {
      const cx = originNode.x + Math.cos(ang) * bondLength;
      const cy = originNode.y + Math.sin(ang) * bondLength;
      const sc = scoreCandidatePosition(cx, cy, nodes, edges, originNode.id, bounds) - idx * 3;
      if (sc > bestScore) {
        bestScore = sc;
        best = clampPt(cx, cy);
      }
    });
    return best;
  }

  // Nguyên tử đã có >= 2 láng giềng -> ưu tiên góc thoáng nhất (xa các láng giềng nhất)
  const nbAngles = neighbors.map((nb) => Math.atan2(nb.node.y - originNode.y, nb.node.x - originNode.x));
  let best = null;
  let bestScore = -Infinity;
  for (let step = 0; step < 12; step++) {
    const ang = (step * Math.PI) / 6;
    const cx = originNode.x + Math.cos(ang) * bondLength;
    const cy = originNode.y + Math.sin(ang) * bondLength;
    let minAngDiff = Math.PI;
    nbAngles.forEach((na) => {
      const d = Math.abs(Math.atan2(Math.sin(ang - na), Math.cos(ang - na)));
      if (d < minAngDiff) minAngDiff = d;
    });
    const geomScore = scoreCandidatePosition(cx, cy, nodes, edges, originNode.id, bounds);
    const sc = geomScore + minAngDiff * 55;
    if (sc > bestScore) {
      bestScore = sc;
      best = clampPt(cx, cy);
    }
  }
  return best;
}

export function createBenzeneRingTemplate(anchorX, anchorY, anchorNode = null, existingNodes = [], existingEdges = [], bounds = { w: 580, h: 410 }) {
  const radius = 56;
  const uid = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  let centerX = anchorX;
  let centerY = anchorY;
  let attachAngle = -Math.PI / 2;

  if (anchorNode) {
    const pos = findNextZigZagPosition(anchorNode, existingNodes, existingEdges, bounds, 66);
    attachAngle = Math.atan2(pos.y - anchorNode.y, pos.x - anchorNode.x);
    centerX = anchorNode.x + Math.cos(attachAngle) * (66 + radius);
    centerY = anchorNode.y + Math.sin(attachAngle) * (66 + radius);
  }

  centerX = Math.max(radius + 32, Math.min(bounds.w - radius - 32, centerX));
  centerY = Math.max(radius + 44, Math.min(bounds.h - radius - 32, centerY));

  const startAngle = anchorNode ? attachAngle + Math.PI : -Math.PI / 2;
  const newNodes = Array.from({ length: 6 }).map((_, idx) => {
    const ang = startAngle + (idx * Math.PI) / 3;
    return {
      id: `ct_bz_${uid}_${idx}`,
      el: 'C',
      x: Math.round(centerX + Math.cos(ang) * radius),
      y: Math.round(centerY + Math.sin(ang) * radius),
    };
  });

  const newEdges = Array.from({ length: 6 }).map((_, idx) => ({
    id: `ce_bz_${uid}_${idx}`,
    from: newNodes[idx].id,
    to: newNodes[(idx + 1) % 6].id,
    type: idx % 2 === 0 ? 'double' : 'single',
  }));

  if (anchorNode) {
    newEdges.push({
      id: `ce_bz_${uid}_link`,
      from: anchorNode.id,
      to: newNodes[0].id,
      type: 'single',
    });
  }

  return { newNodes, newEdges, attachNodeId: newNodes[0].id };
}

/**
 * Kiểm tra đỉnh C (chế độ Khung phân tử Zig-zag) nối 2 liên kết đơn gần như thẳng hàng (góc > 160°).
 * Dùng để hiển thị chấm tròn nhỏ tại đỉnh C đó giúp học sinh không nhìn nhầm 3 C thành 2 C.
 */
export function isCollinearSingleCarbon(node, nodes, edges) {
  if (!node || node.el !== 'C') return false;
  const incident = edges.filter((e) => e.from === node.id || e.to === node.id);
  if (incident.length !== 2) return false;
  if (incident[0].type !== 'single' || incident[1].type !== 'single') return false;

  const n1 = nodes.find((n) => n.id === (incident[0].from === node.id ? incident[0].to : incident[0].from));
  const n2 = nodes.find((n) => n.id === (incident[1].from === node.id ? incident[1].to : incident[1].from));
  if (!n1 || !n2) return false;

  const dx1 = n1.x - node.x;
  const dy1 = n1.y - node.y;
  const dx2 = n2.x - node.x;
  const dy2 = n2.y - node.y;
  const len1 = Math.hypot(dx1, dy1);
  const len2 = Math.hypot(dx2, dy2);
  if (len1 < 1 || len2 < 1) return false;

  const cosTheta = Math.max(-1, Math.min(1, (dx1 * dx2 + dy1 * dy2) / (len1 * len2)));
  const angleDeg = Math.acos(cosTheta) * (180 / Math.PI);
  return angleDeg > 160;
}

function findPrimaryCycle(compNodes, adj) {
  if (compNodes.length < 3) return null;
  let bestCycle = null;

  for (const start of compNodes) {
    const parent = {};
    const dist = { [start.id]: 0 };
    const q = [start.id];

    while (q.length) {
      const u = q.shift();
      if (dist[u] >= 4) continue;
      for (const nb of adj[u] || []) {
        const v = nb.to;
        if (dist[v] === undefined) {
          dist[v] = dist[u] + 1;
          parent[v] = u;
          q.push(v);
        } else if (parent[u] !== v && v !== parent[v]) {
          // Dựng chu trình đi qua cạnh (u, v) về root start
          const pathU = [];
          let cur = u;
          while (cur !== undefined) {
            pathU.push(cur);
            cur = parent[cur];
          }
          const pathV = [];
          cur = v;
          while (cur !== undefined) {
            pathV.push(cur);
            cur = parent[cur];
          }
          const setU = new Set(pathU);
          const lca = pathV.find((x) => setU.has(x));
          if (lca) {
            const p1 = pathU.slice(0, pathU.indexOf(lca) + 1);
            const p2 = pathV.slice(0, pathV.indexOf(lca)).reverse();
            const cycle = [...p1, ...p2];
            if (cycle.length >= 3 && cycle.length <= 8) {
              // Ưu tiên vòng 6 cạnh > 5 cạnh > vòng khác
              const rank = (len) => (len === 6 ? 100 : len === 5 ? 80 : 50 - len);
              if (!bestCycle || rank(cycle.length) > rank(bestCycle.length)) {
                bestCycle = cycle;
              }
            }
          }
        }
      }
    }
  }
  return bestCycle;
}

function findLongestHeavyPath(compNodes, adj) {
  const nodeMap = new Map(compNodes.map((n) => [n.id, n]));
  const dfsFarthest = (startId) => {
    let bestPath = [startId];
    const visited = new Set([startId]);
    const walk = (u, path) => {
      if (path.length > bestPath.length) {
        bestPath = [...path];
      } else if (path.length === bestPath.length) {
        const cCount = (arr) => arr.filter((id) => nodeMap.get(id)?.el === 'C').length;
        if (cCount(path) > cCount(bestPath)) bestPath = [...path];
      }
      for (const nb of adj[u] || []) {
        if (!visited.has(nb.to)) {
          visited.add(nb.to);
          path.push(nb.to);
          walk(nb.to, path);
          path.pop();
          visited.delete(nb.to);
        }
      }
    };
    walk(startId, [startId]);
    return bestPath;
  };

  if (compNodes.length <= 16) {
    let globalBest = [compNodes[0].id];
    for (const start of compNodes) {
      if ((adj[start.id] || []).length <= 1 || compNodes.length <= 4) {
        const p = dfsFarthest(start.id);
        if (p.length > globalBest.length) globalBest = p;
      }
    }
    return globalBest;
  }
  const firstEnd = dfsFarthest(compNodes[0].id);
  return dfsFarthest(firstEnd[firstEnd.length - 1]);
}

function normalizeAngle(rad) {
  let a = rad;
  while (a <= -Math.PI) a += Math.PI * 2;
  while (a > Math.PI) a -= Math.PI * 2;
  return a;
}

function pickOpenAnglesForNode(placedAngles, count, preferredDir = null) {
  if (count <= 0) return [];
  if (placedAngles.length === 0) {
    if (count === 4) return [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    if (count === 3) return [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
    if (count === 2) return [-Math.PI / 6, Math.PI / 6];
    return [preferredDir ?? 0];
  }

  if (placedAngles.length === 1) {
    const out = normalizeAngle(placedAngles[0] + Math.PI);
    if (count === 1) return [preferredDir ?? out];
    if (count === 2) return [out - Math.PI / 3, out + Math.PI / 3];
    return [out - Math.PI / 2, out, out + Math.PI / 2];
  }

  const sorted = [...placedAngles].map(normalizeAngle).sort((a, b) => a - b);
  let bestIdx = 0;
  let maxGap = -1;
  for (let i = 0; i < sorted.length; i++) {
    const next = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + Math.PI * 2;
    const gap = next - sorted[i];
    if (gap > maxGap) {
      maxGap = gap;
      bestIdx = i;
    }
  }
  const gapStart = sorted[bestIdx];
  const res = [];
  for (let k = 1; k <= count; k++) {
    res.push(normalizeAngle(gapStart + (maxGap * k) / (count + 1)));
  }
  return res;
}

/**
 * Tự động sắp xếp lại tọa độ toàn phân tử theo góc chuẩn ChemDraw:
 * - Góc 120° zig-zag cho mạch sp³/sp², vòng đều 120° cho benzen.
 * - Góc thẳng 180° qua các nguyên tử có liên kết ba (C≡C) hoặc kiểu tuyến tính sp.
 * - Sắp gọn các nguyên tử H (nếu có trong chế độ Khai triển Lớp 9) vào khoảng trống quanh nguyên tử nặng.
 */
export function autoLayoutMolecule(nodes, edges, bounds = { w: 600, h: 420 }) {
  if (!nodes || nodes.length === 0) return nodes || [];

  const heavyNodes = nodes.filter((n) => n.el !== 'H');
  const workingHeavy = heavyNodes.length > 0 ? heavyNodes : nodes;
  const workingSet = new Set(workingHeavy.map((n) => n.id));
  const bondLen = 68;
  const hBondLen = 46;

  // Dựng đồ thị nguyên tử nặng
  const adj = {};
  workingHeavy.forEach((n) => {
    adj[n.id] = [];
  });
  edges.forEach((e) => {
    if (workingSet.has(e.from) && workingSet.has(e.to)) {
      if (!adj[e.from].some((x) => x.to === e.to)) {
        adj[e.from].push({ to: e.to, type: e.type, id: e.id });
      }
      if (!adj[e.to].some((x) => x.to === e.from)) {
        adj[e.to].push({ to: e.from, type: e.type, id: e.id });
      }
    }
  });

  // Tách thành phần liên thông
  const visitedComp = new Set();
  const components = [];
  for (const n of workingHeavy) {
    if (visitedComp.has(n.id)) continue;
    const comp = [];
    const q = [n.id];
    visitedComp.add(n.id);
    while (q.length) {
      const cur = q.shift();
      comp.push(workingHeavy.find((x) => x.id === cur));
      for (const nb of adj[cur] || []) {
        if (!visitedComp.has(nb.to)) {
          visitedComp.add(nb.to);
          q.push(nb.to);
        }
      }
    }
    components.push(comp);
  }

  const allLocalPos = {};
  let cursorX = 0;

  for (const compNodes of components) {
    const compPos = {};
    const compSet = new Set(compNodes.map((n) => n.id));
    const compEdges = edges.filter((e) => compSet.has(e.from) && compSet.has(e.to));
    const benzene = findBenzeneRingInfo(compNodes, compEdges);
    const ringIds = benzene.rings[0]?.nodeIds || findPrimaryCycle(compNodes, adj);

    const hasTripleEdge = (id) => (adj[id] || []).some((x) => x.type === 'triple');
    const getEdgeType = (a, b) => (adj[a] || []).find((x) => x.to === b)?.type || 'single';

    const placedQueue = [];
    if (ringIds && ringIds.length >= 3) {
      const k = ringIds.length;
      const radius = bondLen / (2 * Math.sin(Math.PI / k));
      const startAngle = k === 4 ? -Math.PI / 4 : -Math.PI / 2;
      ringIds.forEach((id, idx) => {
        const ang = startAngle + (idx * 2 * Math.PI) / k;
        compPos[id] = { x: Math.cos(ang) * radius, y: Math.sin(ang) * radius };
        placedQueue.push(id);
      });
    } else if (compNodes.length === 1) {
      compPos[compNodes[0].id] = { x: 0, y: 0 };
      placedQueue.push(compNodes[0].id);
    } else {
      const backbone = findLongestHeavyPath(compNodes, adj);
      compPos[backbone[0]] = { x: 0, y: 0 };
      placedQueue.push(backbone[0]);

      let prevDir = -Math.PI / 6;
      let zigSign = 1;
      for (let i = 0; i < backbone.length - 1; i++) {
        const u = backbone[i];
        const v = backbone[i + 1];
        const eType = getEdgeType(u, v);
        let dir;
        if (i === 0) {
          dir = eType === 'triple' || hasTripleEdge(v) ? 0 : -Math.PI / 6;
        } else {
          const prevType = getEdgeType(backbone[i - 1], u);
          if (eType === 'triple' || prevType === 'triple') {
            dir = prevDir;
          } else {
            dir = prevDir + zigSign * (Math.PI / 3);
            zigSign *= -1;
          }
        }
        compPos[v] = {
          x: compPos[u].x + Math.cos(dir) * bondLen,
          y: compPos[u].y + Math.sin(dir) * bondLen,
        };
        placedQueue.push(v);
        prevDir = dir;
      }
    }

    // BFS đặt các nhánh phụ chưa nằm trên vòng / mạch chính
    let head = 0;
    while (head < placedQueue.length) {
      const u = placedQueue[head++];
      const unplaced = (adj[u] || []).filter((nb) => !compPos[nb.to]);
      if (unplaced.length === 0) continue;

      const placedNeighbors = (adj[u] || []).filter((nb) => compPos[nb.to]);
      const placedAngles = placedNeighbors.map((nb) =>
        Math.atan2(compPos[nb.to].y - compPos[u].y, compPos[nb.to].x - compPos[u].x),
      );

      // Ưu tiên thẳng hàng 180° nếu đỉnh u đang tham gia nối ba
      let assignedAngles;
      if (placedAngles.length === 1 && (hasTripleEdge(u) || unplaced[0].type === 'triple') && unplaced.length === 1) {
        assignedAngles = [normalizeAngle(placedAngles[0] + Math.PI)];
      } else if (placedAngles.length === 1 && unplaced.length === 1) {
        const forward = normalizeAngle(placedAngles[0] + Math.PI);
        const c1 = normalizeAngle(forward - Math.PI / 3);
        const c2 = normalizeAngle(forward + Math.PI / 3);
        const p1 = { x: compPos[u].x + Math.cos(c1) * bondLen, y: compPos[u].y + Math.sin(c1) * bondLen };
        const p2 = { x: compPos[u].x + Math.cos(c2) * bondLen, y: compPos[u].y + Math.sin(c2) * bondLen };
        const minD = (pt) =>
          Object.values(compPos).reduce((m, q) => Math.min(m, Math.hypot(q.x - pt.x, q.y - pt.y)), Infinity);
        assignedAngles = [minD(p1) >= minD(p2) ? c1 : c2];
      } else {
        assignedAngles = pickOpenAnglesForNode(placedAngles, unplaced.length);
      }

      unplaced.forEach((nb, idx) => {
        const ang = assignedAngles[idx % assignedAngles.length];
        compPos[nb.to] = {
          x: compPos[u].x + Math.cos(ang) * bondLen,
          y: compPos[u].y + Math.sin(ang) * bondLen,
        };
        placedQueue.push(nb.to);
      });
    }

    // Gắn các nguyên tử H (chế độ Lớp 9) xung quanh từng nguyên tử nặng của component
    if (heavyNodes.length > 0) {
      const attachedH = {};
      edges.forEach((e) => {
        const nFrom = nodes.find((x) => x.id === e.from);
        const nTo = nodes.find((x) => x.id === e.to);
        if (!nFrom || !nTo) return;
        if (nFrom.el === 'H' && compPos[nTo.id]) {
          (attachedH[nTo.id] = attachedH[nTo.id] || []).push(nFrom.id);
        } else if (nTo.el === 'H' && compPos[nFrom.id]) {
          (attachedH[nFrom.id] = attachedH[nFrom.id] || []).push(nTo.id);
        }
      });

      Object.entries(attachedH).forEach(([uId, hIds]) => {
        const uniqueHs = [...new Set(hIds)].filter((hid) => !compPos[hid]);
        if (uniqueHs.length === 0) return;
        const heavyAngles = (adj[uId] || [])
          .filter((nb) => compPos[nb.to])
          .map((nb) => Math.atan2(compPos[nb.to].y - compPos[uId].y, compPos[nb.to].x - compPos[uId].x));
        const hAngles = pickOpenAnglesForNode(heavyAngles, uniqueHs.length);
        uniqueHs.forEach((hid, idx) => {
          const ang = hAngles[idx % hAngles.length];
          compPos[hid] = {
            x: compPos[uId].x + Math.cos(ang) * hBondLen,
            y: compPos[uId].y + Math.sin(ang) * hBondLen,
          };
        });
      });
    }

    // Dồn component sang phải để nhiều mảnh rời không đè nhau
    const xs = Object.values(compPos).map((p) => p.x);
    const ys = Object.values(compPos).map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const shiftX = cursorX - minX;
    Object.entries(compPos).forEach(([id, pt]) => {
      allLocalPos[id] = { x: pt.x + shiftX, y: pt.y - midY };
    });
    cursorX += maxX - minX + 96;
  }

  // Xử lý H đứng rời (chưa nối vào nguyên tử nặng nào)
  let orphanIdx = 0;
  nodes.forEach((n) => {
    if (!allLocalPos[n.id]) {
      allLocalPos[n.id] = { x: cursorX + orphanIdx * 48, y: 0 };
      orphanIdx += 1;
    }
  });

  // Căn giữa và thu nhỏ đồng đều nếu phân tử vượt khung (bảo toàn 100% góc 120° / 180°)
  const pts = Object.values(allLocalPos);
  const gMinX = Math.min(...pts.map((p) => p.x));
  const gMaxX = Math.max(...pts.map((p) => p.x));
  const gMinY = Math.min(...pts.map((p) => p.y));
  const gMaxY = Math.max(...pts.map((p) => p.y));
  const molW = Math.max(1, gMaxX - gMinX);
  const molH = Math.max(1, gMaxY - gMinY);
  const availW = Math.max(160, (bounds?.w || 600) - 96);
  const availH = Math.max(140, (bounds?.h || 420) - 104);
  const scale = Math.min(1, availW / molW, availH / molH);

  const cxMol = (gMinX + gMaxX) / 2;
  const cyMol = (gMinY + gMaxY) / 2;
  const cxTarget = (bounds?.w || 600) / 2;
  const cyTarget = (bounds?.h || 420) / 2 + 8;

  return nodes.map((n) => {
    const p = allLocalPos[n.id];
    return {
      ...n,
      x: Math.round(cxTarget + (p.x - cxMol) * scale),
      y: Math.round(cyTarget + (p.y - cyMol) * scale),
    };
  });
}
