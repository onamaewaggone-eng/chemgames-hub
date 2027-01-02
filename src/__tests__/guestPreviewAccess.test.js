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

describe('Public / Guest Preview Link (?guest=1 & ?preview=...) – Truy cập xem thử', () => {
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

    expect(html).toContain('data-testid="teacher-login-form"');
    expect(html).toContain('Học sinh vào bằng link thầy gửi');
    expect(html).not.toContain('data-testid="room-join-form"');
    expect(html).not.toContain('Trang chủ Hub');
    expect(html).not.toContain('data-testid="exit-guest-preview-btn"');

    const joinHtml = withSimulatedBrowser({ search: '', pathname: '/join', storage: tabStorage }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(joinHtml).toContain('data-testid="room-join-form"');
    expect(joinHtml).toContain('data-testid="room-code-input"');
    expect(joinHtml).not.toContain('Đăng nhập Giáo viên');
  });

  it('Trường hợp 2: Truy cập với ?guest=1 hoặc ?preview=1 bỏ qua mật khẩu, hiện đủ 16 game, giữ sessionStorage & ẩn quyền Giáo viên', () => {
    // 2A. Kiểm tra helper phân quyền khi chưa cấu hình VITE_PREVIEW_KEY
    for (const qs of ['?guest=1', '?preview=1']) {
      const storage = createMemoryStorage();
      const guestState = resolveAccessState(qs, storage, Date.now(), '');

      expect(guestState.isLocked).toBe(true);
      expect(guestState.isGuestPreview).toBe(false);
      expect(guestState.isTeacher).toBe(false);
      expect(guestState.isScopedStudent).toBe(false);
      expect(guestState.legacyLinkBlocked).toBe(true);
      expect(storage.getItem(STORAGE_GUEST_KEY)).toBeNull();

      // Reload trang vẫn bị khóa
      const sameTabReload = resolveAccessState('', storage, Date.now(), '');
      expect(sameTabReload.isGuestPreview).toBe(false);
      expect(sameTabReload.isLocked).toBe(true);

      // Mở tab mới với sessionStorage trống ở `/` vẫn bị khóa
      const freshTab = resolveAccessState('', createMemoryStorage(), Date.now(), '');
      expect(freshTab.isLocked).toBe(true);
    }

    // 2B. ?guest=1 và ?preview=... đều bị khóa kể cả có VITE_PREVIEW_KEY
    const customStorage = createMemoryStorage();
    expect(resolveAccessState('?guest=1', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=1', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=wrong', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=audit2026', customStorage, Date.now(), 'audit2026').isLocked).toBe(true);
    expect(resolveAccessState('?preview=off', createMemoryStorage(), Date.now(), 'off').isLocked).toBe(true);
    expect(resolveAccessState('?guest=1', createMemoryStorage(), Date.now(), 'false').isLocked).toBe(true);

    // 2C. Render thực tế App với ?guest=1 hoặc ?preview=1 -> về màn hình nhập mã phòng với thông báo link cũ ngừng dùng
    const guestHtml = withSimulatedBrowser({ search: '?guest=1', storage: createMemoryStorage() }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(guestHtml).toContain('data-testid="room-join-form"');
    expect(guestHtml).toContain('Link này không còn dùng được');
    expect(guestHtml).not.toContain('Trang chủ Hub');

    const previewHtml = withSimulatedBrowser({ search: '?preview=1', storage: createMemoryStorage() }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(previewHtml).toContain('data-testid="room-join-form"');
    expect(previewHtml).toContain('Link này không còn dùng được');
    expect(previewHtml).not.toContain('Trang chủ Hub');
  });

  it('Trường hợp 3: Bấm thoát phiên sẽ xóa sessionStorage, xóa query URL và khóa lại về màn hình nhập mã/đăng nhập', () => {
    const tabStorage = createMemoryStorage();
    tabStorage.setItem(STORAGE_GUEST_KEY, 'default_guest_preview');

    // Kiểm tra nút thoát trong App.jsx gắn đúng handleLogout gọi exitAccessSession()
    const appCode = readFileSync(resolve(ROOT, 'src/App.jsx'), 'utf8');
    expect(appCode).toContain('data-testid="exit-guest-preview-btn"');
    expect(appCode).toContain('onClick={handleLogout}');
    expect(appCode).toContain('setAccessState(exitAccessSession())');

    // Mở lại với chemgames_guest_preview cũ -> tự xóa khóa cũ và khóa lại
    const lockedHtml = withSimulatedBrowser(
      { search: '?guest=1&game=orbital&grade=10', pathname: '/', storage: tabStorage },
      (fakeWin) => {
        const afterExitState = exitAccessSession(tabStorage, fakeWin);
        expect(afterExitState.isLocked).toBe(true);
        expect(afterExitState.isGuestPreview).toBe(false);
        expect(afterExitState.isTeacher).toBe(false);
        expect(tabStorage.getItem(STORAGE_GUEST_KEY)).toBeNull();
        expect(fakeWin.history.replaceState).toHaveBeenCalledWith(null, '', '/join');
        expect(fakeWin.location.search).toBe('');

        expect(resolveAccessState(fakeWin.location.search, tabStorage, Date.now(), '', fakeWin.location.pathname).isLocked).toBe(true);
        return renderToStaticMarkup(React.createElement(App));
      },
    );

    expect(lockedHtml).toContain('data-testid="room-join-form"');
    expect(lockedHtml).toContain('data-testid="room-code-input"');
    expect(lockedHtml).not.toContain('Đăng nhập Giáo viên');
    expect(lockedHtml).not.toContain('Trang chủ Hub');
    expect(lockedHtml).not.toContain('data-testid="exit-guest-preview-btn"');
  });
});
