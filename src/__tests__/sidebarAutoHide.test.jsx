// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import App from '../App';

describe('Thanh bên trái tự ẩn (desktop >= lg)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    window.sessionStorage.clear();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1366 });
    window.history.replaceState({}, '', '/?teacher=1');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('1. Trang chủ chưa chọn lớp và chưa mở trò: hiện thanh bên như cũ, không có nút tự ẩn', () => {
    const { container } = render(<App />);
    const aside = container.querySelector('aside');
    expect(aside).toBeTruthy();
    expect(aside.className).toContain('sticky');
    expect(screen.queryByTestId('sidebar-hover-btn')).toBeNull();
  });

  it('2. Mở thẳng bằng link đã chọn lớp hoặc trò: ẩn thanh, hiện nút 44x44 góc trên trái và đầu trang chừa chỗ', () => {
    window.history.replaceState({}, '', '/?teacher=1&grade=10&game=drill');
    const { container } = render(<App />);
    expect(container.querySelector('aside')).toBeNull();

    const btn = screen.getByTestId('sidebar-hover-btn');
    expect(btn.getAttribute('aria-label')).toBe('Mở danh sách lớp và trò chơi');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.className).toContain('fixed');
    expect(btn.className).toContain('w-11');
    expect(btn.className).toContain('h-11');
    expect(btn.className).toContain('opacity-[0.45]');

    const header = container.querySelector('header');
    expect(header.className).toContain('lg:pl-16');
  });

  it('3. Rê chuột 120 ms mở thanh phủ fixed, rời 300 ms đóng; bấm ra ngoài và Esc đều đóng', () => {
    window.history.replaceState({}, '', '/?teacher=1&grade=10');
    const { container } = render(<App />);
    const btn = screen.getByTestId('sidebar-hover-btn');

    // Rê chuột chưa đủ 120 ms chưa mở
    fireEvent.mouseEnter(btn);
    act(() => { vi.advanceTimersByTime(100); });
    expect(container.querySelector('aside')).toBeNull();

    // Đủ 120 ms -> mở fixed đè lên nội dung
    act(() => { vi.advanceTimersByTime(25); });
    const aside = screen.getByTestId('desktop-sidebar-overlay');
    expect(aside.className).toContain('fixed');
    expect(btn.getAttribute('aria-expanded')).toBe('true');

    // Rời chuột sang ngoài -> chưa đủ 300 ms vẫn mở, đủ 300 ms thì đóng
    fireEvent.mouseLeave(btn);
    act(() => { vi.advanceTimersByTime(250); });
    expect(screen.queryByTestId('desktop-sidebar-overlay')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(60); });
    expect(screen.queryByTestId('desktop-sidebar-overlay')).toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('false');

    // Bấm để mở, bấm Esc -> đóng ngay
    fireEvent.click(btn);
    expect(screen.getByTestId('desktop-sidebar-overlay')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('desktop-sidebar-overlay')).toBeNull();

    // Bấm để mở, bấm ra ngoài -> đóng ngay
    fireEvent.click(btn);
    expect(screen.getByTestId('desktop-sidebar-overlay')).toBeTruthy();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByTestId('desktop-sidebar-overlay')).toBeNull();
  });

  it('4. Chọn lớp vẫn mở khi chuột trong thanh; chọn trò đóng ngay', () => {
    window.history.replaceState({}, '', '/?teacher=1&grade=10');
    render(<App />);
    const btn = screen.getByTestId('sidebar-hover-btn');

    fireEvent.click(btn);
    const aside = screen.getByTestId('desktop-sidebar-overlay');
    fireEvent.mouseEnter(aside);

    // Chọn lớp khác trong thanh -> vẫn mở
    const grade11Btn = Array.from(aside.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Lớp 11');
    expect(grade11Btn).toBeTruthy();
    fireEvent.click(grade11Btn);
    expect(screen.getByTestId('desktop-sidebar-overlay')).toBeTruthy();

    // Chọn trò trong thanh -> đóng ngay
    const drillBtn = Array.from(aside.querySelectorAll('button')).find((b) => b.textContent.includes('Trọng tâm'));
    expect(drillBtn).toBeTruthy();
    fireEvent.click(drillBtn);
    expect(screen.queryByTestId('desktop-sidebar-overlay')).toBeNull();
  });
});
