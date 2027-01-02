import { describe, it, expect } from 'vitest';
import { DATA_GRADE_12 } from '../data/grade12';
import tro12 from '../data/kho/tro12.json';
import { veHinh } from '../data/kho/phoIRMS';
import {
  computeCanonicalSignature as khoa, demLienKetPhanTu, findNextZigZagPosition, hasRequiredFunctionalGroup, summarizeMoleculeStats, autoLayoutMolecule,
} from '../components/games/isomerUtils';
import { datDau, noiThem, noiHai, doiBac, ganNhom, ganVong, viTriKeo, soSanhCongThuc } from '../components/games/bangVeZigzag';

const ISO = DATA_GRADE_12.filter((x) => x.gameId === 'isomer');
const mau = (id) => ISO.find((x) => x.id === id).sample();
const goc = (a, b, c) => {
  const t = Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x);
  return Math.abs((Math.atan2(Math.sin(t), Math.cos(t)) * 180) / Math.PI);
};
// '=' chọn liên kết đôi cho nguyên tử kế tiếp, '@...' là nhóm gắn nhanh
function ve(lenh) {
  let s = { nodes: [], edges: [] };
  let chon = null;
  let bac = 'single';
  for (const x of lenh.split(' ')) {
    if (x === '=') { bac = 'double'; continue; }
    const g = s.nodes.find((n) => n.id === chon);
    const r = !g ? datDau(s, x, 300, 210) : x === '@vong' ? ganVong(s, g) : x[0] === '@' ? ganNhom(s, g, x.slice(1)) : noiThem(s, g, x, bac);
    if (r.loi) throw new Error(r.loi);
    s = { nodes: r.nodes, edges: r.edges };
    chon = r.chon;
    bac = 'single';
  }
  return { ...s, chon };
}
const ct = (s) => summarizeMoleculeStats(s.nodes, s.edges, false).formula;
const trung = (a, b) => khoa(a.nodes, a.edges) === khoa(b.nodes, b.edges);

