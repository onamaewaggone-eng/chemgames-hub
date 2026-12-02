import React, { useState, useEffect } from 'react';
import { CURRICULUM_KNTT } from '../data/curriculum';

export function playSound(type, enabled) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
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
export function getBondOrder(type) { return type === 'double' ? 2 : type === 'triple' ? 3 : 1; }

export function countBondStats(edges) {
  let sigma = 0, pi = 0, dative = 0;
  edges.forEach(e => {
    const t = e.type || 'single';
    if (t === 'single') sigma += 1;
    else if (t === 'dative') { sigma += 1; dative += 1; }
    else if (t === 'double') { sigma += 1; pi += 1; }
    else if (t === 'triple') { sigma += 1; pi += 2; }
  });
  return { sigma, pi, dative };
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

export function useGameTimer(initialSeconds = 300) {
  const [sec, setSec] = useState(initialSeconds);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running || sec <= 0) return;
    const id = setInterval(() => setSec(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running, sec]);
  const reset = () => { setSec(initialSeconds); setRunning(true); };
  const formatted = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  return { sec, running, setRunning, reset, formatted };
}

export function getChapterLabel(grade, chapterId) {
  const ch = (CURRICULUM_KNTT[grade] || []).find(c => c.id === chapterId);
  return ch ? ch.label : '';
}

export function renderHintSteps(steps) {
  const list = Array.isArray(steps) ? steps : [steps];
  return (
    <ol className="list-decimal list-inside space-y-1">
      {list.map((s, i) => <li key={i}>{s}</li>)}
    </ol>
  );
}

// Thanh điều khiển Chế độ Giáo viên (Teacher Mode) dùng chung cho cả 8 game
