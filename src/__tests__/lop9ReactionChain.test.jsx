// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import {
  DATA_REACTION_CHAIN_GRADE_9,
  buildChainTrayCards,
  evaluateChainSlots,
} from '../data/reactionChainData';
import ReactionChainGame from '../components/games/ReactionChainGame';

afterEach(() => cleanup());

describe('Lớp 9 — Phần 4: Trò Chuỗi chuyển hóa (reaction_chain)', () => {
  it('4.7a mọi phương trình trong 12 chuỗi có chất trước ở vế trái và chất sau ở vế phải; thẻ nhiễu không trùng chất trong chuỗi', () => {
    expect(DATA_REACTION_CHAIN_GRADE_9).toHaveLength(12);
    for (const ch of DATA_REACTION_CHAIN_GRADE_9) {
      expect(ch.arrows).toHaveLength(ch.substances.length - 1);

      // Thẻ nhiễu không trùng chất trong chuỗi
      const subSet = new Set(ch.substances);
      for (const dist of ch.distractors) {
        expect(subSet.has(dist), `Thẻ nhiễu ${dist} trùng trong ${ch.id}`).toBe(false);
      }

      // Mỗi phương trình có chất trước ở vế trái và chất sau ở vế phải
      for (let i = 0; i < ch.arrows.length; i += 1) {
        const [lhs = '', rhs = ''] = ch.arrows[i].equation.split('→');
        expect(lhs, `${ch.id} mũi tên ${i + 1} thiếu chất trước ${ch.substances[i]}`).toContain(ch.substances[i]);
        expect(rhs, `${ch.id} mũi tên ${i + 1} thiếu chất sau ${ch.substances[i + 1]}`).toContain(ch.substances[i + 1]);
      }
    }
  });

  it('4.7b hai thẻ CuO của ch_9_02 đổi chỗ được cho nhau và đều chấm hoàn thành', () => {
    const ch2 = DATA_REACTION_CHAIN_GRADE_9.find((c) => c.id === 'ch_9_02');
    const cards = buildChainTrayCards(ch2);
    const cardById = Object.fromEntries(cards.map((c) => [c.id, c]));
    const cuoCards = cards.filter((c) => c.formula === 'CuO');
    expect(cuoCards).toHaveLength(2);
    const cuso4 = cards.find((c) => c.formula === 'CuSO₄');
    const cuoh2 = cards.find((c) => c.formula === 'Cu(OH)₂');

    // Thứ tự 1: cuoCards[0] ở ô 1, cuoCards[1] ở ô 4
    const r1 = evaluateChainSlots(
      ch2,
      { 1: cuoCards[0].id, 2: cuso4.id, 3: cuoh2.id, 4: cuoCards[1].id },
      cardById,
    );
    expect(r1.allCorrect).toBe(true);

    // Thứ tự 2 (đổi chỗ 2 thẻ CuO): cuoCards[1] ở ô 1, cuoCards[0] ở ô 4
    const r2 = evaluateChainSlots(
      ch2,
      { 1: cuoCards[1].id, 2: cuso4.id, 3: cuoh2.id, 4: cuoCards[0].id },
      cardById,
    );
    expect(r2.allCorrect).toBe(true);
  });

  it('4.7c kéo/chọn đúng hết các ô trên ReactionChainGame (ch_9_10) ra trạng thái hoàn thành và hiện đủ phương trình', () => {
    const ch10 = DATA_REACTION_CHAIN_GRADE_9.find((c) => c.id === 'ch_9_10');
    const { container, getByTestId } = render(
      <ReactionChainGame items={[ch10]} gradeFilter="9" soundEnabled={false} />,
    );
    expect(getByTestId('reaction-chain-game')).toBeTruthy();

    // Đặt C₂H₄ vào ô 1 và (–CH₂–CH₂–)ₙ vào ô 2
    const c2h4Card = container.querySelector('[data-formula="C₂H₄"]');
    const peCard = container.querySelector('[data-formula="(–CH₂–CH₂–)ₙ"]');
    expect(c2h4Card).toBeTruthy();
    expect(peCard).toBeTruthy();

    // Bấm thẻ tự điền vào ô trống đầu tiên; bấm ô đã điền trả về khay
    fireEvent.click(c2h4Card);
    expect(getByTestId('chain-slot-1').textContent).toContain('C₂H₄');
    fireEvent.click(getByTestId('chain-slot-1'));
    expect(getByTestId('chain-slot-1').textContent).not.toContain('C₂H₄');

    // Điền lại cả 2 ô bằng 1 click mỗi thẻ rồi bấm Kiểm tra
    fireEvent.click(container.querySelector('[data-formula="C₂H₄"]'));
    fireEvent.click(container.querySelector('[data-formula="(–CH₂–CH₂–)ₙ"]'));
    fireEvent.click(getByTestId('chain-check-btn'));

    const panel = getByTestId('chain-completed-panel');
    expect(panel.textContent).toContain('Ethylene thành nhựa');
    expect(panel.textContent).toContain('nC₂H₄ → (–CH₂–CH₂–)ₙ');
  });
});
