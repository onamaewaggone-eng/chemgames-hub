import { describe, expect, it } from 'vitest';
import {
  ALL_DATA,
  CURRICULUM_TREE,
  DATA_GRADE_7,
  DATA_GRADE_8,
  DATA_GRADE_9,
  DATA_GRADE_10,
  DATA_GRADE_11,
  DATA_GRADE_12,
  DATA_NOMENCLATURE,
} from '../data';

describe('Lớp 9 – Phần 1: Danh mục Chương X, sửa dữ liệu cũ & không trùng ID toàn cục', () => {
  it('1.1 & 1.2 sửa tiêu đề k9_c7 và thêm chương k9_c10 (Bài 33–35) vào cuối lớp 9', () => {
    const chs = CURRICULUM_TREE[9].chapters;
    expect(chs.map((c) => c.id)).toEqual(['k9_c6', 'k9_c7', 'k9_c8', 'k9_c9', 'k9_c10']);
    const c7 = chs.find((c) => c.id === 'k9_c7');
    expect(c7.title).toBe('Hợp chất hữu cơ. Hydrocarbon và nguồn nhiên liệu');

    const c10 = chs.find((c) => c.id === 'k9_c10');
    expect(c10.label).toBe('Ch. X: Khai thác tài nguyên từ vỏ Trái Đất');
    expect(c10.lessons.map((l) => l.id)).toEqual(['k9_b33', 'k9_b34', 'k9_b35']);
  });

  it('1.3 gắn đúng lesson & chapterId cho drl_9_1..20 (giữ nguyên drl_9_3 cả chương)', () => {
    const byId = Object.fromEntries(DATA_GRADE_9.map((x) => [x.id, x]));
    expect(byId.drl_9_1.lesson).toBe('k9_b19');
    expect(byId.drl_9_2.lesson).toBe('k9_b19');
    expect(byId.drl_9_3.lesson).toBeUndefined();
    expect(byId.drl_9_4.lesson).toBe('k9_b30');
    expect(byId.drl_9_8.chapterId).toBe('k9_c10');
    expect(byId.drl_9_8.lesson).toBe('k9_b34');
    expect(byId.drl_9_9.chapterId).toBe('k9_c10');
    expect(byId.drl_9_9.lesson).toBe('k9_b33');
    expect(byId.drl_9_18.lesson).toBe('k9_b31');
    expect(byId.drl_9_20.lesson).toBe('k9_b32');
  });

  it('1.4 bỏ hoàn toàn 10 mục danh pháp cũ bị trùng ID ở grade9.js và kiểm tra ID không trùng toàn bộ ALL_DATA', () => {
    expect(DATA_GRADE_9.filter((x) => x.gameId === 'nomenclature')).toHaveLength(0);
    expect(DATA_NOMENCLATURE.filter((x) => x.grade === 9)).toHaveLength(22);

    // Kiểm tra toàn bộ ALL_DATA không có bất kỳ ID trùng nào
    const allIds = ALL_DATA.map((x) => x.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    // Kiểm tra cả DATA_GRADE_7..12 không chứa ID trùng với nhau (trừ các mục nomenclature cũ ở lớp 8/10/11/12 nếu vốn đã có trước đó)
    const nonNomIds = [
      ...DATA_GRADE_7,
      ...DATA_GRADE_8.filter((x) => x.gameId !== 'nomenclature'),
      ...DATA_GRADE_9,
      ...DATA_GRADE_10.filter((x) => x.gameId !== 'nomenclature'),
      ...DATA_GRADE_11.filter((x) => x.gameId !== 'nomenclature'),
      ...DATA_GRADE_12.filter((x) => x.gameId !== 'nomenclature'),
    ].map((x) => x.id);
    expect(new Set(nonNomIds).size).toBe(nonNomIds.length);
  });
});
