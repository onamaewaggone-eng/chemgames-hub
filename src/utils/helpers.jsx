import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CURRICULUM_KNTT } from '../data/curriculum';
import ChemText from '../components/shared/ChemText';

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playSound(type, enabled) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const tone = (freq, start, dur, wave = 'sine', vol = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };
    if (type === 'click') tone(560, now, 0.045, 'sine', 0.06);
    else if (type === 'snap') tone(690, now, 0.06, 'triangle', 0.08);
    else if (type === 'correct') {
      tone(523.25, now, 0.12, 'triangle', 0.11);
      tone(659.25, now + 0.08, 0.14, 'triangle', 0.11);
      tone(783.99, now + 0.16, 0.2, 'triangle', 0.12);
    } else if (type === 'wrong') {
      tone(240, now, 0.12, 'sawtooth', 0.05);
      tone(190, now + 0.1, 0.17, 'sawtooth', 0.05);
    } else if (type === 'bingo') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * 0.08, 0.22, 'triangle', 0.12));
    }
  } catch { /* ignore */ }
}

export function gcd(a, b) { let x = Math.abs(a), y = Math.abs(b); while (y) { const t = y; y = x % y; x = t; } return x || 1; }
export function gcdArray(arr) { return arr.reduce((a, b) => gcd(a, b), arr[0] || 1); }
export function getBondOrder(type) {
  if (type === 'ionic' || type === 'hbond') return 0;
  if (type === 'double') return 2;
  if (type === 'triple' || type === 'double_dative') return 3;
  return 1;
}

export function countBondStats(edges) {
  let sigma = 0, pi = 0, dative = 0, ionic = 0, hbond = 0;
  edges.forEach(e => {
    const t = e.type || 'single';
    if (t === 'ionic') ionic += 1;
    else if (t === 'hbond') hbond += 1;
    else if (t === 'single') sigma += 1;
    else if (t === 'dative') { sigma += 1; dative += 1; }
    else if (t === 'double') { sigma += 1; pi += 1; }
    else if (t === 'triple') { sigma += 1; pi += 2; }
    else if (t === 'double_dative') { sigma += 1; pi += 2; dative += 1; }
  });
  return { sigma, pi, dative, ionic, hbond };
}

export function findClosestAtomPair(x, y, nodes, maxDistToSeg = 58, maxAtomGap = 240) {
  let best = null, bestScore = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const abx = b.x - a.x, aby = b.y - a.y, abLen = Math.hypot(abx, aby);
      if (abLen < 24 || abLen > maxAtomGap) continue;
      const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (y - a.y) * aby) / (abLen * abLen)));
      if (t < 0.1 || t > 0.9) continue;
      const dist = Math.hypot(x - (a.x + t * abx), y - (a.y + t * aby));
      if (dist < maxDistToSeg) {
        const score = dist * 2 + Math.hypot(x - (a.x + b.x) / 2, y - (a.y + b.y) / 2) * 0.3;
        if (score < bestScore) { bestScore = score; best = { a, b }; }
      }
    }
  }
  return best;
}

export function useGameTimer(initialSeconds = 300, options = {}) {
  const autoStart = Boolean(options?.autoStart);
  const [sec, setSec] = useState(initialSeconds);
  const [running, setRunning] = useState(autoStart);
  const remainingMsRef = useRef(initialSeconds * 1000);
  const endTimeRef = useRef(Date.now() + initialSeconds * 1000);

  useEffect(() => {
    if (!running) {
      setSec(Math.ceil(Math.max(0, remainingMsRef.current) / 1000));
      return;
    }

    endTimeRef.current = Date.now() + remainingMsRef.current;

    const sync = () => {
      const rem = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = rem;
      const nextSec = Math.ceil(rem / 1000);
      setSec(prev => (prev !== nextSec ? nextSec : prev));
      if (rem <= 0) {
        setRunning(false);
      }
    };

    sync();
    const id = setInterval(sync, 250);
    const onVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        sync();
      }
    };
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    return () => {
      clearInterval(id);
      if (typeof document !== 'undefined' && document.removeEventListener) {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      remainingMsRef.current = Math.max(0, endTimeRef.current - Date.now());
    };
  }, [running]);

  const startWith = useCallback((seconds) => {
    const safeSec = Math.max(0, Math.round(Number(seconds) || 0));
    const ms = safeSec * 1000;
    remainingMsRef.current = ms;
    endTimeRef.current = Date.now() + ms;
    setSec(safeSec);
    setRunning(safeSec > 0);
  }, []);

  const syncTo = useCallback((seconds, shouldRun = false) => {
    const safeSec = Math.max(0, Math.round(Number(seconds) || 0));
    const ms = safeSec * 1000;
    remainingMsRef.current = ms;
    endTimeRef.current = Date.now() + ms;
    setSec(safeSec);
    setRunning(Boolean(shouldRun) && safeSec > 0);
  }, []);

  const reset = useCallback(() => {
    const ms = initialSeconds * 1000;
    remainingMsRef.current = ms;
    endTimeRef.current = Date.now() + ms;
    setSec(initialSeconds);
    setRunning(autoStart);
  }, [initialSeconds, autoStart]);

  const formatted = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  return { sec, running, setRunning, reset, startWith, syncTo, formatted };
}

export function getChapterLabel(grade, chapterId) {
  const ch = (CURRICULUM_KNTT[grade] || []).find(c => c.id === chapterId);
  return ch ? ch.label : '';
}

export function renderHintSteps(steps) {
  const list = Array.isArray(steps) ? steps : [steps];
  return (
    <ol className="list-decimal list-inside space-y-1">
      {list.map((s, i) => <li key={i}>{typeof s === 'string' ? <ChemText text={s} /> : s}</li>)}
    </ol>
  );
}

/**
 * Xáo trộn xác định mảng phương án dựa trên seedKey (như item.id),
 * giữ nguyên mảng gốc và ổn định thứ tự trong suốt quá trình làm bài / sau khi nộp.
 */
export function getShuffledOptionsBySeed(options, seedKey, correctIdx = 0) {
  const list = (options || []).map((text, origIdx) => ({
    text,
    origIdx,
    isCorrect: origIdx === (correctIdx ?? 0),
  }));
  const seed = String(seedKey || '');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = list.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Thanh điều khiển Chế độ Giáo viên (Teacher Mode) dùng chung cho cả 8 game
