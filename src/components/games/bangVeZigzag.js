// Thao tác vẽ nhanh cho bảng vẽ công thức cấu tạo lớp 11, 12 (H tự điền).
// Mỗi hàm nhận hình hiện tại { nodes, edges } và trả về { nodes, edges, chon } hoặc { loi }. Không đổi dữ liệu đưa vào.
import { getBondOrder } from '../../utils/helpers';
import {
  getOrganicValence,
  getBondSum,
  validateOrganicBondQuota,
  findNextZigZagPosition,
  createBenzeneRingTemplate,
} from './isomerUtils';

const TEN = { C: 'carbon', O: 'oxygen', N: 'nitrogen', Cl: 'chlorine', Br: 'bromine' };
const TEN_BAC = { single: 'đơn', double: 'đôi', triple: 'ba' };
const THU_TU = ['single', 'double', 'triple'];
export const DAI_LIEN_KET = 68;

let dem = 0;
const taoId = (dau) => `${dau}_${Date.now()}_${++dem}`;

export const choConTrong = (node, edges) => getOrganicValence(node.el) - getBondSum(node.id, edges);

function loiHetCho(node, edges, bac) {
  const con = choConTrong(node, edges);
  if (con <= 0) return `Nguyên tử ${TEN[node.el] || node.el} này đã đủ ${getOrganicValence(node.el)} liên kết. Em chọn nguyên tử khác.`;
  if (con < getBondOrder(bac)) return `Nguyên tử ${TEN[node.el] || node.el} này chỉ còn ${con} chỗ nối, không đủ cho liên kết ${TEN_BAC[bac]}.`;
  return '';
}

// Nguyên tử sẽ được nối tiếp: nguyên tử đang chọn, không có thì nguyên tử đặt sau cùng còn chỗ nối
export function timChoNoi({ nodes, edges }, selected) {
  if (selected?.kind === 'node') return nodes.find((n) => n.id === selected.id) || null;
  return [...nodes].reverse().find((n) => choConTrong(n, edges) > 0) || null;
}

// Nối một nguyên tử mới vào goc. viTri: chỗ thả khi kéo, không có thì tự chọn hướng 120° còn trống
export function noiThem({ nodes, edges }, goc, el, bac = 'single', { khoa = true, viTri = null } = {}) {
  if (khoa) {
    const loi = loiHetCho(goc, edges, bac);
    if (loi) return { loi };
    if (getOrganicValence(el) < getBondOrder(bac)) return { loi: `Nguyên tử ${TEN[el] || el} không tạo được liên kết ${TEN_BAC[bac]}.` };
  }
  const p = viTri || findNextZigZagPosition(goc, nodes, edges, undefined, DAI_LIEN_KET, bac);
  const moi = { id: taoId('ct'), el, x: Math.round(p.x), y: Math.round(p.y) };
  const edgesMoi = [...edges, { id: taoId('ce'), from: goc.id, to: moi.id, type: bac }];
  return { nodes: [...nodes, moi], edges: edgesMoi, chon: choConTrong(moi, edgesMoi) > 0 ? moi.id : goc.id };
}

// Kéo ra chỗ trống: đưa chỗ thả về đúng độ dài liên kết, góc là bội của 30°
export function viTriKeo(goc, x, y) {
  const g = Math.round(Math.atan2(y - goc.y, x - goc.x) / (Math.PI / 6)) * (Math.PI / 6);
  return { x: goc.x + Math.cos(g) * DAI_LIEN_KET, y: goc.y + Math.sin(g) * DAI_LIEN_KET };
}

// Đổi vòng đơn, đôi, ba, đơn; bỏ qua bậc vượt hoá trị
export function doiBac({ nodes, edges }, edgeId, { khoa = true } = {}) {
  const e = edges.find((x) => x.id === edgeId);
  if (!e) return { nodes, edges };
  const [a, b] = [e.from, e.to].map((id) => nodes.find((n) => n.id === id));
  const khac = edges.filter((x) => x.id !== e.id);
  for (let k = 1; k <= 2; k++) {
    const type = THU_TU[(THU_TU.indexOf(e.type) + k) % 3];
    if (!khoa || validateOrganicBondQuota(a, b, type, khac).ok) {
      return { nodes, edges: edges.map((x) => (x.id === e.id ? { ...x, type } : x)) };
    }
  }
  return { loi: `Liên kết ${a.el}–${b.el} này không tăng bậc được nữa vì một nguyên tử đã đủ liên kết.` };
}

