// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MUC_TIEU_NACL, thieuGiNaCl, sanPhamNaCl, BAI_PHUC, PHOI_TU, dienTichPhuc, soatPhuc, O_KHO, CHAT_KHO, soatSolvay, ganBinhNaCl, ganLapPhuc } from '../data/kho/moPhong12d';
import { DANG, MO_PHONG_12, khoi3D, ganSolvay } from '../data/kho/moPhong12b';
import { ganChuanDo, lechTrang, pHTron, ACID_CD } from '../data/kho/moPhong11';

let el;
beforeEach(() => { el = document.createElement('div'); document.body.appendChild(el); });
afterEach(() => { el.remove(); vi.useRealTimers(); vi.restoreAllMocks(); });
const bam = (k, v) => { const b = [...el.querySelectorAll(`[data-k="${k}"]`)].find((x) => v === undefined || x.dataset.v === String(v)); b.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
const go = (chu) => { el.querySelector('[data-in]').value = chu; bam('kt'); };

describe('bình NaCl', () => {
  it('mỗi mục tiêu chỉ có đúng một cách lắp', () => {
    for (const m of MUC_TIEU_NACL) for (const nc of [true, false]) for (const mang of [true, false]) expect(thieuGiNaCl(m, nc, mang) === '', `${m.ten} ${nc} ${mang}`).toBe(m.nc === nc && m.mang === mang);
    expect(sanPhamNaCl(true, true).cat).toBe('Na');
    expect(sanPhamNaCl(false, false).con).toBe('NaClO');
  });
  it('lắp nóng chảy, có màng thì ra Na; lắp sai thì nói lý do, không hiện câu hỏi điện cực', () => {
    const huy = ganBinhNaCl(el);
    bam('m', 1); bam('nc', ''); bam('mang', 1); bam('bat');
    expect(el.textContent).toContain('Chưa đúng');
    expect(el.textContent).not.toContain('Ở cathode xảy ra');
    bam('nc', 1); bam('bat');
    expect(el.textContent).toContain('Ở cathode xảy ra');
    huy(); expect(el.innerHTML).toBe('');
  });
});

describe('lắp phức chất', () => {
  it('mẫu của sáu bài đều đúng, điện tích khớp công thức', () => {
    const MU = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4 };
    for (const B of BAI_PHUC) {
      const at = Object.entries(B.can).flatMap(([k, n]) => Array(n).fill(k));
      expect(soatPhuc(B, B.ld, at), B.ten).toBe('');
      expect(DANG[B.ld][1]).toHaveLength(at.length);
      const m = B.ct.match(/\](.?)([⁺⁻])$/), q = m ? (m[1] ? MU[m[1]] : 1) * (m[2] === '⁺' ? 1 : -1) : 0;
      expect(dienTichPhuc(B.ox, at)).toBe(q);
      Object.keys(B.can).forEach((k) => { expect(B.chon).toContain(k); expect(PHOI_TU[k]).toBeTruthy(); });
      const K = khoi3D({ M: B.M, ld: B.ld, pt: at }, false);
      expect(K.atoms.length).toBe(1 + at.reduce((s, k) => s + { H2O: 3, NH3: 4, Cl: 1, CN: 2, OH: 2 }[k], 0));
    }
  });
  it('bắt được lỗi: sai số vị trí, sai dạng, sai phối tử, NH₃ đối nhau', () => {
    const [cu, clo, , , pt] = BAI_PHUC;
    expect(soatPhuc(cu, 'td', Array(4).fill('NH3'))).toContain('6 phối tử');
    expect(soatPhuc(clo, 'vp', Array(4).fill('Cl'))).toContain('dạng hình học');
    expect(soatPhuc(cu, 'bd', Array(6).fill('NH3'))).toContain('đang có 6 NH₃');
    expect(soatPhuc(pt, 'vp', ['NH3', 'Cl', 'NH3', 'Cl'])).toContain('đối nhau');
    expect(soatPhuc(pt, 'vp', ['NH3', 'Cl', 'Cl', 'NH3'])).toBe('');
  });
  it('lắp bằng nút rồi chọn điện tích', () => {
    const huy = ganLapPhuc(el);
    bam('ld', 'bd'); bam('cho', 4);
    expect(el.textContent).not.toContain('[Cu(NH');
    bam('cho', 5); bam('cho', 4); bam('cho', 5); // gắn rồi gỡ
    bam('cam', 'H2O'); bam('cho', 4); bam('cho', 5); bam('cam', 'NH3'); bam('day'); bam('xong');
    expect(el.textContent).toContain('Lắp đúng');
    const b = [...el.querySelectorAll('[data-k="c"]')].find((x) => x.textContent === '+2');
    b.click();
    expect(el.querySelector('canvas')).toBeTruthy();
    expect(el.textContent).toContain('Đúng.');
    huy();
  });
});

