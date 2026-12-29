import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import App from '../App';
import { GAMES } from '../data';
import {
  resolveAccessState,
  exitAccessSession,
  STORAGE_GUEST_KEY,
} from '../utils/accessControl';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
    removeItem: (k) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
}

function withSimulatedBrowser({ search = '', pathname = '/', hash = '', storage = createMemoryStorage() }, fn) {
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWindow = globalThis.window;
  const replaceState = vi.fn((_state, _title, nextUrl) => {
    const parsed = new URL(nextUrl, 'https://chemgames.local');
    fakeWindow.location.pathname = parsed.pathname;
    fakeWindow.location.search = parsed.search;
    fakeWindow.location.hash = parsed.hash;
  });

  const fakeWindow = {
    location: {
      origin: 'https://chemgames.local',
      pathname,
      search,
      hash,
      href: `https://chemgames.local${pathname}${search}${hash}`,
    },
    sessionStorage: storage,
    history: {
      replaceState,
      pushState: vi.fn(),
    },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };

  globalThis.window = fakeWindow;
  try {
    return fn(fakeWindow);
  } finally {
    if (hadWindow) {
      globalThis.window = prevWindow;
    } else {
      delete globalThis.window;
    }
  }
}

describe('Public / Guest Preview Link (?guest=1 & ?preview=...) — Truy cập xem thử', () => {
  it('Trường hợp 1: Truy cập mặc định vào trang chủ (/) không có param vẫn bị chặn bởi màn hình mật khẩu', () => {
    const tabStorage = createMemoryStorage();
    const state = resolveAccessState('', tabStorage, Date.now(), '');

    expect(state.isLocked).toBe(true);
    expect(state.isTeacher).toBe(false);
    expect(state.isScopedStudent).toBe(false);
    expect(state.isGuestPreview).toBe(false);

    const html = withSimulatedBrowser({ search: '', storage: tabStorage }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));

    expect(html).toContain('Đăng nhập Giáo viên');
    expect(html).toContain('type="password"');
    expect(html).toContain('Đăng nhập hệ thống');
    expect(html).not.toContain('Trang chủ Hub');
    expect(html).not.toContain('data-testid="exit-guest-preview-btn"');
  });

  it('Trường hợp 2: Truy cập với ?guest=1 hoặc ?preview=1 bỏ qua mật khẩu, hiện đủ 16 game, giữ sessionStorage & ẩn quyền Giáo viên', () => {
    // 2A. Kiểm tra helper phân quyền khi chưa cấu hình VITE_PREVIEW_KEY
    for (const qs of ['?guest=1', '?preview=1']) {
      const storage = createMemoryStorage();
      const guestState = resolveAccessState(qs, storage, Date.now(), '');

      expect(guestState.isLocked).toBe(false);
      expect(guestState.isGuestPreview).toBe(true);
      expect(guestState.isTeacher).toBe(false);
      expect(guestState.isScopedStudent).toBe(false);
      expect(storage.getItem(STORAGE_GUEST_KEY)).toBeTruthy();

      // Reload trang trong cùng tab (mất query) vẫn giữ quyền xem thử qua sessionStorage
      const sameTabReload = resolveAccessState('', storage, Date.now(), '');
      expect(sameTabReload.isGuestPreview).toBe(true);
      expect(sameTabReload.isLocked).toBe(false);

      // Mở tab mới với sessionStorage trống ở `/` vẫn bị khóa mật khẩu
      const freshTab = resolveAccessState('', createMemoryStorage(), Date.now(), '');
      expect(freshTab.isLocked).toBe(true);
    }

    // 2B. Kiểm tra khóa tùy chọn VITE_PREVIEW_KEY
    const customStorage = createMemoryStorage();
    expect(resolveAccessState('?guest=1', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=1', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=wrong', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    const matchedCustom = resolveAccessState('?preview=audit2026', customStorage, Date.now(), 'audit2026');
    expect(matchedCustom.isLocked).toBe(false);
    expect(matchedCustom.isGuestPreview).toBe(true);

    // Tắt nhanh khi đặt VITE_PREVIEW_KEY=off/false
    expect(resolveAccessState('?preview=off', createMemoryStorage(), Date.now(), 'off').isLocked).toBe(true);
    expect(resolveAccessState('?guest=1', createMemoryStorage(), Date.now(), 'false').isLocked).toBe(true);

    // 2C. Render thực tế App ở chế độ ?guest=1 (kể cả khi thử chèn &teacher=1 vào URL)
    const storageForRender = createMemoryStorage();
    const guestHtml = withSimulatedBrowser({ search: '?guest=1&teacher=1', storage: storageForRender }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));

    // Vào thẳng Hub, không còn màn hình mật khẩu, không có modal/popup che giao diện
    expect(guestHtml).not.toContain('Đăng nhập Giáo viên');
    expect(guestHtml).toContain('Trang chủ Hub');
    expect(guestHtml).not.toContain('role="dialog"');

    // Hiển thị đầy đủ tất cả trò chơi (HTML escape & -> &amp;)
    expect(GAMES.length).toBeGreaterThanOrEqual(16);
    for (const g of GAMES) {
      expect(guestHtml).toContain(g.title.replaceAll('&', '&amp;'));
    }

    // Không bật teacherMode hay nút công cụ giáo viên
    expect(guestHtml).not.toContain('Chế độ GV:');
    expect(guestHtml).not.toContain('data-testid="teacher-recap-btn"');
    expect(guestHtml).not.toContain('data-testid="worksheet-print-btn"');
    expect(guestHtml).not.toContain('data-testid="copy-share-link-btn"');

    // Có nhãn gọn & nút Thoát chế độ xem thử / Khóa lại trên thanh điều hướng
    expect(guestHtml).toContain('data-testid="guest-preview-badge"');
    expect(guestHtml).toContain('data-testid="exit-guest-preview-btn"');
    expect(guestHtml).toContain('Thoát chế độ xem thử / Khóa lại');

    // Cũng kiểm tra ?preview=1 render thẳng Hub tương tự
    const previewHtml = withSimulatedBrowser({ search: '?preview=1', storage: createMemoryStorage() }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(previewHtml).toContain('Trang chủ Hub');
    expect(previewHtml).toContain('data-testid="exit-guest-preview-btn"');
  });

  it('Trường hợp 3: Bấm thoát chế độ xem thử sẽ xóa sessionStorage, xóa query URL và khóa lại về màn hình mật khẩu', () => {
    const tabStorage = createMemoryStorage();

    // Bước 1: Mở link ?guest=1 (đã vào Hub và lưu sessionStorage)
    const guestHtml = withSimulatedBrowser(
      { search: '?guest=1&game=orbital&grade=10', pathname: '/', storage: tabStorage },
      () => renderToStaticMarkup(React.createElement(App)),
    );
    expect(guestHtml).toContain('data-testid="exit-guest-preview-btn"');
    expect(tabStorage.getItem(STORAGE_GUEST_KEY)).toBeTruthy();

    // Kiểm tra nút thoát trong App.jsx gắn đúng handleLogout gọi exitAccessSession()
    const appCode = readFileSync(resolve(ROOT, 'src/App.jsx'), 'utf8');
    expect(appCode).toContain('data-testid="exit-guest-preview-btn"');
    expect(appCode).toContain('onClick={handleLogout}');
    expect(appCode).toContain('setAccessState(exitAccessSession())');

    // Không sử dụng localStorage trong accessControl.js
    const acCode = readFileSync(resolve(ROOT, 'src/utils/accessControl.js'), 'utf8');
    expect(acCode).not.toContain('localStorage');

    // Bước 2: Giả lập hành động bấm nút Thoát -> exitAccessSession xóa sessionStorage & query URL -> khóa lại
    const lockedHtml = withSimulatedBrowser(
      { search: '?guest=1&game=orbital&grade=10', pathname: '/', storage: tabStorage },
      (fakeWin) => {
        const afterExitState = exitAccessSession(tabStorage, fakeWin);
        expect(afterExitState.isLocked).toBe(true);
        expect(afterExitState.isGuestPreview).toBe(false);
        expect(afterExitState.isTeacher).toBe(false);
        expect(tabStorage.getItem(STORAGE_GUEST_KEY)).toBeNull();
        expect(fakeWin.history.replaceState).toHaveBeenCalledWith(null, '', '/');
        expect(fakeWin.location.search).toBe('');

        // Re-render / reload lại trang sau khi thoát phải quay về màn hình mật khẩu
        expect(resolveAccessState(fakeWin.location.search, tabStorage).isLocked).toBe(true);
        return renderToStaticMarkup(React.createElement(App));
      },
    );

    expect(lockedHtml).toContain('Đăng nhập Giáo viên');
    expect(lockedHtml).toContain('type="password"');
    expect(lockedHtml).not.toContain('Trang chủ Hub');
    expect(lockedHtml).not.toContain('data-testid="exit-guest-preview-btn"');
  });
});
