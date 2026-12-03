import { describe, it, expect } from 'vitest';
import {
  computeCanonicalSignature,
  diagnoseStructureMismatch,
  isCollinearSingleCarbon,
  autoLayoutMolecule,
} from '../components/games/isomerUtils';

function makeBenzeneRing(phase = 0, extraSubs = []) {
  const nodes = Array.from({ length: 6 }, (_, i) => ({
    id: `c${i}`,
    el: 'C',
    x: 250 + Math.cos((i * Math.PI) / 3) * 60,
    y: 200 + Math.sin((i * Math.PI) / 3) * 60,
  }));
  const edges = Array.from({ length: 6 }, (_, i) => ({
    id: `e${i}`,
    from: `c${i}`,
    to: `c${(i + 1) % 6}`,
    type: (i + phase) % 2 === 0 ? 'double' : 'single',
  }));
  extraSubs.forEach(([ringIdx, subEl], sIdx) => {
    const sid = `sub${sIdx}`;
    nodes.push({ id: sid, el: subEl, x: 400 + sIdx * 40, y: 200 });
    edges.push({ id: `es${sIdx}`, from: `c${ringIdx}`, to: sid, type: 'single' });
  });
  return { nodes, edges };
}

function makeChain(len, doubleAt = -1) {
  const nodes = Array.from({ length: len }, (_, i) => ({
    id: `c${i}`,
    el: 'C',
    x: 80 + i * 70,
    y: 200,
  }));
  const edges = Array.from({ length: len - 1 }, (_, i) => ({
    id: `e${i}`,
    from: `c${i}`,
    to: `c${i + 1}`,
    type: i === doubleAt ? 'double' : 'single',
  }));
  return { nodes, edges };
}

