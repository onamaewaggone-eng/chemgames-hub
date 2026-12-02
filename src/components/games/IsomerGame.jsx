import React, { useState, useEffect, useRef } from 'react';
import { Check, Eye, CheckCircle2 } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, getBondOrder, countBondStats, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { ELEMENT_META } from '../../data/constants';

/* ---------- GAME 4: CTCT & ĐỒNG PHÂN (LỚP 9 · 11 · 12 — HỖ TRỢ C, O, N) ---------- */
function computeCanonicalSignature(nodes, edges) {
  let labels = {};
  nodes.forEach(n => { labels[n.id] = n.el; });
  for (let it = 0; it < 5; it++) {
    const next = {};
    nodes.forEach(n => {
      const neigh = edges.filter(e => e.from === n.id || e.to === n.id).map(e => `${e.type}:${labels[e.from === n.id ? e.to : e.from]}`).sort().join(',');
      next[n.id] = `${labels[n.id]}(${neigh})`;
    });
    labels = next;
  }
  return Object.values(labels).sort().join('|');
}

function getOrganicValence(el) {
  if (el === 'C') return 4;
  if (el === 'N') return 3;
  if (el === 'O') return 2;
  return 1;
}

function hasRequiredFunctionalGroup(kind, nodes, edges) {
  const neighborsOf = (id) => edges
    .filter(e => e.from === id || e.to === id)
    .map(e => ({ edge: e, node: nodes.find(n => n.id === (e.from === id ? e.to : e.from)) }))
    .filter(x => x.node);

  const findBenzeneRingIds = () => {
    const cNodes = nodes.filter(n => n.el === 'C');
    const adj = {};
    cNodes.forEach(c => { adj[c.id] = []; });
    edges.forEach(e => {
      if (adj[e.from] && adj[e.to]) {
        adj[e.from].push({ to: e.to, type: e.type });
        adj[e.to].push({ to: e.from, type: e.type });
      }
    });
    for (const start of cNodes) {
      const dfs = (cur, path, lastType) => {
        if (path.length === 6) {
          const back = adj[cur].find(x => x.to === start.id);
          if (back && ((lastType === 'single' && back.type === 'double') || (lastType === 'double' && back.type === 'single'))) {
            return path;
          }
          return null;
        }
        for (const nb of adj[cur]) {
          if (path.includes(nb.to)) continue;
          if (nb.type !== 'single' && nb.type !== 'double') continue;
          if (lastType && nb.type === lastType) continue;
          const res = dfs(nb.to, [...path, nb.to], nb.type);
          if (res) return res;
        }
        return null;
      };
      const ring = dfs(start.id, [start.id], null);
      if (ring) return ring;
    }
    return null;
  };

  if (kind === 'alcohol') {
    return nodes.some(o => o.el === 'O' && neighborsOf(o.id).length === 1 && neighborsOf(o.id)[0].node.el === 'C' && neighborsOf(o.id)[0].edge.type === 'single');
  }
  if (kind === 'alkyne') {
    return edges.some(e => {
      if (e.type !== 'triple') return false;
      const n1 = nodes.find(n => n.id === e.from), n2 = nodes.find(n => n.id === e.to);
      return n1?.el === 'C' && n2?.el === 'C';
    });
  }
  if (kind === 'cis-trans-but2ene') {
    return edges.some(e => {
      if (e.type !== 'double') return false;
      const nb1 = neighborsOf(e.from).filter(x => x.node.id !== e.to && x.node.el === 'C');
      const nb2 = neighborsOf(e.to).filter(x => x.node.id !== e.from && x.node.el === 'C');
      return nb1.length === 1 && nb2.length === 1;
    });
  }
  if (kind === 'arene') {
    return Boolean(findBenzeneRingIds());
  }
  if (kind === 'phenol') {
    const ring = findBenzeneRingIds();
    if (!ring) return false;
    return nodes.some(o => o.el === 'O' && neighborsOf(o.id).length === 1 && ring.includes(neighborsOf(o.id)[0].node.id) && neighborsOf(o.id)[0].edge.type === 'single');
  }
  if (kind === 'carbonyl') {
    return edges.some(e => {
      if (e.type !== 'double') return false;
      const n1 = nodes.find(n => n.id === e.from), n2 = nodes.find(n => n.id === e.to);
      return (n1?.el === 'C' && n2?.el === 'O') || (n1?.el === 'O' && n2?.el === 'C');
    });
  }
  if (kind === 'carboxylic-acid') {
    return nodes.some(c => {
      if (c.el !== 'C') return false;
      const nb = neighborsOf(c.id);
      const hasDoubleO = nb.some(x => x.node.el === 'O' && x.edge.type === 'double');
      const hasOH = nb.some(x => x.node.el === 'O' && x.edge.type === 'single' && neighborsOf(x.node.id).length === 1);
      return hasDoubleO && hasOH;
    });
  }
  if (kind === 'ester') {
    return nodes.some(c => {
      if (c.el !== 'C') return false;
      const nb = neighborsOf(c.id);
      const hasDoubleO = nb.some(x => x.node.el === 'O' && x.edge.type === 'double');
      const hasBridgeO = nb.some(x => x.node.el === 'O' && x.edge.type === 'single' && neighborsOf(x.node.id).some(y => y.node.id !== c.id && y.node.el === 'C'));
      return hasDoubleO && hasBridgeO;
    });
  }
  if (kind === 'triester') {
    const esterCs = nodes.filter(c => {
      if (c.el !== 'C') return false;
      const nb = neighborsOf(c.id);
      const hasDoubleO = nb.some(x => x.node.el === 'O' && x.edge.type === 'double');
      const hasBridgeO = nb.some(x => x.node.el === 'O' && x.edge.type === 'single' && neighborsOf(x.node.id).some(y => y.node.id !== c.id && y.node.el === 'C'));
      return hasDoubleO && hasBridgeO;
    });
    return esterCs.length === 3;
  }
  if (kind === 'dipeptide' || kind === 'tripeptide') {
    const peptideBonds = nodes.filter(c => {
      if (c.el !== 'C') return false;
      const nb = neighborsOf(c.id);
      const hasDoubleO = nb.some(x => x.node.el === 'O' && x.edge.type === 'double');
      const hasAmideN = nb.some(x => x.node.el === 'N' && x.edge.type === 'single' && neighborsOf(x.node.id).length >= 2);
      return hasDoubleO && hasAmideN;
    }).length;
    const hasCOOH = nodes.some(c => {
      if (c.el !== 'C') return false;
      const nb = neighborsOf(c.id);
      return nb.some(x => x.node.el === 'O' && x.edge.type === 'double') &&
        nb.some(x => x.node.el === 'O' && x.edge.type === 'single' && neighborsOf(x.node.id).length === 1);
    });
    const hasFreeNH2 = nodes.some(n => n.el === 'N' && neighborsOf(n.id).length === 1);
    const reqBonds = kind === 'dipeptide' ? 1 : 2;
    return peptideBonds === reqBonds && hasCOOH && hasFreeNH2;
  }
  if (kind === 'alpha-amino-acid') {
    return nodes.some(c1 => {
      if (c1.el !== 'C') return false;
      const nb1 = neighborsOf(c1.id);
      const hasDoubleO = nb1.some(x => x.node.el === 'O' && x.edge.type === 'double');
      const hasOH = nb1.some(x => x.node.el === 'O' && x.edge.type === 'single' && neighborsOf(x.node.id).length === 1);
      if (!hasDoubleO || !hasOH) return false;
      const alphaC = nb1.find(x => x.node.el === 'C' && x.edge.type === 'single');
      if (!alphaC) return false;
      return neighborsOf(alphaC.node.id).some(y => y.node.el === 'N' && y.edge.type === 'single' && neighborsOf(y.node.id).length === 1);
    });
  }
  return true;
}

