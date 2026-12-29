// @vitest-environment jsdom
import React, { Profiler } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, act, cleanup } from '@testing-library/react';
import { annotateCursor } from '../utils/annotateEngine';
import {
  applyAnnotateEvent,
  createAnnotateEvent,
  createInitialAnnotateState,
} from '../utils/annotateStore';
import { buildAnnotateSyncPacket } from '../utils/liveRoomSync';
import ChemAnnotateOverlay from '../components/ChemAnnotateOverlay';

let capturedLiveCallbacks = null;
vi.mock('../utils/liveRoomSync', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    createLiveRoomSession: vi.fn((opts) => {
      capturedLiveCallbacks = opts;
      return Promise.resolve({
        sendAnnotate: vi.fn(),
        sendNavigation: vi.fn(),
        sendChem3D: vi.fn(),
        sendReveal: vi.fn(),
        sendTimer: vi.fn(),
        close: vi.fn(),
      });
    }),
  };
});

import App from '../App';

describe('Phần 4.1 – Bút giảng bài mượt, hai lớp canvas, không render lại khi vẽ/nhận laser', () => {
  beforeEach(() => {
    capturedLiveCallbacks = null;
    cleanup();
  });

  it('(a) Nét có meta.w đi qua createAnnotateEvent, applyAnnotateEvent và buildAnnotateSyncPacket không đổi', () => {
    const pts = [
      [0.1, 0.2],
      [0.2, 0.25],
      [0.35, 0.4],
      [0.5, 0.45],
    ];
    const wArr = [92, 108, 76, 84];
    const evt = createAnnotateEvent({
      type: 'pen',
      questionId: 'drl_10_1',
      strokeId: 'stk_w_test',
      points: pts,
      color: '#DC2626',
      width: 5,
      author: 'teacher',
      meta: { w: wArr },
    });
    expect(evt.points).toHaveLength(4);
    expect(evt.meta?.w).toEqual(wArr);

    const state = applyAnnotateEvent(createInitialAnnotateState(), evt);
    const stored = state.strokesByQuestion.drl_10_1[0];
    expect(stored.points).toEqual(evt.points);
    expect(stored.meta?.w).toEqual(wArr);

    const pkt = buildAnnotateSyncPacket(evt, 'teacher');
    expect(pkt.event.points).toEqual(evt.points);
    expect(pkt.event.meta?.w).toEqual(wArr);
  });

  it('(b) 100 lần pointermove khi vẽ không làm ChemAnnotateOverlay render lại', () => {
    let renderCount = 0;
    const onRender = () => {
      renderCount += 1;
    };
    const emitted = [];
    const view = render(
      <Profiler id="overlay" onRender={onRender}>
        <ChemAnnotateOverlay
          questionId="lew_10_1"
          enabled={true}
          defaultTool="pen"
          onEmitStroke={(ev) => emitted.push(ev)}
        />
      </Profiler>,
    );

    const canvas = view.getByTestId('chem-annotate-canvas');
    const baselineRenders = renderCount;

    fireEvent.pointerDown(canvas, { pointerId: 1, button: 0, pointerType: 'mouse', clientX: 100, clientY: 100 });
    for (let i = 1; i <= 100; i += 1) {
      fireEvent.pointerMove(canvas, {
        pointerId: 1,
        pointerType: 'mouse',
        clientX: 100 + i * 3,
        clientY: 100 + Math.round(Math.sin(i / 8) * 30),
      });
    }

    // Trong suốt 100 lần di chuột đang vẽ, KHÔNG hề có lần render lại nào của Overlay
    expect(renderCount).toBe(baselineRenders);

    // Khi thả tay mới chốt nét đúng 1 lần
    fireEvent.pointerUp(canvas, { pointerId: 1, pointerType: 'mouse', clientX: 400, clientY: 100 });
    expect(emitted.filter((e) => e.type === 'pen')).toHaveLength(1);
    expect(Array.isArray(emitted[0].meta?.w)).toBe(true);
    expect(emitted[0].meta.w.length).toBe(emitted[0].points.length);
  });

  it('(c) Nhận 50 sự kiện laser theo mã phòng không làm App render lại', async () => {
    let appRenders = 0;
    const onRender = () => {
      appRenders += 1;
    };

    render(
      <Profiler id="app" onRender={onRender}>
        <App
          initialAccess={{
            role: 'student',
            isTeacher: false,
            isLocked: false,
            isRoomStudent: true,
            isScopedStudent: true,
            roomCode: 'WYN669',
            allowedGame: 'drill',
            lockedGrade: 10,
          }}
        />
      </Profiler>,
    );

    // Đợi App mount xong + kết nối phòng giả lập + lazy overlay ổn định
    await act(async () => {
      await new Promise((r) => setTimeout(r, 80));
    });
    expect(capturedLiveCallbacks).toBeTruthy();
    expect(typeof capturedLiveCallbacks.onAnnotateEvent).toBe('function');

    const beforeRenders = appRenders;
    await act(async () => {
      for (let i = 0; i < 50; i += 1) {
        capturedLiveCallbacks.onAnnotateEvent(
          createAnnotateEvent({
            type: 'laser',
            questionId: 'home',
            strokeId: 'hoverlaser_remote',
            points: [[0.1 + i * 0.01, 0.3 + i * 0.005]],
            color: '#E84A27',
            width: 6,
            author: 'teacher',
            meta: { laserRadius: 11, size: 'md', nx: 0.1 + i * 0.01, ny: 0.3 + i * 0.005, globalLaser: true },
          }),
        );
      }
    });

    expect(appRenders).toBe(beforeRenders);
  });

  it('(d) Hai sự kiện pen đến liền nhau qua kênh nhận trực tiếp đều còn nguyên, không ghi đè mất nét trước', () => {
    let remoteReceiver = null;
    const view = render(
      <ChemAnnotateOverlay
        questionId="drl_10_1"
        enabled={true}
        registerRemoteReceiver={(fn) => {
          remoteReceiver = fn;
        }}
      />,
    );
    expect(typeof remoteReceiver).toBe('function');

    const pen1 = createAnnotateEvent({
      type: 'pen',
      questionId: 'drl_10_1',
      strokeId: 'remote_pen_1',
      points: [[0.1, 0.1], [0.2, 0.2]],
      color: '#DC2626',
      width: 5,
      meta: { w: [90, 95] },
    });
    const pen2 = createAnnotateEvent({
      type: 'pen',
      questionId: 'drl_10_1',
      strokeId: 'remote_pen_2',
      points: [[0.3, 0.3], [0.5, 0.5]],
      color: '#2563EB',
      width: 5,
      meta: { w: [85, 100] },
    });

    act(() => {
      remoteReceiver(pen1);
      remoteReceiver(pen2);
    });

    expect(view.getByTestId('chem-annotate-toolbar').textContent).toContain('2 nét');
  });

  it('(e) Canvas không còn lớp cursor-crosshair, cursor-cell hay cursor-none và đặt style.cursor theo annotateCursor', () => {
    const view = render(<ChemAnnotateOverlay questionId="drl_10_1" enabled={true} defaultTool="pen" />);
    const canvas = view.getByTestId('chem-annotate-canvas');

    for (const toolId of ['pen', 'highlight', 'laser', 'spotlight', 'erase']) {
      fireEvent.click(view.getByTestId(`annotate-tool-${toolId}`));
      expect(canvas.className).not.toContain('cursor-crosshair');
      expect(canvas.className).not.toContain('cursor-cell');
      expect(canvas.className).not.toContain('cursor-none');
      const expected = annotateCursor(toolId, {
        color: toolId === 'laser' ? '#E84A27' : '#DC2626',
        width: toolId === 'highlight' ? 22 : 5,
        radius: 11,
      });
      if (toolId === 'spotlight') {
        expect(expected).toBe('none');
      } else {
        expect(expected).toContain('data:image/svg+xml');
        expect(canvas.style.cursor).toContain('data:image/svg+xml');
      }
    }
  });
});
