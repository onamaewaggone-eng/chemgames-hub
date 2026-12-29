import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ALL_DATA, GAMES } from '../data';
import SessionRecapModal, {
  recordSessionMistake,
  groupMistakesByTopic,
  formatRecapZaloComment,
} from '../components/SessionRecapModal';
import WorksheetPrintModal, { formatWorksheetQuestion } from '../components/WorksheetPrintModal';
import UserGuideModal from '../components/UserGuideModal';
import { StructureZoomModal } from '../components/shared/StructureView';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readText = (relPath) => readFileSync(resolve(ROOT, relPath), 'utf8');

const HAS_LATEX_RE = /\$[^$]+\$/;

describe('ChemGames Hub v5.0 – Đồng bộ phiên bản & giao diện', () => {
  it('đồng bộ version 5.0.0 trong package.json, index.html, App.jsx và AccessGate.jsx', () => {
    const pkg = JSON.parse(readText('package.json'));
    expect(pkg.version).toBe('5.0.0');

    const html = readText('index.html');
    expect(html).toContain('<title>ChemGames Hub — v5.0 (KNTT 7–12)</title>');

    const appSource = readText('src/App.jsx');
    const gateSource = readText('src/components/AccessGate.jsx');

    expect(appSource).toContain('v5.0 (Full KNTT 7–12)');
    expect(gateSource).toContain('v5.0 (Full KNTT 7–12)');
    expect(appSource).not.toMatch(/v4\.[59]/);
    expect(gateSource).not.toMatch(/v4\.[59]/);

    // Giữ nguyên các điểm gắn tính năng mới và bản quyền footer
    expect(appSource).toContain('teacher-recap-btn');
    expect(appSource).toContain('worksheet-print-btn');
    expect(appSource).toContain('open-user-guide-btn');
    expect(appSource).toContain('design by:');
    expect(appSource).toContain('CongTien99');
  });

  it('bổ sung biến màu thương hiệu, :focus-visible, .giam-chuyen-dong và @media print trong src/index.css', () => {
    const css = readText('src/index.css');
    expect(css).toContain('--color-brand-navy: #1B263B');
    expect(css).toContain('--color-brand-orange: #E84A27');
    expect(css).toContain('--color-brand-bg: #F4F6F9');
    expect(css).toContain('--color-brand-amber: #F59E0B');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('.giam-chuyen-dong');
    expect(css).not.toContain('prefers-reduced-motion');
    expect(css).not.toContain('0.01ms');
    expect(css).toContain('@media print');
    expect(css).toContain('#chem-worksheet-print-root');
  });

  it('tối ưu embed-example.html cho viewport mobile và quyền sandbox/fullscreen/clipboard', () => {
    const embedHtml = readText('embed-example.html');
    expect(embedHtml).toContain('100dvh');
    expect(embedHtml).toContain('min-height: 600px');
    expect(embedHtml).toContain('sandbox=');
    expect(embedHtml).toContain('allow="fullscreen; clipboard-write; autoplay"');
  });

  it('tạo đầy đủ tài liệu HDSD.md ở thư mục gốc', () => {
    expect(existsSync(resolve(ROOT, 'HDSD.md'))).toBe(true);
    const guide = readText('HDSD.md');
    expect(guide).toContain('ChemGames Hub v5.0');
    expect(guide).toContain('VITE_ADMIN_USER');
    expect(guide).toContain('VITE_ADMIN_PASS');
    expect(guide).toContain('VITE_TEACHER_KEY');
    expect(guide).toContain('Chốt lỗi cuối buổi');
    expect(guide).toContain('Xuất phiếu bài tập');
  });
});