describe('isomerUtils: Canonical Graph Signature & Mismatch Diagnosis', () => {
  it('hai hình 2-methylbutane vẽ méo tọa độ/góc khác nhau vẫn cho cùng một canonical signature', () => {
    const straight = {
      nodes: [
        { id: 'n1', el: 'C', x: 50, y: 100 },
        { id: 'n2', el: 'C', x: 120, y: 100 },
        { id: 'n3', el: 'C', x: 190, y: 100 },
        { id: 'n4', el: 'C', x: 260, y: 100 },
        { id: 'n5', el: 'C', x: 120, y: 40 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'n2', type: 'single' },
        { id: 'e2', from: 'n2', to: 'n3', type: 'single' },
        { id: 'e3', from: 'n3', to: 'n4', type: 'single' },
        { id: 'e4', from: 'n2', to: 'n5', type: 'single' },
      ],
    };

    const distorted = {
      nodes: [
        { id: 'a', el: 'C', x: 480, y: 310 },
        { id: 'b', el: 'C', x: 320, y: 290 },
        { id: 'c', el: 'C', x: 190, y: 110 },
        { id: 'd', el: 'C', x: 95, y: 260 },
        { id: 'br', el: 'C', x: 350, y: 80 },
      ],
      edges: [
        { id: 'eb1', from: 'c', to: 'd', type: 'single' },
        { id: 'eb2', from: 'b', to: 'c', type: 'single' },
        { id: 'eb3', from: 'a', to: 'b', type: 'single' },
        { id: 'eb4', from: 'b', to: 'br', type: 'single' },
      ],
    };

    expect(computeCanonicalSignature(straight.nodes, straight.edges)).toBe(
      computeCanonicalSignature(distorted.nodes, distorted.edges),
    );
  });

  it('vòng benzen vẽ theo 2 cách Kekulé (nối đôi xen kẽ lệch pha) có cùng một canonical signature', () => {
    const kekuleA = makeBenzeneRing(0);
    const kekuleB = makeBenzeneRing(1);
    expect(computeCanonicalSignature(kekuleA.nodes, kekuleA.edges)).toBe(
      computeCanonicalSignature(kekuleB.nodes, kekuleB.edges),
    );

    const orthoXyleneA = makeBenzeneRing(0, [[0, 'C'], [1, 'C']]);
    const orthoXyleneB = makeBenzeneRing(1, [[2, 'C'], [3, 'C']]);
    expect(computeCanonicalSignature(orthoXyleneA.nodes, orthoXyleneA.edges)).toBe(
      computeCanonicalSignature(orthoXyleneB.nodes, orthoXyleneB.edges),
    );
  });

  it('phân biệt được các đồng phân khác nhau (pentane vs 2-methylbutane vs 2,2-dimethylpropane)', () => {
    const pentane = makeChain(5);
    const isoPentane = {
      nodes: [
        { id: 'c0', el: 'C', x: 0, y: 0 },
        { id: 'c1', el: 'C', x: 50, y: 0 },
        { id: 'c2', el: 'C', x: 100, y: 0 },
        { id: 'c3', el: 'C', x: 150, y: 0 },
        { id: 'c4', el: 'C', x: 50, y: 50 },
      ],
      edges: [
        { id: 'e0', from: 'c0', to: 'c1', type: 'single' },
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'c4', type: 'single' },
      ],
    };
    const neoPentane = {
      nodes: [
        { id: 'c0', el: 'C', x: 0, y: 0 },
        { id: 'c1', el: 'C', x: 50, y: 0 },
        { id: 'c2', el: 'C', x: 100, y: 0 },
        { id: 'c3', el: 'C', x: 50, y: 50 },
        { id: 'c4', el: 'C', x: 50, y: -50 },
      ],
      edges: [
        { id: 'e0', from: 'c0', to: 'c1', type: 'single' },
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c1', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'c4', type: 'single' },
      ],
    };

    const s1 = computeCanonicalSignature(pentane.nodes, pentane.edges);
    const s2 = computeCanonicalSignature(isoPentane.nodes, isoPentane.edges);
    const s3 = computeCanonicalSignature(neoPentane.nodes, neoPentane.edges);
    expect(new Set([s1, s2, s3]).size).toBe(3);
  });

  it('dạng Khai triển có H (Lớp 9) và dạng Thu gọn cùng khung cho cùng signature', () => {
    const ethanolCondensed = {
      nodes: [
        { id: 'c1', el: 'C', x: 100, y: 100 },
        { id: 'c2', el: 'C', x: 170, y: 100 },
        { id: 'o1', el: 'O', x: 240, y: 100 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c2', to: 'o1', type: 'single' },
      ],
    };
    const ethanolExpanded = {
      nodes: [
        ...ethanolCondensed.nodes,
        { id: 'h1', el: 'H', x: 50, y: 100 },
        { id: 'h2', el: 'H', x: 100, y: 50 },
        { id: 'h3', el: 'H', x: 100, y: 150 },
        { id: 'h4', el: 'H', x: 170, y: 50 },
        { id: 'h5', el: 'H', x: 170, y: 150 },
        { id: 'h6', el: 'H', x: 290, y: 100 },
      ],
      edges: [
        ...ethanolCondensed.edges,
        { id: 'eh1', from: 'c1', to: 'h1', type: 'single' },
        { id: 'eh2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'eh3', from: 'c1', to: 'h3', type: 'single' },
        { id: 'eh4', from: 'c2', to: 'h4', type: 'single' },
        { id: 'eh5', from: 'c2', to: 'h5', type: 'single' },
        { id: 'eh6', from: 'o1', to: 'h6', type: 'single' },
      ],
    };
    expect(computeCanonicalSignature(ethanolExpanded.nodes, ethanolExpanded.edges)).toBe(
      computeCanonicalSignature(ethanolCondensed.nodes, ethanolCondensed.edges),
    );
  });

  it('diagnoseStructureMismatch bắt đúng lỗi sai mạch chính (pentane vs 2-methylbutane)', () => {
    const userPentane = makeChain(5);
    const target2MB = {
      nodes: [
        { id: 'c0', el: 'C', x: 0, y: 0 },
        { id: 'c1', el: 'C', x: 50, y: 0 },
        { id: 'c2', el: 'C', x: 100, y: 0 },
        { id: 'c3', el: 'C', x: 150, y: 0 },
        { id: 'c4', el: 'C', x: 50, y: 50 },
      ],
      edges: [
        { id: 'e0', from: 'c0', to: 'c1', type: 'single' },
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'c4', type: 'single' },
      ],
    };
    const msg = diagnoseStructureMismatch(userPentane.nodes, userPentane.edges, target2MB.nodes, target2MB.edges);
    expect(msg).toContain('Sai mạch chính');
    expect(msg).toContain('5 C');
    expect(msg).toContain('4 C');
  });

  it('diagnoseStructureMismatch bắt đúng lỗi sai vị trí liên kết bội (but-1-ene vs but-2-ene)', () => {
    const but1ene = makeChain(4, 0);
    const but2ene = makeChain(4, 1);
    const msg = diagnoseStructureMismatch(but1ene.nodes, but1ene.edges, but2ene.nodes, but2ene.edges);
    expect(msg).toContain('Đúng khung mạch carbon (4 C)');
    expect(msg).toContain('sai vị trí liên kết bội');
  });

  it('diagnoseStructureMismatch bắt đúng lỗi sai bậc liên kết / nhóm chức', () => {
    const butane = makeChain(4, -1);
    const but1ene = makeChain(4, 0);
    const msg = diagnoseStructureMismatch(butane.nodes, butane.edges, but1ene.nodes, but1ene.edges);
    expect(msg).toContain('Sai loại liên kết hoặc nhóm chức');
  });

  it('diagnoseStructureMismatch bắt đúng lỗi sai vị trí nhánh (o-xylene vs p-xylene và 2- vs 3-methylpentane)', () => {
    const ortho = makeBenzeneRing(0, [[0, 'C'], [1, 'C']]);
    const para = makeBenzeneRing(0, [[0, 'C'], [3, 'C']]);
    const msgRing = diagnoseStructureMismatch(ortho.nodes, ortho.edges, para.nodes, para.edges);
    expect(msgRing).toContain('sai vị trí nhánh hoặc vị trí gắn nhóm thế');

    const chainBase = Array.from({ length: 5 }, (_, i) => ({ id: `m${i}`, el: 'C', x: i * 50, y: 100 }));
    const chainEdges = Array.from({ length: 4 }, (_, i) => ({ id: `em${i}`, from: `m${i}`, to: `m${i + 1}`, type: 'single' }));
    const mp2 = {
      nodes: [...chainBase, { id: 'br', el: 'C', x: 50, y: 40 }],
      edges: [...chainEdges, { id: 'ebr', from: 'm1', to: 'br', type: 'single' }],
    };
    const mp3 = {
      nodes: [...chainBase, { id: 'br', el: 'C', x: 100, y: 40 }],
      edges: [...chainEdges, { id: 'ebr', from: 'm2', to: 'br', type: 'single' }],
    };
    const msgAcyclic = diagnoseStructureMismatch(mp2.nodes, mp2.edges, mp3.nodes, mp3.edges);
    expect(msgAcyclic).toContain('Đúng độ dài mạch chính (5 C)');
    expect(msgAcyclic).toContain('sai vị trí nhánh');
  });
});