describe('Solvay mức 2', () => {
  it('chín ô khác nhau, ba chất thừa, chỉ ra đúng ô sai', () => {
    const dap = O_KHO.map((x) => x[0]);
    expect(new Set(dap).size).toBe(9);
    expect(CHAT_KHO.filter((x) => !dap.includes(x))).toEqual(['CaSO₄', 'Cl₂', 'NaOH']);
    expect(soatSolvay(dap)).toEqual([]);
    const huy = ganSolvay(el); bam('muc', 2);
    dap.forEach((x, i) => { bam('o', i); bam('chat', i === 2 ? 'NaOH' : x); });
    bam('soat'); expect(el.textContent).toContain('Còn 1 ô chưa đúng'); expect(el.textContent).not.toContain('muối ăn và đá vôi');
    bam('chat', 'NaCl'); bam('soat'); expect(el.textContent).toContain('muối ăn và đá vôi');
    bam('muc', 1); expect(el.textContent).toContain('Chất ở ô có dấu hỏi');
    huy(); expect(el.innerHTML).toBe('');
  });
});

describe('chuẩn độ', () => {
  it('tráng sai làm điểm cuối lùi lại', () => {
    expect(lechTrang('naoh', 'nuoc')).toEqual({ cb: 1, ca: 1 });
    const t = (l) => { let v = 0; while (pHTron(ACID_CD[0], 0.1 * l.ca, 10, 0.1 * l.cb, v) < 8.2) v += 0.01; return v; };
    expect(t(lechTrang('naoh', 'nuoc'))).toBeCloseTo(10, 1);
    expect(t(lechTrang('nuoc', 'nuoc'))).toBeCloseTo(10.64, 1);
    expect(t(lechTrang('naoh', 'acid'))).toBeCloseTo(10.5, 1);
  });
  it('giữ nút thì chảy, thả thì dừng, rời trang cũng dừng', () => {
    vi.useFakeTimers(); vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const huy = ganChuanDo(el), nutGiu = el.querySelector('[data-giu]'), ml = () => Number(el.textContent.match(/đã nhỏ ([\d,]+) mL/)[1].replace(',', '.'));
    nutGiu.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })); vi.advanceTimersByTime(905);
    expect(ml()).toBeCloseTo(1.1, 5);
    expect(el.querySelector('[data-giu]')).toBe(nutGiu);
    window.dispatchEvent(new Event('pointerup')); vi.advanceTimersByTime(900);
    expect(ml()).toBeCloseTo(1.1, 5);
    nutGiu.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })); huy(); vi.advanceTimersByTime(900);
    expect(el.innerHTML).toBe('');
  });
  it('HCl 0,1 M: đúng khi tráng đúng; tráng sai thì báo lý do lệch', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const huy = ganChuanDo(el); for (let i = 0; i < 10; i++) bam('v', 1);
    bam('v', 0.05); go('0,1'); expect(el.textContent).toContain('Giá trị thật là 0,1 M');
    bam('bur', 'nuoc'); for (let i = 0; i < 10; i++) bam('v', 1); for (let i = 0; i < 7; i++) bam('v', 0.1);
    go('0,107'); expect(el.textContent).toContain('NaOH bị loãng'); expect(el.textContent).not.toContain('Giá trị thật là');
    huy();
  });
  it('viên kháng acid: trừ phần HCl dư', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // HCl dư 1,15 mmol, hết 11,5 mL
    const huy = ganChuanDo(el); bam('a', 'khang'); for (let i = 0; i < 11; i++) bam('v', 1); for (let i = 0; i < 5; i++) bam('v', 0.1);
    go('1,15'); expect(el.textContent).toContain('Trừ đi phần HCl dư');
    go('1,35'); expect(el.textContent).toContain('8,1 mmol HCl'); huy();
  });
  it('tự đọc vạch thì không hiện sẵn số mL', () => {
    const huy = ganChuanDo(el); bam('v', 1); bam('lup');
    expect(el.textContent).not.toContain('đã nhỏ 1 mL'); expect(el.innerHTML).not.toContain('đã dùng 1 mL'); huy();
  });
});

it('tab mới nằm cuối danh sách để không lệch nút cũ', () => {
  expect(MO_PHONG_12.dien_phan.map((x) => x[0]).slice(0, 3)).toEqual(['Bình điện phân', 'Thứ tự điện phân', 'Nhôm, tinh luyện, mạ']);
  expect(MO_PHONG_12.dien_phan.at(-1)[0]).toBe('Màng ngăn, nóng chảy');
  expect(MO_PHONG_12.phuc_chat.at(-1)[0]).toBe('Lắp phức chất');
});
