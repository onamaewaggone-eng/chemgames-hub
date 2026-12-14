import { describe, it, expect } from 'vitest';
import { DATA_LEWIS } from '../data/lewisData';
import { getAtomQuota, validateBondQuota } from '../components/games/LewisGame';

/**
 * Bộ sinh số giả ngẫu nhiên có hạt giống cố định (Mulberry32) để kết quả test luôn tất định.
 */
function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

describe('Việc 1 — Hạn mức liên kết Lewis (không chặn nhầm C₂H₂, HCN, CO & mọi thứ tự vẽ)', () => {
  it('mô phỏng 120 thứ tự vẽ cạnh ngẫu nhiên trên node trần cho toàn bộ 60 chất trong DATA_LEWIS (muối có cầu CHT thử cả ion và ctct_dative): 0 thứ tự bị chặn', () => {
    const rng = createSeededRng(20261208);
    let totalTrials = 0;
    const blockedCases = [];

    for (const item of DATA_LEWIS) {
      const modes = item.isSalt
        ? item.disallowCovalentMetalBridge
          ? ['ion']
          : ['ion', 'ctct_dative']
        : ['default'];
      for (const mode of modes) {
        const sample = item.isSalt ? item.sample(mode) : item.sample();
        const bareNodes = sample.nodes.map((n) => ({
          ...n,
          charge: '',
          loneE: 0,
        }));
        const nodeById = new Map(bareNodes.map((n) => [n.id, n]));
        const allowMetalBridge = Boolean(item.isSalt && !item.disallowCovalentMetalBridge && mode !== 'ion');

        for (let trial = 0; trial < 120; trial++) {
          totalTrials += 1;
          const orderedEdges = item.isPolyatomicCationSalt
            ? [
                ...shuffleWithRng(sample.edges.filter((e) => e.type !== 'ionic'), rng),
                ...sample.edges.filter((e) => e.type === 'ionic'),
              ]
            : shuffleWithRng(sample.edges, rng);
          const placedEdges = [];

          for (const ed of orderedEdges) {
            const fromNode = nodeById.get(ed.from);
            const toNode = nodeById.get(ed.to);
            const res = validateBondQuota(
              fromNode,
              toNode,
              ed.type,
              placedEdges,
              allowMetalBridge,
              bareNodes,
            );
            if (!res.ok) {
              blockedCases.push({
                formula: item.formula,
                mode,
                trial,
                edge: `${fromNode?.el}(${ed.from}) -[${ed.type}]-> ${toNode?.el}(${ed.to})`,
                reason: res.reason,
              });
              break;
            }
            placedEdges.push(ed);
          }
        }
      }
    }

    const switchableSaltsCount = DATA_LEWIS.filter((m) => m.isSalt && !m.disallowCovalentMetalBridge).length;
    expect(totalTrials).toBe((DATA_LEWIS.length + switchableSaltsCount) * 120);
    expect(blockedCases).toEqual([]);
  });

  it('C₂H₂ vẽ C≡C trước rồi nối H–C hai đầu phải qua trọn vẹn và còn đúng hạn mức 1 LK mỗi C sau bước C≡C', () => {
    const nodes = [
      { id: 'h1', el: 'H', x: 100, y: 200, loneE: 0, charge: '' },
      { id: 'c1', el: 'C', x: 200, y: 200, loneE: 0, charge: '' },
      { id: 'c2', el: 'C', x: 320, y: 200, loneE: 0, charge: '' },
      { id: 'h2', el: 'H', x: 420, y: 200, loneE: 0, charge: '' },
    ];
    const [h1, c1, c2, h2] = nodes;
    const edges = [];

    // Bước 1: vẽ C≡C trước
    expect(validateBondQuota(c1, c2, 'triple', edges, false, nodes).ok).toBe(true);
    edges.push({ id: 'e_cc', from: 'c1', to: 'c2', type: 'triple' });

    // Không bị nhận nhầm là CO nên mỗi C vẫn còn remainingNormal = 1, freeValenceE = 1
    expect(getAtomQuota(c1, edges, nodes).remainingNormal).toBe(1);
    expect(getAtomQuota(c2, edges, nodes).remainingNormal).toBe(1);
    // Kể cả khi không tìm thấy đối tác (allNodes rỗng) cũng KHÔNG coi là CO
    expect(getAtomQuota(c1, edges, []).remainingNormal).toBe(1);

    // Bước 2 & 3: nối H–C ở cả 2 đầu
    expect(validateBondQuota(c1, h1, 'single', edges, false, nodes).ok).toBe(true);
    edges.push({ id: 'e_ch1', from: 'c1', to: 'h1', type: 'single' });

    expect(validateBondQuota(h2, c2, 'single', edges, false, nodes).ok).toBe(true);
    edges.push({ id: 'e_ch2', from: 'h2', to: 'c2', type: 'single' });

    expect(getAtomQuota(c1, edges, nodes).remainingNormal).toBe(0);
    expect(getAtomQuota(c2, edges, nodes).remainingNormal).toBe(0);
  });

  it('HCN vẽ C≡N trước rồi nối H–C phải qua trọn vẹn', () => {
    const nodes = [
      { id: 'h1', el: 'H', x: 120, y: 200, loneE: 0, charge: '' },
      { id: 'c1', el: 'C', x: 220, y: 200, loneE: 0, charge: '' },
      { id: 'n1', el: 'N', x: 340, y: 200, loneE: 0, charge: '' },
    ];
    const [h1, c1, n1] = nodes;
    const edges = [];

    // Vẽ C≡N trước
    expect(validateBondQuota(c1, n1, 'triple', edges, false, nodes).ok).toBe(true);
    edges.push({ id: 'e_cn', from: 'c1', to: 'n1', type: 'triple' });

    expect(getAtomQuota(c1, edges, nodes).remainingNormal).toBe(1);
    expect(getAtomQuota(n1, edges, nodes).remainingNormal).toBe(0);
    expect(getAtomQuota(n1, edges, nodes).freeValenceE).toBe(2);

    // Sau đó nối H–C
    expect(validateBondQuota(h1, c1, 'single', edges, false, nodes).ok).toBe(true);
    edges.push({ id: 'e_hc', from: 'h1', to: 'c1', type: 'single' });
    expect(getAtomQuota(c1, edges, nodes).remainingNormal).toBe(0);
  });

  it('CO nối ba (C≡O) vẫn được chấp nhận và cho mỗi nguyên tử 2e tự do (remainingNormal = 0)', () => {
    const nodes = [
      { id: 'c1', el: 'C', x: 200, y: 200, loneE: 0, charge: '' },
      { id: 'o1', el: 'O', x: 340, y: 200, loneE: 0, charge: '' },
    ];
    const [c1, o1] = nodes;

    expect(validateBondQuota(c1, o1, 'triple', [], false, nodes).ok).toBe(true);
    expect(validateBondQuota(o1, c1, 'triple', [], false, nodes).ok).toBe(true);

    const edges = [{ id: 'e_co', from: 'c1', to: 'o1', type: 'triple' }];
    const qC = getAtomQuota(c1, edges, nodes);
    const qO = getAtomQuota(o1, edges, nodes);
    expect(qC.remainingNormal).toBe(0);
    expect(qC.freeValenceE).toBe(2);
    expect(qO.remainingNormal).toBe(0);
    expect(qO.freeValenceE).toBe(2);

    // Đã có C≡O thì không cho nối thêm H vào C
    const h1 = { id: 'h1', el: 'H', x: 100, y: 200, loneE: 0, charge: '' };
    expect(validateBondQuota(c1, h1, 'single', edges, false, [...nodes, h1]).ok).toBe(false);
  });
});