describe('isomerUtils: ChemDraw UX (Collinear C-dot & Auto-layout)', () => {
  it('isCollinearSingleCarbon nhận diện đúng đỉnh C nối 2 liên kết đơn thẳng > 160°', () => {
    const edges = [
      { id: 'e1', from: 'a', to: 'b', type: 'single' },
      { id: 'e2', from: 'b', to: 'c', type: 'single' },
    ];
    const straightNodes = [
      { id: 'a', el: 'C', x: 100, y: 200 },
      { id: 'b', el: 'C', x: 170, y: 205 }, // góc ~172° > 160°
      { id: 'c', el: 'C', x: 240, y: 200 },
    ];
    expect(isCollinearSingleCarbon(straightNodes[1], straightNodes, edges)).toBe(true);

    const zigZagNodes = [
      { id: 'a', el: 'C', x: 100, y: 230 },
      { id: 'b', el: 'C', x: 160, y: 195 }, // góc 120°
      { id: 'c', el: 'C', x: 220, y: 230 },
    ];
    expect(isCollinearSingleCarbon(zigZagNodes[1], zigZagNodes, edges)).toBe(false);

    const tripleEdges = [
      { id: 'e1', from: 'a', to: 'b', type: 'single' },
      { id: 'e2', from: 'b', to: 'c', type: 'triple' },
    ];
    expect(isCollinearSingleCarbon(straightNodes[1], straightNodes, tripleEdges)).toBe(false);
  });

  it('autoLayoutMolecule sắp lại mạch alkane về góc 120° và bảo toàn chữ ký đồ thị', () => {
    const messyPropane = makeChain(4); // 180° straight
    const laid = autoLayoutMolecule(messyPropane.nodes, messyPropane.edges, { w: 600, h: 420 });
    expect(computeCanonicalSignature(laid, messyPropane.edges)).toBe(
      computeCanonicalSignature(messyPropane.nodes, messyPropane.edges),
    );
    const [n0, n1, n2] = laid;
    const v1x = n0.x - n1.x, v1y = n0.y - n1.y;
    const v2x = n2.x - n1.x, v2y = n2.y - n1.y;
    const ang = Math.acos((v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y))) * (180 / Math.PI);
    expect(ang).toBeGreaterThan(116);
    expect(ang).toBeLessThan(124);
  });

  it('autoLayoutMolecule giữ góc 180° qua liên kết ba C≡C ở but-2-yne', () => {
    const messyBut2Yne = {
      nodes: [
        { id: 'c0', el: 'C', x: 100, y: 150 },
        { id: 'c1', el: 'C', x: 180, y: 240 },
        { id: 'c2', el: 'C', x: 260, y: 110 },
        { id: 'c3', el: 'C', x: 340, y: 260 },
      ],
      edges: [
        { id: 'e0', from: 'c0', to: 'c1', type: 'single' },
        { id: 'e1', from: 'c1', to: 'c2', type: 'triple' },
        { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
      ],
    };
    const laid = autoLayoutMolecule(messyBut2Yne.nodes, messyBut2Yne.edges, { w: 600, h: 420 });
    const [a, b, c, d] = laid;
    const ang1 = Math.acos(((a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)) / (Math.hypot(a.x - b.x, a.y - b.y) * Math.hypot(c.x - b.x, c.y - b.y))) * (180 / Math.PI);
    const ang2 = Math.acos(((b.x - c.x) * (d.x - c.x) + (b.y - c.y) * (d.y - c.y)) / (Math.hypot(b.x - c.x, b.y - c.y) * Math.hypot(d.x - c.x, d.y - c.y))) * (180 / Math.PI);
    expect(ang1).toBeGreaterThan(177);
    expect(ang2).toBeGreaterThan(177);
  });
});
