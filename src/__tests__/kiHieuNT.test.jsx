// @vitest-environment jsdom
import fs from 'fs';
import path from 'path';
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { tachNT, veNT, chuNT } from '../data/kho/kiHieuNT';
import { veDong, veThe, chuThuong, chuCongThuc } from '../data/kho/congThuc';
import KHO_DATA from '../data/kho/kho.json';
import ChemText from '../components/shared/ChemText';
import { HinhDongViSvg } from '../components/shared/Grade10TheoryDiagrams';

describe('kiHieuNT — kí hiệu nguyên tử A trên Z thẳng cột', () => {
  it('tachNT phân tách đúng ²³₁₁Na thành { a: "23", z: "11", x: "Na" } và ⟦A|Z|X⟧', () => {
    expect(tachNT('²³₁₁Na')).toEqual([{ a: '23', z: '11', x: 'Na' }]);
    expect(tachNT('Ví dụ ²³₁₁Na và ³⁷₁₇Cl.')).toEqual([
      'Ví dụ ',
      { a: '23', z: '11', x: 'Na' },
      ' và ',
      { a: '37', z: '17', x: 'Cl' },
      '.',
    ]);
    expect(tachNT('⟦A|Z|X⟧')).toEqual([{ a: 'A', z: 'Z', x: 'X' }]);
  });

  it('không nhận nhầm SO₄²⁻, 10⁻²³, x₁² thành kí hiệu nguyên tử', () => {
    expect(tachNT('SO₄²⁻')).toEqual(['SO₄²⁻']);
    expect(tachNT('10⁻²³')).toEqual(['10⁻²³']);
    expect(tachNT('x₁²')).toEqual(['x₁²']);
    expect(tachNT('Trong SO₄²⁻ có 1,6605 × 10⁻²⁴ g và x₁² = 4')).toEqual([
      'Trong SO₄²⁻ có 1,6605 × 10⁻²⁴ g và x₁² = 4',
    ]);
  });

  it('veThe và chuCongThuc cho thẻ Kí hiệu nguyên tử bài 2 lớp 10 hiển thị .nt và không lộ dấu ⟦ ⟧', () => {
    const b2 = KHO_DATA.find((b) => b.id === 'k10_b2');
    expect(b2).toBeTruthy();
    const card = b2.congThuc.find((c) => c.ten === 'Kí hiệu nguyên tử');
    expect(card).toBeTruthy();
    const html = veThe(card);
    expect(html).toContain('class="nt"');
    expect(html).toContain('<i>A</i>');
    expect(html).toContain('<i>Z</i>');
    expect(html).not.toContain('⟦');
    expect(html).not.toContain('⟧');

    const plain = chuCongThuc(card);
    expect(plain).not.toContain('⟦');
    expect(plain).not.toContain('⟧');
    expect(chuThuong('⟦A|Z|X⟧')).toBe('kí hiệu nguyên tử X, số khối A, số hiệu Z');
    expect(veDong('Ví dụ ²³₁₁Na')).toContain(veNT({ a: '23', z: '11', x: 'Na' }));
  });

  it('ChemText dựng kí hiệu nguyên tử bằng .nt và keepInlineIsotope giữ dạng ²³₁₁Na không lộ ⟦ ⟧', () => {
    const { container } = render(<ChemText text="Cho đồng vị ³²₁₆S và ³⁷₁₇Cl trong SO₄²⁻" />);
    const nts = container.querySelectorAll('.nt');
    expect(nts.length).toBe(2);
    expect(nts[0].getAttribute('aria-label')).toBe('S, số khối 32, số hiệu 16');
    expect(nts[1].getAttribute('aria-label')).toBe('Cl, số khối 37, số hiệu 17');
    expect(container.textContent).toContain('SO₄²⁻');

    const { container: inlineContainer } = render(
      <ChemText keepInlineIsotope text="Câu ²³₁₁Na và ⟦A|Z|X⟧ với C_M" />,
    );
    expect(inlineContainer.querySelectorAll('.nt').length).toBe(0);
    expect(inlineContainer.textContent).toContain('²³₁₁Na');
    expect(inlineContainer.textContent).not.toContain('⟦');
    expect(inlineContainer.textContent).not.toContain('⟧');
    expect(inlineContainer.querySelector('sub')?.textContent).toBe('M');
  });

  it('HinhDongViSvg xếp A và Z thẳng cột bằng hai <text> riêng với cỡ chữ >= 11px', () => {
    const { container } = render(<HinhDongViSvg />);
    const groups = container.querySelectorAll('g[aria-label*="số khối"]');
    expect(groups.length).toBe(3);
    groups.forEach((g) => {
      const texts = Array.from(g.querySelectorAll('text'));
      expect(texts.length).toBe(3);
      const [tA, tZ, tSym] = texts;
      expect(tA.getAttribute('x')).toBe(tZ.getAttribute('x'));
      expect(Number(tA.getAttribute('y'))).toBeLessThan(Number(tZ.getAttribute('y')));
      expect(Number(tA.getAttribute('font-size'))).toBeGreaterThanOrEqual(11);
      expect(Number(tZ.getAttribute('font-size'))).toBeGreaterThanOrEqual(11);
      expect(Number(tSym.getAttribute('x'))).toBeGreaterThan(Number(tA.getAttribute('x')));
    });
  });

  it('không file dữ liệu nào ngoài phần đề/lựa chọn của câu drl_10_33 còn đồng vị chỉ ghi A', () => {
    const dataDir = path.resolve(process.cwd(), 'src', 'data');
    const files = [];
    const walk = (d) => {
      for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, f.name);
        if (f.isDirectory()) walk(p);
        else if (/\.(js|jsx|json)$/.test(f.name) && !/lewisData|hinhMinhHoa|kiHieuNT/.test(f.name)) {
          files.push(p);
        }
      }
    };
    walk(dataDir);

    const MASS_ONLY_RE = /(?<![\p{L}0-9₀-₉)\]⁺⁻⁰¹²³⁴-⁹])([⁰¹²³⁴-⁹]+)([A-Z][a-z]?)(?![a-z])/gu;
    const leftover = [];

    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      const a = content.indexOf(
        'Trong tự nhiên, nguyên tố Cu gồm hai đồng vị ⁶³Cu và ⁶⁵Cu, có nguyên tử khối trung bình',
      );
      const b = a < 0 ? -1 : content.indexOf('stepByStepHint', a);

      for (const m of content.matchAll(MASS_ONLY_RE)) {
        if (a >= 0 && m.index >= a && m.index < b) continue;
        leftover.push(`${path.relative(process.cwd(), f)}: ${m[0]}`);
      }
    }

    expect(leftover).toEqual([]);
  });

  it('chuNT bỏ hoàn toàn dấu ⟦ ⟧ trong mọi dữ liệu kho.json và kho11.json', () => {
    const khoDir = path.resolve(process.cwd(), 'src', 'data', 'kho');
    for (const fname of ['kho.json', 'kho11.json']) {
      const list = JSON.parse(fs.readFileSync(path.join(khoDir, fname), 'utf8'));
      for (const bai of list) {
        for (const c of bai.congThuc || []) {
          const html = veThe(c);
          const plain = chuCongThuc(c);
          expect(html, `${bai.id}.${c.ten} html`).not.toContain('⟦');
          expect(html, `${bai.id}.${c.ten} html`).not.toContain('⟧');
          expect(plain, `${bai.id}.${c.ten} plain`).not.toContain('⟦');
          expect(plain, `${bai.id}.${c.ten} plain`).not.toContain('⟧');
        }
      }
    }
    expect(chuNT('abc')).toBe('abc');
  });
});