describe('bảng vẽ zigzag lớp 11, 12', () => {
  it('mọi hình mẫu lớp 12 có khoá ngắn, khác nhau, không đổi khi đảo thứ tự', () => {
    const ds = ISO.map((x) => {
      const s = x.sample();
      const k = khoa(s.nodes, s.edges);
      const dao = { nodes: [...s.nodes].reverse(), edges: [...s.edges].reverse().map((e) => ({ ...e, from: e.to, to: e.from })) };
      expect(khoa(dao.nodes, dao.edges)).toBe(k);
      expect(k.length).toBeLessThan(400);
      return k;
    });
    expect(new Set(ds).size).toBe(ISO.length);
  });

  it('mẫu có đúng số nguyên tử và đúng nhóm chức', () => {
    for (const x of ISO.filter((y) => /mma|gly_ala/.test(y.id))) {
      const s = x.sample();
      const { counts } = summarizeMoleculeStats(s.nodes, s.edges, false);
      for (const el of ['C', 'H', 'O', 'N']) expect(counts[el], `${x.id} ${el}`).toBe(x[el] || 0);
      expect(hasRequiredFunctionalGroup(x.requireGroup, s.nodes, s.edges)).toBe(true);
    }
  });

  it('đếm σ, π tính cả H tự điền', () => {
    const d = (s) => { const r = demLienKetPhanTu(s.nodes, s.edges, true); return [r.sigma, r.pi]; };
    expect(d(ve('C'))).toEqual([4, 0]);
    expect(d(ve('C = C'))).toEqual([5, 1]);
    expect(d(ve('C C = O O C C'))).toEqual([13, 1]);
    expect(d(mau('iso_12_triester'))).toEqual([19, 3]);
    const v = ve('C @vong');
    expect(d(v)).toEqual([15, 3]);
  });

  it('bấm liên tiếp ra một phân tử và mạch zigzag 120°', () => {
    const s = ve('C C C C C C C C');
    expect(ct(s)).toBe('C₈H₁₈');
    for (let i = 1; i < 7; i++) expect(Math.abs(goc(s.nodes[i - 1], s.nodes[i], s.nodes[i + 1]) - 120)).toBeLessThan(3);
    const n = [{ id: 'a', el: 'C', x: 0, y: 0 }, { id: 'b', el: 'C', x: 68, y: 0 }];
    const p = findNextZigZagPosition(n[1], n, [{ id: 'e', from: 'a', to: 'b', type: 'triple' }]);
    expect(goc(n[0], n[1], p)).toBeCloseTo(180, 0);
  });

  it('vẽ bằng nút ra đúng chất', () => {
    expect(ct(ve('C C = O O C C'))).toBe('C₄H₈O₂');
    expect(trung(ve('C @COOH C C'), ve('C C = O O C C'))).toBe(true);
    expect(trung(ve('N C @CONH C @COOH'), mau('iso_12_gly_gly'))).toBe(true);
    expect(trung(ve('N C @CONH C @CONH C @COOH'), mau('iso_12_gly_gly_gly'))).toBe(true);
    const g = ve('C');
    expect(trung(ganNhom(ganVong(g, g.nodes[0]), g.nodes[0], 'NH2'), mau('iso_12_b8_aniline'))).toBe(false);
  });

  it('không cho vượt hoá trị và nói rõ lý do', () => {
    const o = ve('C = O');
    const ox = o.nodes[1];
    expect(noiThem(o, ox, 'C').loi).toContain('đã đủ 2 liên kết');
    expect(noiThem(ve('C C C'), ve('C').nodes[0], 'Cl', 'double').loi).toContain('không tạo được liên kết đôi');
    expect(ganNhom(o, ox, 'OH').loi).toContain('carbon');
    expect(doiBac(ve('C Cl'), ve('C Cl').edges[0].id).loi).toBeUndefined();
    const c = ve('C Cl');
    expect(doiBac(c, c.edges[0].id).loi).toContain('không tăng bậc');
  });

  it('kéo sang nguyên tử khác thì nối hoặc đổi bậc, kéo ra chỗ trống giữ độ dài', () => {
    const s = ve('C C C C C C');
    const r = noiHai(s, s.nodes[0], s.nodes[5]);
    expect(ct(r)).toBe('C₆H₁₂');
    expect(noiHai(s, s.nodes[0], s.nodes[1]).edges[0].type).toBe('double');
    const p = viTriKeo({ x: 100, y: 100 }, 300, 110);
    expect(p.x).toBeCloseTo(168, 0);
    expect(p.y).toBeCloseTo(100, 0);
  });

  it('báo thừa thiếu nguyên tử', () => {
    expect(soSanhCongThuc({ C: 3, H: 8 }, { C: 4, H: 8, O: 2 })).toBe('Hình của em thiếu 1 C, thiếu 2 O.');
    expect(soSanhCongThuc({ C: 4, H: 10, O: 2 }, { C: 4, H: 8, O: 2 })).toContain('thừa 2 H');
  });

  it('làm đẹp hình không đổi chất', () => {
    for (const x of ISO) { const s = x.sample(); expect(khoa(autoLayoutMolecule(s.nodes, s.edges), s.edges)).toBe(khoa(s.nodes, s.edges)); }
  });

  it('bài đọc khung: có hình, không lộ tên chất trong hình', () => {
    const ds = Object.values(tro12).flatMap((t) => t.baiTap).filter((q) => q.hinh?.[0]?.[0] === 'khung');
    expect(ds).toHaveLength(8);
    ds.forEach((q) => {
      const h = veHinh(q.hinh[0]);
      expect(h).toContain('kh-svg');
      expect(h).not.toMatch(/NaN|undefined/);
      (q.ds || []).forEach((t) => expect(h).not.toContain(t));
    });
  });
});
