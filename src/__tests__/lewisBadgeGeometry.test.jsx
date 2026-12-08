// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import LewisGame, {
  LEWIS_ATOM_GEOMETRY,
  computeNodeOverlayLayout,
  fitSampleToCanvas,
} from '../components/games/LewisGame';
import { DATA_LEWIS } from '../data/lewisData';

afterEach(() => {
  cleanup();
});

function parseTranslate(transformAttr) {
  const m = /translate\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)/.exec(
    String(transformAttr || ''),
  );
  if (!m) throw new Error(`Invalid translate transform: ${transformAttr}`);
  return { x: Number(m[1]), y: Number(m[2]) };
}

describe('LewisGame — Hình học chống chồng lấn giữa chấm electron tự do và các badge vệ tinh', () => {
  it('quỹ đạo chấm e tự do nằm trong [R+6, R+8], quỹ đạo 3 badge nằm trong [R+21, R+24] và phân tách đúng 3 góc cố định', () => {
    const g = LEWIS_ATOM_GEOMETRY;
    const R = g.atomRadius;
    expect(R).toBe(20);

    // Chấm lẻ và cặp chấm đôi đều nằm trong dải [R + 6, R + 8] quanh viền vòng tròn nguyên tử
    expect(g.loneOrbitRadius).toBeGreaterThanOrEqual(R + 6);
    expect(g.loneOrbitRadius).toBeLessThanOrEqual(R + 8);
    const pairCenterDist = Math.hypot(g.loneOrbitRadius, g.lonePairSpread);
    expect(pairCenterDist).toBeGreaterThanOrEqual(R + 6);
    expect(pairCenterDist).toBeLessThanOrEqual(R + 8);

    // Khoảng cách tâm 3 badge vệ tinh tới tâm nguyên tử nằm trong [R + 21, R + 24]
    const badgeDist = Math.hypot(g.badgeOffsetX, g.badgeOffsetY);
    expect(badgeDist).toBeGreaterThanOrEqual(R + 21);
    expect(badgeDist).toBeLessThanOrEqual(R + 24);

    const node = { id: 'o0', el: 'O', x: 300, y: 200, loneE: 6, charge: '-1' };
    const layout = computeNodeOverlayLayout(node, [node], []);

    // Góc trên-phải (+dx, -dy): Điện tích ion
    expect(layout.badges.charge.cx).toBeGreaterThan(node.x);
    expect(layout.badges.charge.cy).toBeLessThan(node.y);

    // Góc dưới-phải (+dx, +dy): Pill hạn mức
    expect(layout.badges.quota.cx).toBeGreaterThan(node.x);
    expect(layout.badges.quota.cy).toBeGreaterThan(node.y);

    // Góc trên-trái (-dx, -dy): Điện tích hình thức (FC)
    expect(layout.badges.fc.cx).toBeLessThan(node.x);
    expect(layout.badges.fc.cy).toBeLessThan(node.y);

    // 3 badge không bao giờ chạm nhau
    const bList = [layout.badges.charge, layout.badges.quota, layout.badges.fc];
    for (let i = 0; i < bList.length; i++) {
      for (let j = i + 1; j < bList.length; j++) {
        const d = Math.hypot(bList[i].cx - bList[j].cx, bList[i].cy - bList[j].cy);
        expect(d).toBeGreaterThan(bList[i].r + bList[j].r);
      }
    }
  });

  it('quét 360° mọi góc liên kết và toàn bộ 57 chất (cả ion & ctct_dative): khoảng cách tâm chấm e tự do tới cả 3 badge luôn > tổng bán kính', () => {
    // 1. Quét 360° liên tục cho nguyên tử có 1..8 electron tự do
    const center = { id: 'c', el: 'O', x: 300, y: 210, loneE: 6, charge: '-1' };
    for (let loneE = 1; loneE <= 8; loneE++) {
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const partner = {
          id: 'p',
          el: 'C',
          x: center.x + Math.cos(rad) * 110,
          y: center.y + Math.sin(rad) * 110,
          loneE: 0,
          charge: '',
        };
        const nodeWithE = { ...center, loneE };
        const edge = { id: 'e1', from: 'c', to: 'p', type: 'single' };
        const layout = computeNodeOverlayLayout(nodeWithE, [nodeWithE, partner], [edge]);

        for (const dot of layout.loneDots) {
          // Không chạm viền vòng tròn nguyên tử
          const distAtom = Math.hypot(dot.cx - layout.atom.cx, dot.cy - layout.atom.cy);
          expect(distAtom).toBeGreaterThan(layout.atom.r + dot.r);

          // Không chồng lấn pill hạn mức (kể cả so với bán kính đường chéo hộp chữ nhật bao ngoài)
          const distQuota = Math.hypot(dot.cx - layout.badges.quota.cx, dot.cy - layout.badges.quota.cy);
          expect(distQuota).toBeGreaterThan(dot.r + layout.badges.quota.boxHalfDiag);

          // Không chồng lấn badge điện tích ion
          const distCharge = Math.hypot(dot.cx - layout.badges.charge.cx, dot.cy - layout.badges.charge.cy);
          expect(distCharge).toBeGreaterThan(dot.r + layout.badges.charge.r);

          // Không chồng lấn badge Điện tích hình thức (FC)
          const distFc = Math.hypot(dot.cx - layout.badges.fc.cx, dot.cy - layout.badges.fc.cy);
          expect(distFc).toBeGreaterThan(dot.r + layout.badges.fc.r);
        }
      }
    }

    // 2. Kiểm tra trên toàn bộ 57 chất trong DATA_LEWIS (bao gồm Na₂CO₃, Al₂(SO₄)₃ ở cả 2 chế độ muối)
    const canvasRect = { width: 620, height: 420 };
    for (const item of DATA_LEWIS) {
      const modes = item.isSalt ? ['ion', 'ctct_dative'] : ['default'];
      for (const mode of modes) {
        const sample = item.isSalt ? item.sample(mode) : item.sample();
        const fittedNodes = fitSampleToCanvas(sample.nodes, canvasRect);
        for (const node of fittedNodes) {
          const layout = computeNodeOverlayLayout(node, fittedNodes, sample.edges);
          for (const dot of layout.loneDots) {
            expect(
              Math.hypot(dot.cx - layout.badges.quota.cx, dot.cy - layout.badges.quota.cy),
              `Overlap quota pill on ${item.formula} (${mode}) node ${node.id}`,
            ).toBeGreaterThan(dot.r + layout.badges.quota.boxHalfDiag);

            expect(
              Math.hypot(dot.cx - layout.badges.charge.cx, dot.cy - layout.badges.charge.cy),
              `Overlap charge badge on ${item.formula} (${mode}) node ${node.id}`,
            ).toBeGreaterThan(dot.r + layout.badges.charge.r);

            expect(
              Math.hypot(dot.cx - layout.badges.fc.cx, dot.cy - layout.badges.fc.cy),
              `Overlap FC badge on ${item.formula} (${mode}) node ${node.id}`,
            ).toBeGreaterThan(dot.r + layout.badges.fc.r);
          }
        }
      }
    }
  });

  it('DOM SVG thực tế trên Na₂CO₃ và Al₂(SO₄)₃ (bật đồng thời Hạn mức + Điện tích + FC): 0 chồng lấn chấm e, nhãn cực tia ion và thanh stats flex-wrap', () => {
    for (const formula of ['Na₂CO₃', 'Al₂(SO₄)₃']) {
      const mol = DATA_LEWIS.find((m) => m.formula === formula);
      expect(mol).toBeDefined();

      const { container, getByTestId, getByText, unmount } = render(
        <LewisGame
          items={[mol]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={true}
          globalStreak={0}
          gradeFilter="10"
        />,
      );

      // Mở Tùy chọn vẽ -> bật Điện tích hình thức (FC) và bấm Đáp án mẫu để hiện đủ cả 3 loại badge + tia ion + chấm e
      fireEvent.click(getByTestId('lewis-draw-options-btn'));
      fireEvent.click(getByText(/Điện tích hình thức \(FC\):/));
      fireEvent.click(getByTestId('lewis-solve-btn'));

      const statsBar = getByTestId('lewis-canvas-stats');
      expect(statsBar.className).toContain('flex-wrap');
      expect(statsBar.className).toContain('justify-end');

      const nodeGroups = Array.from(
        container.querySelectorAll('[data-testid="lewis-canvas"] [data-testid^="lewis-node-"]'),
      );
      expect(nodeGroups.length).toBeGreaterThan(0);

      const allDotsWorld = [];

      for (const nodeEl of nodeGroups) {
        const dotEls = Array.from(nodeEl.querySelectorAll('[data-testid="lewis-lone-dot"]'));
        const quotaEl = nodeEl.querySelector('[data-testid="lewis-quota-pill"]');
        const chargeEl = nodeEl.querySelector('[data-testid="lewis-charge-badge"]');
        const fcEl = nodeEl.querySelector('[data-testid="lewis-fc-badge"]');

        expect(quotaEl).toBeTruthy();
        expect(quotaEl.getAttribute('class')).toContain('pointer-events-none');
        expect(fcEl).toBeTruthy();
        expect(fcEl.getAttribute('class')).toContain('pointer-events-none');

        const quotaCenter = parseTranslate(quotaEl.getAttribute('transform'));
        const quotaRect = quotaEl.querySelector('rect');
        const quotaHalfDiag = Math.hypot(
          Number(quotaRect.getAttribute('width')) / 2,
          Number(quotaRect.getAttribute('height')) / 2,
        );

        const fcCenter = parseTranslate(fcEl.getAttribute('transform'));
        const fcRadius = Number(fcEl.querySelector('circle').getAttribute('r'));

        const chargeCenter = chargeEl ? parseTranslate(chargeEl.getAttribute('transform')) : null;
        const chargeRadius = chargeEl
          ? Number(chargeEl.querySelector('circle').getAttribute('r'))
          : 0;

        for (const dEl of dotEls) {
          const cx = Number(dEl.getAttribute('cx'));
          const cy = Number(dEl.getAttribute('cy'));
          const r = Number(dEl.getAttribute('r'));
          allDotsWorld.push({ cx, cy, r });

          expect(Math.hypot(cx - quotaCenter.x, cy - quotaCenter.y)).toBeGreaterThan(r + quotaHalfDiag);
          expect(Math.hypot(cx - fcCenter.x, cy - fcCenter.y)).toBeGreaterThan(r + fcRadius);
          if (chargeCenter) {
            expect(Math.hypot(cx - chargeCenter.x, cy - chargeCenter.y)).toBeGreaterThan(
              r + chargeRadius,
            );
          }
        }
      }

      // Kiểm tra các nhãn cực + / − nhỏ trên tia liên kết ion (⚡) không đè lên bất kỳ chấm e tự do nào
      const sparkTexts = Array.from(
        container.querySelectorAll('[data-testid="ionic-spark-edge"] text'),
      );
      expect(sparkTexts.length).toBeGreaterThan(0);
      for (const tEl of sparkTexts) {
        const tx = Number(tEl.getAttribute('x'));
        const ty = Number(tEl.getAttribute('y')) - 3.8;
        const textRadius = 4.8;
        for (const dot of allDotsWorld) {
          expect(Math.hypot(tx - dot.cx, ty - dot.cy)).toBeGreaterThan(dot.r + textRadius);
        }
      }

      unmount();
    }
  });
});