// Kéo từ nguyên tử a sang nguyên tử b: chưa nối thì nối, đã nối thì đổi bậc
export function noiHai({ nodes, edges }, a, b, bac = 'single', { khoa = true } = {}) {
  const co = edges.find((e) => (e.from === a.id && e.to === b.id) || (e.from === b.id && e.to === a.id));
  if (co) return { ...doiBac({ nodes, edges }, co.id, { khoa }), chon: b.id };
  if (khoa) {
    const loi = loiHetCho(a, edges, bac) || loiHetCho(b, edges, bac);
    if (loi) return { loi };
  }
  return { nodes, edges: [...edges, { id: taoId('ce'), from: a.id, to: b.id, type: bac }], chon: b.id };
}

// Nhóm gắn nhanh: [nguyên tử, bậc, nối vào phần tử thứ mấy của nhóm (-1 là nguyên tử đang chọn)]; sau: phần tử được chọn tiếp
export const NHOM_NHANH = [
  { id: 'OH', nhan: 'OH', can: ['O'], gom: [['O', 'single', -1]], sau: 0 },
  { id: 'NH2', nhan: 'NH₂', can: ['N'], gom: [['N', 'single', -1]], sau: 0 },
  { id: 'CHO', nhan: 'CHO', can: ['O'], gom: [['C', 'single', -1], ['O', 'double', 0]], sau: 0 },
  { id: 'COOH', nhan: 'COOH', can: ['O', 'O'], gom: [['C', 'single', -1], ['O', 'double', 0], ['O', 'single', 0]], sau: 2 },
  { id: 'CONH', nhan: 'CO–NH', can: ['O', 'N'], gom: [['C', 'single', -1], ['O', 'double', 0], ['N', 'single', 0]], sau: 2 },
];

export function ganNhom(hinh, goc, idNhom) {
  const nhom = NHOM_NHANH.find((x) => x.id === idNhom);
  if (goc.el !== 'C') return { loi: `Em chọn một carbon rồi gắn nhóm ${nhom.nhan}.` };
  let s = hinh;
  const them = [];
  for (const [el, bac, cha] of nhom.gom) {
    const chu = cha < 0 ? goc : them[cha];
    const r = noiThem(s, chu, el, bac);
    if (r.loi) return r;
    s = { nodes: r.nodes, edges: r.edges };
    them.push(r.nodes[r.nodes.length - 1]);
  }
  return { ...s, chon: them[nhom.sau].id };
}

export function ganVong(hinh, goc) {
  const loi = loiHetCho(goc, hinh.edges, 'single');
  if (loi) return { loi };
  const v = createBenzeneRingTemplate(goc.x, goc.y, goc, hinh.nodes, hinh.edges);
  return { nodes: [...hinh.nodes, ...v.newNodes], edges: [...hinh.edges, ...v.newEdges], chon: v.newNodes[3].id };
}

export function datDau({ nodes, edges }, el, x, y) {
  const moi = { id: taoId('ct'), el, x: Math.round(x), y: Math.round(y) };
  return { nodes: [...nodes, moi], edges, chon: moi.id };
}

const NGUYEN_TO = ['C', 'O', 'N', 'Cl', 'Br', 'H'];
// Câu báo khác công thức: nói thừa, thiếu nguyên tử nào. co, can: { C, H, O, N, Cl, Br }
export function soSanhCongThuc(co, can) {
  const lech = (ds) => ds.map((el) => [el, (co[el] || 0) - (can[el] || 0)]).filter(([, d]) => d !== 0);
  const noi = (ds) => ds.map(([el, d]) => `${d > 0 ? 'thừa' : 'thiếu'} ${Math.abs(d)} ${el}`).join(', ');
  const nang = lech(NGUYEN_TO.slice(0, 5));
  if (nang.length) return `Hình của em ${noi(nang)}.`;
  const h = lech(['H']);
  if (!h.length) return '';
  return h[0][1] > 0
    ? `Đủ các nguyên tử khác nhưng thừa ${h[0][1]} H. Hình còn thiếu liên kết đôi, liên kết ba hoặc vòng.`
    : `Đủ các nguyên tử khác nhưng thiếu ${-h[0][1]} H. Hình đang thừa liên kết đôi, liên kết ba hoặc vòng.`;
}
