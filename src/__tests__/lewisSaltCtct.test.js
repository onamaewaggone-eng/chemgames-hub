import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { DATA_LEWIS } from '../data/lewisData';
import LewisGame, { ATOM_LIMITS } from '../components/games/LewisGame';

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

const TWELVE_SALT_FORMULAS = [
  'NaNO₃',
  'Mg(NO₃)₂',
  'Na₂SO₄',
  'MgSO₄',
  'Al₂(SO₄)₃',
  'Na₃PO₄',
  'Na₂CO₃',
  'CaCO₃',
  'NaClO',
  'Na₂O₂',
  'NaOH',
  'NH₄Cl',
];

const VIEW_MODES = ['electron', 'lewis', 'ctct'];

describe('Việc 3 — Chấm chặt 12 muối/hợp chất ion (10 muối gốc O ở ctct_dative + NaOH, NH₄Cl) & kiểm tra chế độ hiển thị', () => {
  it('có đúng 12 muối/ion mục tiêu, sample("ctct_dative") qua validate ở cả 3 view và bất biến dưới 15 phép đảo id/thứ tự node-cạnh', () => {
    const salts = DATA_LEWIS.filter((m) => m.isSalt);
    expect(salts.map((s) => s.formula)).toEqual(TWELVE_SALT_FORMULAS);

    const rng = createSeededRng(20260303);

    for (const salt of salts) {
      const baseSample = salt.sample('ctct_dative');
      for (const vm of VIEW_MODES) {
        const nodesForVm =
          vm === 'ctct' ? baseSample.nodes.map((n) => ({ ...n, loneE: 0 })) : baseSample.nodes;
        expect(
          salt.validate(nodesForVm, baseSample.edges, vm),
          `${salt.formula} sample('ctct_dative') phải đạt ở view ${vm}`,
        ).toBeTruthy();

        for (let k = 0; k < 15; k++) {
          const idMap = new Map();
          nodesForVm.forEach((n, idx) => {
            idMap.set(n.id, `perm_${k}_${idx}_${Math.floor(rng() * 1e6)}`);
          });
          const permNodes = shuffleWithRng(
            nodesForVm.map((n) => ({ ...n, id: idMap.get(n.id) })),
            rng,
          );
          const permEdges = shuffleWithRng(
            baseSample.edges.map((e, idx) => ({
              ...e,
              id: `pe_${k}_${idx}`,
              from: idMap.get(e.from),
              to: e.type === 'dative' ? idMap.get(e.to) : idMap.get(e.to),
            })),
            rng,
          ).map((e) =>
            // Với cạnh vô hướng (single/double/triple), ngẫu nhiên đảo cả chiều from <-> to
            e.type !== 'dative' && e.type !== 'double_dative' && rng() < 0.5
              ? { ...e, from: e.to, to: e.from }
              : e,
          );

          expect(
            salt.validate(permNodes, permEdges, vm),
            `${salt.formula} thất bại sau phép đảo id/thứ tự #${k} ở view ${vm}`,
          ).toBeTruthy();
        }
      }
    }

    // Chấp nhận cả dạng mở rộng 2 nối đôi S=O (hoặc 1 nối đôi P=O) ở chế độ ctct_dative như validateOxyAnionGroup
    const na2so4 = salts.find((s) => s.formula === 'Na₂SO₄');
    const so4Pi = na2so4.sample('ctct_pi');
    for (const vm of VIEW_MODES) {
      expect(na2so4.validate(so4Pi.nodes, so4Pi.edges, vm)).toBeTruthy();
    }

    const na3po4 = salts.find((s) => s.formula === 'Na₃PO₄');
    const po4Sample = na3po4.sample('ctct_dative');
    const po4DblNodes = po4Sample.nodes.map((n) => (n.id === 'ot_0' ? { ...n, loneE: 4 } : n));
    const po4DblEdges = po4Sample.edges.map((e) => (e.id === 'ep1' ? { ...e, type: 'double' } : e));
    for (const vm of VIEW_MODES) {
      expect(na3po4.validate(po4DblNodes, po4DblEdges, vm)).toBeTruthy();
    }
  });

  it('bộ đột biến toàn diện trên cả 10 muối ở ctct_dative đạt 0 trường hợp chấp nhận nhầm (0 false positives)', () => {
    const salts = DATA_LEWIS.filter((m) => m.isSalt);
    let totalMutationsTested = 0;
    const falsePositives = [];

    const recordCheck = (salt, vm, kind, mutNodes, mutEdges) => {
      totalMutationsTested += 1;
      const res = salt.validate(mutNodes, mutEdges, vm);
      if (res) {
        falsePositives.push({ formula: salt.formula, viewMode: vm, kind, res });
      }
    };

    for (const salt of salts) {
      const base = salt.sample('ctct_dative');

      for (const vm of VIEW_MODES) {
        const baseNodes =
          vm === 'ctct' ? base.nodes.map((n) => ({ ...n, loneE: 0 })) : base.nodes.map((n) => ({ ...n }));
        const baseEdges = base.edges.map((e) => ({ ...e }));

        // 1. Xóa một cạnh bất kỳ
        for (let i = 0; i < baseEdges.length; i++) {
          const nextEdges = baseEdges.filter((_, idx) => idx !== i);
          recordCheck(salt, vm, `delete_edge_${baseEdges[i].id}`, baseNodes, nextEdges);
        }

        // 2. Đổi bậc / loại liên kết: đơn -> đôi, đôi -> đơn, cho–nhận -> đơn, và đảo chiều cho–nhận
        for (let i = 0; i < baseEdges.length; i++) {
          const ed = baseEdges[i];
          if (ed.type === 'single') {
            const toDouble = baseEdges.map((e, idx) => (idx === i ? { ...e, type: 'double' } : e));
            recordCheck(salt, vm, `single_to_double_${ed.id}`, baseNodes, toDouble);
          } else if (ed.type === 'double') {
            const toSingle = baseEdges.map((e, idx) => (idx === i ? { ...e, type: 'single' } : e));
            recordCheck(salt, vm, `double_to_single_${ed.id}`, baseNodes, toSingle);
          } else if (ed.type === 'dative') {
            const toSingle = baseEdges.map((e, idx) => (idx === i ? { ...e, type: 'single' } : e));
            recordCheck(salt, vm, `dative_to_single_${ed.id}`, baseNodes, toSingle);
            const reversed = baseEdges.map((e, idx) =>
              idx === i ? { ...e, from: e.to, to: e.from } : e,
            );
            recordCheck(salt, vm, `dative_reverse_${ed.id}`, baseNodes, reversed);
          }
        }

        // 3. loneE ±1 ở bất kỳ nguyên tử nào (chỉ kiểm ở electron và lewis; ctct bỏ qua e tự do)
        if (vm !== 'ctct') {
          for (let i = 0; i < baseNodes.length; i++) {
            const plus1 = baseNodes.map((n, idx) => (idx === i ? { ...n, loneE: (n.loneE || 0) + 1 } : n));
            recordCheck(salt, vm, `loneE_plus1_${baseNodes[i].id}`, plus1, baseEdges);

            if ((baseNodes[i].loneE || 0) >= 1) {
              const minus1 = baseNodes.map((n, idx) =>
                idx === i ? { ...n, loneE: (n.loneE || 0) - 1 } : n,
              );
              recordCheck(salt, vm, `loneE_minus1_${baseNodes[i].id}`, minus1, baseEdges);
            }
          }
        }

        // 4. Thêm cạnh đơn thừa giữa hai nguyên tử O bất kỳ
        const oxyNodes = baseNodes.filter((n) => n.el === 'O');
        for (let i = 0; i < oxyNodes.length; i++) {
          for (let j = i + 1; j < oxyNodes.length; j++) {
            const extraEdge = {
              id: `extra_oo_${i}_${j}`,
              from: oxyNodes[i].id,
              to: oxyNodes[j].id,
              type: 'single',
            };
            recordCheck(salt, vm, `extra_OO_${oxyNodes[i].id}_${oxyNodes[j].id}`, baseNodes, [
              ...baseEdges,
              extraEdge,
            ]);
          }
        }

        // 5. Nối kim loại tới nguyên tử tâm (N, C, S, P, Cl) thay vì O
        const metals = baseNodes.filter((n) => ATOM_LIMITS[n.el]?.ionicMetal);
        const nonOxyNonMetals = baseNodes.filter((n) => !ATOM_LIMITS[n.el]?.ionicMetal && n.el !== 'O');
        for (const m of metals) {
          const mEdgeIdx = baseEdges.findIndex((e) => e.from === m.id || e.to === m.id);
          if (mEdgeIdx === -1) continue;
          for (const targetCenter of nonOxyNonMetals) {
            const rewired = baseEdges.map((e, idx) =>
              idx === mEdgeIdx ? { ...e, from: m.id, to: targetCenter.id, type: 'single' } : e,
            );
            recordCheck(
              salt,
              vm,
              `metal_to_center_${m.id}_${targetCenter.id}`,
              baseNodes,
              rewired,
            );
          }
        }

        // 6. Nếu có ≥ 2 cầu M–O, dồn 2 cầu kim loại vào cùng 1 nguyên tử O (bỏ trống O kia)
        const oxyIdSet = new Set(oxyNodes.map((o) => o.id));
        const bridgeIndices = baseEdges
          .map((e, idx) => {
            const aMetal = Boolean(ATOM_LIMITS[baseNodes.find((n) => n.id === e.from)?.el]?.ionicMetal);
            const bMetal = Boolean(ATOM_LIMITS[baseNodes.find((n) => n.id === e.to)?.el]?.ionicMetal);
            return aMetal || bMetal ? idx : -1;
          })
          .filter((idx) => idx >= 0);

        if (bridgeIndices.length >= 2) {
          const e0 = baseEdges[bridgeIndices[0]];
          const firstOId = oxyIdSet.has(e0.from) ? e0.from : e0.to;
          const e1 = baseEdges[bridgeIndices[1]];
          const secondMetalId = oxyIdSet.has(e1.from) ? e1.to : e1.from;
          const collided = baseEdges.map((e, idx) =>
            idx === bridgeIndices[1]
              ? { ...e, from: secondMetalId, to: firstOId, type: 'single' }
              : e,
          );
          recordCheck(salt, vm, 'two_metals_same_O', baseNodes, collided);
        }
      }
    }

    expect(totalMutationsTested).toBeGreaterThan(900);
    expect(falsePositives).toEqual([]);
  });

  it('giao diện muối trên LewisGame chỉ hiển thị đúng 2 chế độ là Bản chất Ion (ion) và CTCT Octet quy ước (ctct_dative), không hiện ctct_pi', () => {
    const na2so4 = DATA_LEWIS.find((m) => m.formula === 'Na₂SO₄');
    const html = renderToStaticMarkup(
      React.createElement(LewisGame, {
        items: [na2so4],
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    expect(html).toContain('Bản chất Ion (⚡)');
    expect(html).toContain('CTCT Octet quy ước');
    expect(html).not.toContain('ctct_pi');
    expect(html).not.toContain('Mở rộng Octet');
  });
});
