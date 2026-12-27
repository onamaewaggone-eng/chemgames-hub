/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import ChemText from '../components/shared/ChemText';
import { Button, OptionButton, FeedbackBanner } from '../components/shared/UiKit';
import QuickCustomQuestionBar from '../components/shared/QuickCustomQuestionBar';
import { SearchableQuestionSelect } from '../components/SharedUI';
import { DESIGN_COLORS } from '../config/designTokens';

afterEach(() => {
  cleanup();
});

describe('Phần 1 — Đồng bộ màu sắc, cỡ chữ & hiển thị công thức', () => {
  it('1.1 Khai báo đủ bộ biến màu & cỡ chữ chuẩn trong index.css và designTokens.js', () => {
    const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
    expect(css).toContain('--color-bg-page: #F4F6F9');
    expect(css).toContain('--color-bg-card: #FFFFFF');
    expect(css).toContain('--color-text-primary: #1B263B');
    expect(css).toContain('--color-text-secondary: #475569');
    expect(css).toContain('--color-action-primary: #C93C1B');
    expect(css).toContain('--color-ok: #047857');
    expect(css).toContain('--color-ok-bg: #ECFDF5');
    expect(css).toContain('--color-bad: #B91C1C');
    expect(css).toContain('--color-bad-bg: #FEF2F2');
    expect(css).toContain('--color-hint: #92400E');
    expect(css).toContain('--color-hint-bg: #FFFBEB');
    expect(css).toContain('--color-theory: #1D4ED8');
    expect(css).toContain('--color-theory-bg: #EFF6FF');
    expect(css).toContain('--text-xs: 0.8125rem');
    expect(css).toContain('.chem-question-text');
    expect(css).toContain('.chem-option-text');
    expect(css).toContain('.chem-explanation-text');
    expect(css).toContain('.chem-presentation-question');
    expect(css).toContain('.chem-presentation-answer');
    expect(DESIGN_COLORS.actionPrimary).toBe('#C93C1B');
  });

  it('1.2 ChemText chuyển Δ_fH, Δ_rH, E_a, E_b, C_M, V_m sang thẻ <sub> lúc hiển thị', () => {
    const { container } = render(
      <ChemText text="Tính Δ_fH, Δ_rH, E_a, E_b, C_M và V_m ở đkc" />,
    );
    const subs = Array.from(container.querySelectorAll('sub')).map((s) => s.textContent);
    expect(subs).toEqual(['f', 'r', 'a', 'b', 'M', 'm']);
    expect(container.textContent).not.toContain('Δ_fH');
    expect(container.textContent).not.toContain('E_a');
    expect(container.textContent).not.toContain('E_b');
    expect(container.textContent).not.toContain('C_M');
    expect(container.textContent).not.toContain('V_m');
  });

  it('1.2 Nút Tạo câu tự do bỏ dấu cộng lặp, và SearchableQuestionSelect ẩn [L10] khi chỉ lọc lớp 10', () => {
    const { getByTestId } = render(
      <QuickCustomQuestionBar gameId="drill" gameTitle="Trọng tâm" isTeacher={true} />,
    );
    const btnText = getByTestId('quick-custom-open-btn').textContent;
    expect(btnText).toContain('Tạo câu tự do');
    expect(btnText).not.toContain('➕');

    const g10Items = [
      { id: 'q1', grade: 10, title: 'Câu 1 lớp 10' },
      { id: 'q2', grade: 10, title: 'Câu 2 lớp 10' },
    ];
    const { getByTestId: getSel } = render(
      <SearchableQuestionSelect items={g10Items} currentIndex={0} onSelectIndex={() => {}} />,
    );
    expect(getSel('searchable-question-select-trigger').textContent).not.toContain('[L10]');

    cleanup();
    const mixedItems = [
      { id: 'q1', grade: 10, title: 'Câu lớp 10' },
      { id: 'q2', grade: 11, title: 'Câu lớp 11' },
    ];
    const { getByTestId: getMixed } = render(
      <SearchableQuestionSelect items={mixedItems} currentIndex={0} onSelectIndex={() => {}} />,
    );
    expect(getMixed('searchable-question-select-trigger').textContent).toContain('[L10]');
  });

  it('1.1 & 1.2 Shared Button, OptionButton, FeedbackBanner dùng đúng token màu & chiều cao', () => {
    const { container } = render(
      <div>
        <Button variant="primary" size="md">Nộp bài</Button>
        <OptionButton letter="A" label="Δ_fH = 0" selected={true} onClick={() => {}} />
        <FeedbackBanner tone="ok" title="✓ Đúng" />
        <FeedbackBanner tone="bad" title="✗ Sai" />
      </div>,
    );
    expect(container.innerHTML).toContain('bg-[#C93C1B]');
    expect(container.innerHTML).toContain('min-h-[44px]');
    expect(container.innerHTML).toContain('bg-emerald-50');
    expect(container.innerHTML).toContain('text-[#047857]');
    expect(container.innerHTML).toContain('bg-red-50');
    expect(container.innerHTML).toContain('text-[#B91C1C]');
  });
});