export default function IsomerGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [chIdx, setChIdx] = useState(0);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [bondStart, setBondStart] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [found, setFound] = useState([]);
  const [msg, setMsg] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const timer = useGameTimer(300);
  const canvasRef = useRef(null);

  useEffect(() => { setChIdx(0); setNodes([]); setEdges([]); setFound([]); setMsg(null); }, [items.length]);
  const ch = items[chIdx % Math.max(1, items.length)];

  if (!ch) return <EmptyFilterState onReset={onResetFilter} />;

  const resetChallenge = (i) => { setChIdx(i); setNodes([]); setEdges([]); setBondStart(null); setFound([]); setMsg(null); };
  const addAtom = (el) => {
    playSound('click', soundEnabled);
    const rect = canvasRef.current?.getBoundingClientRect();
    setNodes(p => [...p, { id: `ct_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, el, x: 85 + (p.length * 76) % Math.max(240, (rect?.width || 460) - 130), y: 125 + (p.length % 2) * 65 }]);
    setMsg(null);
  };

  const getBondSum = (id) => edges.reduce((s, e) => (e.from === id || e.to === id ? s + getBondOrder(e.type) : s), 0);
  const stats = countBondStats(edges);

  const handleNodeClick = (e, node) => {
    e.stopPropagation();
    if (!bondStart) setBondStart(node.id);
    else if (bondStart === node.id) setBondStart(null);
    else {
      playSound('snap', soundEnabled);
      const ex = edges.find(ed => (ed.from === bondStart && ed.to === node.id) || (ed.to === bondStart && ed.from === node.id));
      const cycle = ['single', 'double', 'triple'];
      if (ex) {
        const i = cycle.indexOf(ex.type);
        if (i === cycle.length - 1) setEdges(p => p.filter(ed => ed.id !== ex.id));
        else setEdges(p => p.map(ed => ed.id === ex.id ? { ...ed, from: bondStart, to: node.id, type: cycle[i + 1] } : ed));
      } else {
        setEdges(p => [...p, { id: `ce_${Date.now()}`, from: bondStart, to: node.id, type: 'single' }]);
      }
      setBondStart(null); setMsg(null);
    }
  };

  const handleSubmit = () => {
    if (!nodes.length) return;
    const over = nodes.find(n => getBondSum(n.id) > getOrganicValence(n.el));
    if (over) { playSound('wrong', soundEnabled); return setMsg({ ok: false, text: `Nguyên tử ${over.el} vượt hóa trị (${getOrganicValence(over.el)})!` }); }
    const vis = new Set([nodes[0].id]), q = [nodes[0].id];
    while (q.length) {
      const cur = q.shift();
      edges.forEach(e => { const nxt = e.from === cur ? e.to : e.to === cur ? e.from : null; if (nxt && !vis.has(nxt)) { vis.add(nxt); q.push(nxt); } });
    }
    if (vis.size !== nodes.length) { playSound('wrong', soundEnabled); return setMsg({ ok: false, text: 'Phân tử phải nối liền thành một khối thống nhất!' }); }
    if (ch.acyclic && edges.length >= nodes.length) { playSound('wrong', soundEnabled); return setMsg({ ok: false, text: 'Bài này chỉ tính đồng phân mạch hở (không tạo vòng)!' }); }

    const cC = nodes.filter(n => n.el === 'C').length;
    const oC = nodes.filter(n => n.el === 'O').length;
    const nC = nodes.filter(n => n.el === 'N').length;
    const hC = nodes.reduce((s, n) => s + (getOrganicValence(n.el) - getBondSum(n.id)), 0);
    if (cC !== ch.C || oC !== ch.O || nC !== (ch.N || 0) || hC !== ch.H) {
      playSound('wrong', soundEnabled);
      return setMsg({ ok: false, text: `Công thức hiện tại là C${cC}H${hC}${oC ? `O${oC}` : ''}${nC ? `N${nC}` : ''}, chưa khớp ${ch.formula}!` });
    }
    if (ch.requireGroup && !hasRequiredFunctionalGroup(ch.requireGroup, nodes, edges)) {
      playSound('wrong', soundEnabled);
      return setMsg({
        ok: false,
        text: ch.requireGroup === 'alcohol'
          ? 'Chưa đúng nhóm chức ALCOHOL (–OH gắn vào C)! Tránh chèn O vào giữa 2 C (ether).'
          : ch.requireGroup === 'alkyne'
          ? 'Chưa đúng ALKYNE — phân tử phải chứa 1 liên kết ba C≡C!'
          : ch.requireGroup === 'cis-trans-but2ene'
          ? 'Chưa đúng but-2-ene! Liên kết đôi C=C phải nằm giữa mạch (CH₃–CH=CH–CH₃) mới có đồng phân cis–trans.'
          : ch.requireGroup === 'arene'
          ? 'Chưa có vòng benzene 6 cạnh (3 liên kết đôi xen kẽ 3 liên kết đơn)!'
          : ch.requireGroup === 'phenol'
          ? 'Chưa đúng cấu tạo Phenol — nhóm –OH phải gắn trực tiếp vào vòng benzene 6 cạnh (3 nối đôi xen kẽ)!'
          : ch.requireGroup === 'carbonyl'
          ? 'Chưa đúng hợp chất CARBONYL — phân tử phải chứa liên kết đôi C=O (aldehyde hoặc ketone)!'
          : ch.requireGroup === 'carboxylic-acid'
          ? 'Chưa đúng nhóm chức CARBOXYLIC ACID (–COOH gồm 1 nối đôi C=O và 1 nhóm –OH)!'
          : ch.requireGroup === 'ester'
          ? 'Chưa đúng nhóm chức ESTER (–COO– gắn 2 gốc C)! Kiểm tra lại để tránh vẽ nhầm carboxylic acid.'
          : ch.requireGroup === 'triester'
          ? 'Chưa đủ 3 nhóm chức ESTER gắn trên khung 3C của glycerol (–O–CH=O)!'
          : ch.requireGroup === 'dipeptide'
          ? 'Chưa đúng DIPEPTIDE — cần 1 liên kết peptide (–CO–NH–), 1 đầu –NH₂ và 1 đầu –COOH!'
          : ch.requireGroup === 'tripeptide'
          ? 'Chưa đúng TRIPEPTIDE — cần đủ 2 liên kết peptide (–CO–NH–), 1 đầu –NH₂ và 1 đầu –COOH!'
          : 'Chưa đúng cấu tạo α-amino acid (nhóm –NH₂ phải gắn vào Cα ngay cạnh nhóm –COOH)!'
      });
    }
    const sig = computeCanonicalSignature(nodes, edges);
    if (found.some(f => f.sig === sig)) { playSound('wrong', soundEnabled); return setMsg({ ok: false, text: 'Đồng phân này đã tìm được rồi (chỉ xoay góc khác)!' }); }
    playSound('correct', soundEnabled); setLocalScore(s => s + 20); onScore(20, true);
    const nf = [...found, { sig }]; setFound(nf);
    setMsg({ ok: true, text: nf.length === ch.target ? `Xuất sắc! Đã hoàn thành đủ ${ch.target}/${ch.target} cấu tạo của ${ch.formula}!` : `Đã lưu đồng phân #${nf.length}/${ch.target}!` });
  };

  const getLabel = (n) => {
    const h = getOrganicValence(n.el) - getBondSum(n.id);
    if (h < 0) return `${n.el}!`;
    if (h === 0) return n.el;
    if (n.el === 'O') return 'OH';
    return h === 1 ? `${n.el}H` : `${n.el}H${h === 2 ? '₂' : h === 3 ? '₃' : '₄'}`;
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp ${ch.grade} • ${getChapterLabel(ch.grade, ch.chapterId)}`}
        title={ch.formula}
        subtitle={`(${found.length}/${ch.target})`}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <select value={chIdx % items.length} onChange={(e) => resetChallenge(Number(e.target.value))} className="bg-white/15 text-white text-xs sm:text-sm font-bold rounded-xl px-3 py-2 border border-white/20 outline-none cursor-pointer">
            {items.map((item, i) => <option key={item.id} value={i} className="text-slate-900">{i + 1}. [L{item.grade}] {item.title}</option>)}
          </select>
        }
      />

      <TeacherPanel enabled={teacherMode} items={items} currentIndex={chIdx % items.length} onSelectIndex={resetChallenge} currentItem={ch} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-9 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => addAtom('C')} className="bg-amber-50 border-2 border-amber-300 text-amber-900 font-extrabold px-4 py-1.5 rounded-xl cursor-pointer">+ C (IV)</button>
            {ch.O > 0 && <button onClick={() => addAtom('O')} className="bg-red-50 border-2 border-red-300 text-red-600 font-extrabold px-4 py-1.5 rounded-xl cursor-pointer">+ O (II)</button>}
            {ch.N > 0 && <button onClick={() => addAtom('N')} className="bg-blue-50 border-2 border-blue-300 text-blue-600 font-extrabold px-4 py-1.5 rounded-xl cursor-pointer">+ N (III)</button>}
            {ch.sample && (
              <button onClick={() => { const s = ch.sample(); setNodes(s.nodes); setEdges(s.edges); setMsg({ ok: true, text: `Đã hiện 1 cấu tạo mẫu của ${ch.formula}.` }); }} className="ml-auto bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-3 py-2 rounded-xl cursor-pointer flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Xem 1 mẫu
              </button>
            )}
          </div>

          <div
            ref={canvasRef}
            onPointerMove={(e) => {
              if (!dragging || !canvasRef.current) return;
              const rect = canvasRef.current.getBoundingClientRect();
              setNodes(p => p.map(n => n.id === dragging ? { ...n, x: Math.max(30, Math.min(rect.width - 30, e.clientX - rect.left)), y: Math.max(30, Math.min(rect.height - 30, e.clientY - rect.top)) } : n));
            }}
            onPointerUp={() => setDragging(null)}
            style={{ backgroundImage: 'radial-gradient(#cbd5e1 1.2px, transparent 1.2px)', backgroundSize: '20px 20px' }}
            className="w-full h-[355px] bg-white rounded-2xl border-2 border-dashed border-slate-300 relative select-none touch-none"
          >
            <div className="absolute top-2.5 left-3 text-xs font-semibold text-slate-500 pointer-events-none">{ch.desc}</div>
            <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200 pointer-events-none">
              Khung: σ = {stats.sigma} · π = {stats.pi}
            </div>
            <svg className="w-full h-full">
              {edges.map(e => {
                const n1 = nodes.find(n => n.id === e.from), n2 = nodes.find(n => n.id === e.to);
                if (!n1 || !n2) return null;
                const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1;
                const ux = dx / len, uy = dy / len, px = -uy * 4.2, py = ux * 4.2, pad = 21;
                const x1 = n1.x + ux * pad, y1 = n1.y + uy * pad, x2 = n2.x - ux * pad, y2 = n2.y - uy * pad;
                return (
                  <g key={e.id}>
                    {e.type === 'single' && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1B263B" strokeWidth={3.2} />}
                    {e.type === 'double' && (<><line x1={x1 + px} y1={y1 + py} x2={x2 + px} y2={y2 + py} stroke="#1B263B" strokeWidth={2.8} /><line x1={x1 - px} y1={y1 - py} x2={x2 - px} y2={y2 - py} stroke="#1B263B" strokeWidth={2.8} /></>)}
                    {e.type === 'triple' && (<><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1B263B" strokeWidth={2.4} /><line x1={x1 + px * 1.4} y1={y1 + py * 1.4} x2={x2 + px * 1.4} y2={y2 + py * 1.4} stroke="#1B263B" strokeWidth={2.4} /><line x1={x1 - px * 1.4} y1={y1 - py * 1.4} x2={x2 - px * 1.4} y2={y2 - py * 1.4} stroke="#1B263B" strokeWidth={2.4} /></>)}
                  </g>
                );
              })}
              {nodes.map(n => {
                const m = ELEMENT_META[n.el] || ELEMENT_META.C, isS = bondStart === n.id;
                return (
                  <g key={n.id} onPointerDown={(e) => { e.stopPropagation(); setDragging(n.id); }} onClick={(e) => handleNodeClick(e, n)} className="cursor-pointer">
                    <circle cx={n.x} cy={n.y} r={21} fill={m.fill} stroke={isS ? '#E84A27' : m.hex} strokeWidth={isS ? 3.5 : 2} />
                    <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={m.hex}>{getLabel(n)}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={handleSubmit} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Nộp cấu tạo</button>
            <button onClick={() => { setNodes([]); setEdges([]); setBondStart(null); setMsg(null); }} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Xóa khung</button>
          </div>
          {msg && <div className={`p-3.5 rounded-2xl border text-sm font-semibold ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>{msg.text}</div>}
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2">
          <div className="text-xs font-extrabold uppercase text-slate-500">Tiến độ ({found.length}/{ch.target})</div>
          {Array.from({ length: ch.target }).map((_, i) => (
            <div key={i} className={`p-3 rounded-xl border-2 text-xs font-bold flex items-center justify-between ${found[i] ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-dashed border-slate-200 text-slate-400'}`}>
              <span>Cấu tạo #{i + 1}</span>{found[i] ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : 'Chưa tìm'}
            </div>
          ))}
        </div>
      </div>

      <QuickGuideCard steps={[
        'Hệ thống tự điền H theo hóa trị chuẩn (C=4, N=3, O=2). Nhấp lần lượt 2 nguyên tử để nối đơn → đôi → ba → xóa.',
        'Lớp 12 đã bổ sung đủ 4 bài trọng tâm: Ester C₃H₆O₂ (2 ĐP), Amine C₃H₉N (4 ĐP), Glycine (Gly) và Alanine (Ala).'
      ]} />
    </div>
  );
}