describe('ChemGames Hub v5.0 – Chốt lỗi cuối buổi (SessionRecapModal)', () => {
  it('chống trùng lặp theo itemId nhưng tăng biến đếm count và cập nhật timestamp/misconception', () => {
    let list = recordSessionMistake([], {
      itemId: 'drill_10_1',
      gameId: 'drill',
      gameTitle: 'Bắn Tốc Độ 15s',
      grade: 10,
      topicName: 'Cấu tạo nguyên tử',
      questionLabel: 'Cấu hình electron Cr (Z = 24)',
      misconception: 'Quên bão hòa nửa phân lớp 3d⁵4s¹ thay vì 3d⁴4s²',
      timestamp: 1000,
    });
    expect(list).toHaveLength(1);
    expect(list[0].count).toBe(1);

    list = recordSessionMistake(list, {
      itemId: 'drill_10_1',
      gameId: 'drill',
      gameTitle: 'Bắn Tốc Độ 15s',
      grade: 10,
      topicName: 'Cấu tạo nguyên tử',
      questionLabel: 'Cấu hình electron Cr (Z = 24)',
      misconception: 'Quên bão hòa nửa phân lớp 3d⁵4s¹ thay vì 3d⁴4s²',
      timestamp: 2000,
    });
    expect(list).toHaveLength(1);
    expect(list[0].count).toBe(2);
    expect(list[0].timestamp).toBe(2000);

    list = recordSessionMistake(list, {
      itemId: 'mole_10_1',
      gameId: 'mole',
      gameTitle: 'Tính Toán Hóa Học',
      grade: 10,
      topicName: 'Nhiệt hóa học',
      questionLabel: 'Tính ΔᵣH°₂₉₈ theo ΔfH°₂₉₈',
      misconception: 'Tính ngược dấu: Chất đầu trừ Sản phẩm',
      timestamp: 3000,
    });
    expect(list).toHaveLength(2);
  });

  it('gom nhóm theo chủ đề sắp xếp giảm dần và tạo nhận xét Zalo chuẩn Unicode', () => {
    const mistakes = [
      {
        itemId: 'm1',
        gameId: 'drill',
        gameTitle: 'Bắn Tốc Độ 15s',
        grade: 10,
        topicName: 'Cấu tạo nguyên tử',
        questionLabel: 'Cấu hình Cr',
        misconception: 'Quên hiệu ứng 3d⁵4s¹',
        count: 3,
      },
      {
        itemId: 'm2',
        gameId: 'mole',
        gameTitle: 'Tính Toán Hóa Học',
        grade: 10,
        topicName: 'Nhiệt hóa học',
        questionLabel: 'Tính ΔᵣH°₂₉₈',
        misconception: 'Nhầm công thức ΣΔfH°(sp) − ΣΔfH°(cđ)',
        count: 1,
      },
    ];

    const groups = groupMistakesByTopic(mistakes);
    expect(groups).toHaveLength(2);
    expect(groups[0].topicName).toBe('Cấu tạo nguyên tử');
    expect(groups[0].totalWrongCount).toBe(3);

    const zaloEmpty = formatRecapZaloComment([]);
    expect(zaloEmpty).toContain('[ChemGames Hub v5.0]');

    const zaloFilled = formatRecapZaloComment(mistakes);
    expect(zaloFilled).toContain('[ChemGames Hub v5.0]');
    expect(zaloFilled).toContain('Cấu tạo nguyên tử');
    expect(zaloFilled).toContain('sai 3 lần');
    expect(zaloFilled).toContain('Nhắc nhở: Quên hiệu ứng 3d⁵4s¹');
    expect(zaloFilled).not.toMatch(HAS_LATEX_RE);
  });

  it('render SessionRecapModal đúng role="dialog", aria-modal="true" cho trạng thái rỗng và có dữ liệu', () => {
    const closed = renderToStaticMarkup(
      React.createElement(SessionRecapModal, { open: false, onClose: () => {}, mistakes: [] }),
    );
    expect(closed).toBe('');

    const emptyHtml = renderToStaticMarkup(
      React.createElement(SessionRecapModal, { open: true, onClose: () => {}, mistakes: [] }),
    );
    expect(emptyHtml).toContain('role="dialog"');
    expect(emptyHtml).toContain('aria-modal="true"');
    expect(emptyHtml).toContain('data-testid="session-recap-modal"');
    expect(emptyHtml).toContain('data-testid="copy-recap-zalo-btn"');

    const populatedHtml = renderToStaticMarkup(
      React.createElement(SessionRecapModal, {
        open: true,
        onClose: () => {},
        mistakes: [
          {
            itemId: 'test_1',
            gameId: 'electro_eq',
            gameTitle: 'Cân bằng & Điện hóa',
            grade: 11,
            topicName: 'Nguyên lý Le Chatelier',
            questionLabel: 'Thêm xúc tác vào N₂ + 3H₂ ⇌ 2NH₃',
            misconception: 'Xúc tác KHÔNG làm chuyển dịch cân bằng.',
            count: 2,
          },
        ],
      }),
    );
    expect(populatedHtml).toContain('Nguyên lý Le Chatelier');
    expect(populatedHtml).toContain('Xúc tác KHÔNG làm chuyển dịch cân bằng.');
    expect(populatedHtml).toContain('2 lượt sai');
  });
});

