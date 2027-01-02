// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';
import QuanLyLop from '../components/QuanLyLop';
import {
  HOC_SINH_STORAGE_KEY,
  loadHocSinh,
  saveHocSinh,
  addHocSinh,
  updateHocSinh,
  removeHocSinh,
  recordHocSinhAssign,
  sortHocSinhByRecent,
  isDuplicateHocSinh,
  formatLanTruocLabel,
} from '../utils/hocSinh';
import {
  CLASSES_STORAGE_KEY,
  saveClasses,
  loadClasses,
  createUniqueTimedRoomCode,
  hideActiveRoom,
  loadAllUnexpiredRooms,
  saveActiveRooms,
} from '../utils/lopHoc';
import { readTimedCode } from '../utils/maPhongCoHan';

describe('PHẦN 2: Tab "1 kèm 1" và src/utils/hocSinh.js', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hocSinh.js: thêm, sửa, xóa, ghi lần trước, sắp xếp mới giao gần nhất lên đầu, báo lỗi khi storage lỗi', () => {
    const r1 = addHocSinh([], { ten: 'Nam', khoi: '10', matKhau: '1669' });
    const r2 = addHocSinh(r1.list, { ten: 'Minh', khoi: '10', matKhau: '2345' });
    expect(r2.list).toHaveLength(2);

    const saved = saveHocSinh(r2.list);
    expect(saved.saved).toBe(true);
    expect(loadHocSinh()).toHaveLength(2);

    const updated = updateHocSinh(r2.list, r1.item.id, { ten: 'Nam A', matKhau: '8888' });
    expect(updated.find((x) => x.id === r1.item.id).ten).toBe('Nam A');
    expect(updated.find((x) => x.id === r1.item.id).matKhau).toBe('8888');

    const withAssign = recordHocSinhAssign(updated, r1.item.id, {
      chuong: ['k10_c0', 'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'],
      kieuPhamVi: 'upto',
      gio: 12,
      ngayGiao: Date.UTC(2027, 0, 2, 3, 0, 0),
    });
    const sorted = sortHocSinhByRecent(withAssign);
    expect(sorted[0].id).toBe(r1.item.id);
    expect(formatLanTruocLabel('10', sorted[0].lanTruoc)).toMatch(/^Lần trước: đến chương 4, \d{2}\/\d{2}$/);
    expect(formatLanTruocLabel('10', sorted[1].lanTruoc)).toBe('Chưa giao bài');

    expect(isDuplicateHocSinh(withAssign, { ten: 'Nam A', khoi: '10', matKhau: '8888' })).toBe(true);
    expect(isDuplicateHocSinh(withAssign, { ten: 'Nam A', khoi: '11', matKhau: '8888' })).toBe(false);

    const removed = removeHocSinh(withAssign, r1.item.id);
    expect(removed).toHaveLength(1);

    // Giả lập localStorage lỗi ghi
    const brokenStorage = {
      getItem: () => null,
      setItem: () => { throw new Error('QuotaExceededError'); },
    };
    const failSave = saveHocSinh(removed, brokenStorage);
    expect(failSave.saved).toBe(false);
  });

  it('hai em khác nhau cùng phạm vi, cùng hạn luôn ra hai mã phòng khác nhau (kể cả khi phòng trước đã ẩn và vượt 8 turn)', () => {
    const now = Date.UTC(2027, 0, 2, 3, 0, 0);
    const createdCodes = new Set();
    const rooms = [];

    // Tạo 10 em khác nhau cùng Lớp 10, chương 1..4, 12 giờ -> phải ra 10 mã khác nhau và đều còn hạn
    for (let i = 0; i < 10; i += 1) {
      const ownerKey = `hs:em_${i}`;
      const c = createUniqueTimedRoomCode({
        grade: '10',
        chapterIds: ['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'],
        gameId: 'home',
        hours: 12,
        needPin: true,
        ownerKey,
        startTurn: 0,
        now,
        existingRooms: rooms,
      });
      expect(createdCodes.has(c.code)).toBe(false);
      createdCodes.add(c.code);
      const parsed = readTimedCode(c.code, now);
      expect(parsed.ok).toBe(true);
      rooms.push({ version: 2, code: c.code, ownerKey, needPin: true, expiresAt: c.expiresAt, hidden: i === 0 });
    }

    // Kiểm tra ẩn phòng vẫn giữ bản ghi để chống trùng
    saveActiveRooms([rooms[0]], now);
    const visibleAfterHide = hideActiveRoom(rooms[0].code, now);
    expect(visibleAfterHide).toHaveLength(0);
    expect(loadAllUnexpiredRooms(now)).toHaveLength(1);
    const nextForOther = createUniqueTimedRoomCode({
      grade: '10',
      chapterIds: ['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'],
      gameId: 'home',
      hours: 12,
      needPin: true,
      ownerKey: 'hs:em_other',
      startTurn: 0,
      now,
    });
    expect(nextForOther.code).not.toBe(rooms[0].code);
  });

  it('UI tab "1 kèm 1": mở mặc định, thêm/sửa/xóa/hoàn tác, lấy từ lớp không đổi lớp, tạo mã & copy tin, nhớ lần trước', async () => {
    const copiedTexts = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn(async (txt) => { copiedTexts.push(txt); }),
      },
    });

    // Chuẩn bị lớp cũ "Tối T3" có em "nam" mật khẩu 1669
    saveClasses([
      {
        id: 'lop_t3',
        name: 'Tối T3',
        grade: '10',
        students: [{ id: 'stu_nam', name: 'nam', pass: '1669' }],
      },
    ]);

    const view = render(<QuanLyLop initialGrade="10" gameId="balance" />);

    // 1. Mặc định mở tab "1 kèm 1"
    expect(view.getByTestId('room-panel-one-on-one')).toBeTruthy();

    // 2. Bấm "Lấy từ lớp" -> thêm "nam" -> tự mở khung giao bài của nam; lớp gốc không đổi
    fireEvent.click(view.getByTestId('one-on-one-import-toggle'));
    fireEvent.click(view.getByTestId('import-class-student-lop_t3-stu_nam'));
    const hsAfterImport = loadHocSinh();
    expect(hsAfterImport).toHaveLength(1);
    expect(hsAfterImport[0].ten).toBe('nam');
    expect(hsAfterImport[0].khoi).toBe('10');
    expect(hsAfterImport[0].matKhau).toBe('1669');
    expect(view.getByTestId(`one-on-one-assign-panel-${hsAfterImport[0].id}`)).toBeTruthy();
    // Kiểm tra lớp "Tối T3" không đổi
    const classesNow = loadClasses();
    expect(classesNow).toHaveLength(1);
    expect(classesNow[0].students).toHaveLength(1);
    expect(classesNow[0].students[0].pass).toBe('1669');

    // Mở lại "Lấy từ lớp" -> em "nam" đã có nên ghi "Đã có" và bị khóa
    fireEvent.click(view.getByTestId('one-on-one-import-toggle'));
    const dupBtn = view.getByTestId('import-class-student-lop_t3-stu_nam');
    expect(dupBtn.disabled).toBe(true);
    expect(dupBtn.textContent).toContain('Đã có');

    // 3. Chọn chương 4 -> bấm "Tạo mã và copy tin"
    fireEvent.click(view.getByTestId('one-on-one-ch-k10_c4'));
    fireEvent.click(view.getByTestId(`one-on-one-create-copy-${hsAfterImport[0].id}`));

    await waitFor(() => {
      expect(copiedTexts.length).toBe(1);
    });
    const msgNam = copiedTexts[0];
    expect(msgNam).toContain('Xin chào nam');
    expect(msgNam).toContain('Mật khẩu: 1669');
    expect(msgNam).toContain('chương 1 đến 4');
    // Link không chứa mã phòng hay mật khẩu
    const urlLine = msgNam.split('\n').find((l) => l.startsWith('Link vào bài:')) || '';
    const codeNam = view.getByTestId(`one-on-one-code-${hsAfterImport[0].id}`).textContent.replace(/[^A-Z0-9]/gi, '');
    expect(urlLine).toContain('/join');
    expect(urlLine).not.toContain(codeNam);
    expect(urlLine).not.toContain('1669');
    expect(view.getByTestId(`one-on-one-result-${hsAfterImport[0].id}`).textContent).toContain('Đã copy, thầy dán gửi cho nam');

    // 4. Thêm nhanh em thứ 2 bằng Enter, giao cùng chương 4, cùng hạn 12 giờ -> mã khác mã của nam
    fireEvent.change(view.getByTestId('one-on-one-name-input'), { target: { value: 'Minh' } });
    fireEvent.submit(view.getByTestId('one-on-one-name-input').closest('form'));
    const hs2 = loadHocSinh().find((x) => x.ten === 'Minh');
    expect(hs2).toBeTruthy();
    fireEvent.click(view.getByTestId('one-on-one-ch-k10_c4'));
    fireEvent.click(view.getByTestId(`one-on-one-create-copy-${hs2.id}`));

    await waitFor(() => {
      expect(copiedTexts.length).toBe(2);
    });
    const codeMinh = view.getByTestId(`one-on-one-code-${hs2.id}`).textContent.replace(/[^A-Z0-9]/gi, '');
    expect(codeMinh).not.toBe(codeNam);

    // 5. Sửa em Minh -> xóa -> hoàn tác
    fireEvent.click(view.getByTestId(`one-on-one-edit-btn-${hs2.id}`));
    fireEvent.change(view.getByTestId(`one-on-one-edit-name-${hs2.id}`), { target: { value: 'Minh Anh' } });
    fireEvent.click(view.getByTestId(`one-on-one-save-edit-${hs2.id}`));
    expect(loadHocSinh().find((x) => x.id === hs2.id).ten).toBe('Minh Anh');

    fireEvent.click(view.getByTestId(`one-on-one-edit-btn-${hs2.id}`));
    fireEvent.click(view.getByTestId(`one-on-one-delete-btn-${hs2.id}`));
    fireEvent.click(view.getByTestId(`one-on-one-confirm-delete-${hs2.id}`));
    expect(loadHocSinh().find((x) => x.id === hs2.id)).toBeUndefined();

    fireEvent.click(view.getByTestId('one-on-one-undo-btn'));
    expect(loadHocSinh().find((x) => x.id === hs2.id)?.ten).toBe('Minh Anh');

    // 6. Kiểm tra tab "Giao bài": nhãn trò tiếng Việt "Mở thẳng trò Cân bằng PT"
    fireEvent.click(view.getByTestId('room-tab-assign'));
    expect(view.getByTestId('room-gen-only-game-toggle').textContent).toContain('Mở thẳng trò Cân bằng PT');
    expect(view.getByTestId('room-gen-only-game-toggle').textContent).not.toContain('(balance)');

    // 7. Mở lại QuanLyLop: nhớ tab vừa chọn ("Giao bài"), quay lại "1 kèm 1" vẫn nhớ lần trước của nam
    cleanup();
    const view2 = render(<QuanLyLop initialGrade="10" gameId="balance" />);
    expect(view2.getByTestId('room-panel-assign')).toBeTruthy();
    fireEvent.click(view2.getByTestId('room-tab-one-on-one'));
    fireEvent.click(view2.getByTestId(`one-on-one-assign-btn-${hsAfterImport[0].id}`));
    expect(view2.getByTestId(`one-on-one-scope-preview-${hsAfterImport[0].id}`).textContent).toContain('chương 1 đến 4');
    expect(JSON.parse(localStorage.getItem(HOC_SINH_STORAGE_KEY))).toHaveLength(2);
    expect(JSON.parse(localStorage.getItem(CLASSES_STORAGE_KEY))).toHaveLength(1);
  });
});