describe('ChemGames Hub v5.0 – Xuất phiếu bài tập A4 (WorksheetPrintModal)', () => {
  it('formatWorksheetQuestion chuyển đổi sạch 100% học liệu hiện có mà không lỗi và không chứa LaTeX', () => {
    expect(ALL_DATA.length).toBeGreaterThanOrEqual(896);

    for (const item of ALL_DATA) {
      const formatted = formatWorksheetQuestion(item);
      expect(formatted.id).toBe(item.id);
      expect(typeof formatted.promptText).toBe('string');
      expect(formatted.promptText.trim().length).toBeGreaterThan(0);
      expect(formatted.promptText).not.toMatch(HAS_LATEX_RE);
      expect(formatted.answerText).not.toMatch(HAS_LATEX_RE);
      expect(formatted.explanationText).not.toMatch(HAS_LATEX_RE);
      for (const ch of formatted.choices) {
        expect(String(ch)).not.toMatch(HAS_LATEX_RE);
      }
    }
  });

  it('render WorksheetPrintModal đúng thuộc tính A11y và đầy đủ tùy chọn in phiếu', () => {
    const sampleItems = ALL_DATA.filter((x) => x.gameId === 'drill').slice(0, 5);
    const html = renderToStaticMarkup(
      React.createElement(WorksheetPrintModal, {
        open: true,
        onClose: () => {},
        items: sampleItems,
        gameTitle: 'Bắn Tốc Độ 15s',
        gradeLabel: 'Lớp 10',
      }),
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('PHIẾU BÀI TẬP HÓA HỌC');
    expect(html).toContain('Chừa dòng làm bài');
    expect(html).toContain('Kèm đáp án &amp; giải thích chi tiết');
    expect(html).toContain('5 câu');
    expect(html).toContain('10 câu');
    expect(html).toContain('15 câu');
    expect(html).toContain('Tất cả');
    expect(html).toContain('design by:');
    expect(html).toContain('CongTien99');
  });
});

describe('ChemGames Hub v5.0 – Hướng dẫn sử dụng (UserGuideModal) & A11y Modal', () => {
  it('hiển thị Tab Hướng dẫn Giáo viên chỉ khi isTeacher === true', () => {
    const teacherHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: true }),
    );
    expect(teacherHtml).toContain('role="dialog"');
    expect(teacherHtml).toContain('aria-modal="true"');
    expect(teacherHtml).toContain('data-testid="user-guide-modal"');
    expect(teacherHtml).toContain('data-testid="user-guide-tab-overview"');
    expect(teacherHtml).toContain('data-testid="user-guide-tab-teacher"');
    expect(teacherHtml).toContain('data-testid="user-guide-tab-student"');
    for (const g of GAMES) {
      expect(teacherHtml).toContain(g.title.replace(/&/g, '&amp;'));
    }

    const studentHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: false }),
    );
    expect(studentHtml).toContain('data-testid="user-guide-tab-overview"');
    expect(studentHtml).toContain('data-testid="user-guide-tab-student"');
    expect(studentHtml).not.toContain('data-testid="user-guide-tab-teacher"');
    expect(studentHtml).not.toContain('data-testid="guide-panel-teacher"');
  });

  it('StructureZoomModal hỗ trợ role="dialog", aria-modal="true" và aria-label cho nút icon', () => {
    const nomItem = ALL_DATA.find((x) => x.gameId === 'nomenclature');
    expect(nomItem).toBeDefined();

    const zoomHtml = renderToStaticMarkup(
      React.createElement(StructureZoomModal, {
        data: { item: nomItem, title: nomItem.formula, subtitle: nomItem.name },
        onClose: () => {},
        soundEnabled: false,
      }),
    );

    expect(zoomHtml).toContain('role="dialog"');
    expect(zoomHtml).toContain('aria-modal="true"');
    expect(zoomHtml).toContain('aria-label="Đóng cửa sổ phóng to công thức cấu tạo"');
    expect(zoomHtml).toContain('aria-label="Thu nhỏ công thức cấu tạo (-25%)"');
    expect(zoomHtml).toContain('aria-label="Phóng to công thức cấu tạo (+25%)"');
  });
});
