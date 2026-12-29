// Làm sạch câu chữ hiển thị: bỏ emoji, dấu chấm than, gạch dài, từ ngữ quảng cáo.
// Chạy từ thư mục gốc của dự án:  node scripts/lamSach.mjs --thu   (chỉ liệt kê)   |   node scripts/lamSach.mjs   (ghi file)
// Chỉ sửa chuỗi có chữ tiếng Việt hoặc emoji. Không đụng id, tên lớp CSS, đường dẫn, và mọi file có chữ "lewis" trong tên.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VIET = /[à-ỹđ]/i;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u23E9-\u23FA\u2600-\u2604\u2614\u2615\u2618\u262F\u2639-\u263B\u2660-\u2668\u267B\u2692-\u26A1\u26BD-\u26FF\u2702-\u2712\u2728\u274C\u274E\u2753-\u2757\u2764\u2795-\u2797\u2B50\u2B55]\uFE0F?(?:\u200D[\u{1F000}-\u{1FAFF}\u2640\u2642\u2695]\uFE0F?)*/gu;
const CHU_GIAI_MAU = /[🔴🔵🟡🟢🟠🟣⚪⚫]/u; // màu là chú giải của hình, thay tay bằng chấm màu

export const BANG = [
  [/^(\s*)Thử thách né 4 lỗi sai học sinh hay mất điểm nhất ở Chương 1/, '$1Bốn lỗi học sinh hay mắc ở Chương 1'],
  [/^(\s*)Thử thách né 4 chiếc bẫy phổ biến nhất ở Chương 2/, '$1Bốn lỗi học sinh hay mắc ở Chương 2'],
  [/^(\s*)Thử thách né 4 chiếc bẫy dễ nhầm nhất ở Chương 3/, '$1Bốn chỗ dễ nhầm ở Chương 3'],
  [/^(\s*)Thử thách né 4 lỗi sai hay gặp nhất khi/, '$1Bốn lỗi hay gặp khi'],
  [/Chính xác! Bạn đã né gọn chiếc bẫy này\./g, 'Đúng. Bạn không mắc lỗi này.'],
  [/Sập bẫy rồi — đọc kỹ bản chất bên dưới nhé!/g, 'Chưa đúng. Đọc phần giải thích bên dưới.'],
  [/Chuẩn xác — không dính bẫy!/g, 'Đúng.'],
  [/có sập bẫy đề thi không/g, 'có mắc lỗi hay gặp không'],
  [/Bẫy cần né:/g, 'Lỗi cần tránh:'], [/\(Né bẫy /g, '(Tránh nhầm '],
  [/Phòng Lab Tương tác & Bắt bẫy Kinh điển/g, 'Phòng thí nghiệm và các lỗi hay gặp:'],
  [/Lý thuyết cốt lõi/g, 'Lý thuyết chính'], [/khác nhau cốt lõi/g, 'khác nhau chính'],
  [/Bẫy siêu kinh điển/gi, 'Lỗi rất hay gặp'],
  [/Bẫy ngôn từ kinh điển/g, 'Từ ngữ dễ nhầm'],
  [/Hai lỗi sai kinh điển/g, 'Hai lỗi hay gặp'], [/Hai bẫy ester kinh điển bậc nhất/g, 'Hai chỗ dễ nhầm về ester hay gặp nhất'],
  [/cái bẫy kinh điển/g, 'lỗi hay gặp'], [/bẫy kinh điển/g, 'lỗi hay gặp'],
  [/dấu hiệu kinh điển/g, 'dấu hiệu quen thuộc'], [/CCl₄ minh họa kinh điển/g, 'CCl₄ là ví dụ quen thuộc'], [/ví dụ kinh điển/g, 'ví dụ quen thuộc'], [/minh họa kinh điển/g, 'ví dụ quen thuộc'],
  [/ kinh điển/g, ' quen thuộc'], [/Kinh điển/g, 'Quen thuộc'],
  [/Thần chú: /g, 'Cách nhớ: '], [/câu thần chú/g, 'câu'],
  [/Ghi nhớ quy tắc vàng tránh/g, 'Ghi nhớ để tránh'], [/Quy tắc vàng độ bền/g, 'Quy tắc về độ bền'], [/Quy tắc vàng/g, 'Quy tắc'], [/quy tắc vàng/g, 'quy tắc'],
  [/ \((?:c|C)huẩn GDPT 2018\)/g, ''], [/ · Chuẩn GDPT 2018(?: \(KNTT 7–12\))?/g, ''], [/Chuẩn GDPT 2018 [—·] SGK/g, 'SGK'],
  [/Luôn chốt số oxi hóa/g, 'Luôn xác định trước số oxi hóa'], [/\(khớp tuyệt đối!\)/g, '(khớp)'],
  [/⇒ chốt Aldehyde!/g, '⇒ là aldehyde.'], [/Chốt Ô · Chu kì · Nhóm/g, 'Tìm ô, chu kì, nhóm'],
  [/Pha (\d): Chốt thứ tự/g, 'Pha $1: Xếp thứ tự'], [/Chốt quy luật:/g, 'Quy luật:'], [/Chốt SGK KNTT:/g, 'Theo SGK KNTT:'], [/Bước 3: Chốt đáp án/g, 'Bước 3: Kết luận'],
  [/thắng tuyệt đối/g, 'có nhiệt độ sôi cao hơn'], [/giữ nguyên tuyệt đối/g, 'giữ nguyên'], [/đúng tuyệt đối/g, 'đúng'], [/chính xác tuyệt đối/g, 'chính xác'], [/đối xứng tuyệt đối/g, 'đối xứng'], [/an toàn tuyệt đối/g, 'an toàn'],
  [/hoàn hảo/g, 'hoàn chỉnh'], [/cực k[ỳì] sắc nét/g, 'rõ rệt'], [/cực k[ỳì] /g, 'rất '], [/Cực k[ỳì] /g, 'Rất '],
  [/(?<![Pp]hân )cực (bền|mạnh|yếu)(?! của| nhóm)/g, 'rất $1'], [/ siêu rộng/g, ' rất rộng'], [/ siêu bền/g, ' rất bền'], [/ siêu mịn/g, ' rất mịn'],
  [/Đấu trường · /g, ''], [/Đấu trường So sánh/g, 'So sánh'], [/4 Thẻ đối đầu nhanh 1 chạm \(So kèo thực nghiệm\)/g, 'So sánh nhanh 4 cặp chất'],
  [/Tránh mất điểm ở/g, 'Tránh nhầm ở'], [/ không bị mất điểm/g, ' không bị nhầm'],
  [/(Xuất sắc|Tuyệt vời)! Đúng trọn vẹn/g, 'Đúng cả'], [/(Xuất sắc|Tuyệt vời)!/g, 'Đúng.'],
  [/Chuẩn xác(?= \d)/g, 'Đúng'], [/Chuẩn xác(?=[!: ]|$)/g, 'Đúng'], [/chuẩn xác/g, 'chính xác'],
  [/Modify & Tự chấm/g, 'Đổi số và tự chấm'], [/ \(Modify\)/g, ''], [/Modify \(GV đổi số\)/g, 'Đổi số liệu (giáo viên)'], [/Chế độ Modify \(GV /g, 'Chế độ đổi số liệu (giáo viên '], [/Modify GV/g, 'Đổi số liệu'],
  [/ \(Sandbox\)/g, ''], [/\(Sandbox /g, '('],
  [/Click hoặc/g, 'Bấm hoặc'], [/\bClick\b/g, 'Bấm'], [/\bclick\b/g, 'bấm'],
];

export function lamSach(chuoi) {
  const coEmoji = new RegExp(EMOJI.source, 'u').test(chuoi);
  if (!VIET.test(chuoi) && !coEmoji) return chuoi;
  if (CHU_GIAI_MAU.test(chuoi)) return chuoi;
  if (/⚡/u.test(chuoi) && /\bion\b|\d tia|tia điện|lewis/i.test(chuoi)) return chuoi; // ⚡ ở đây là tên công cụ của bảng vẽ Lewis
  let s = chuoi;
  for (const [tim, thay] of BANG) s = s.replace(tim, thay);
  if (coEmoji) {
    if (!/đứt|cắt/i.test(s)) s = s.replace(/✂\uFE0F? ?/gu, 'Cắt ');
    const bo = s.replace(new RegExp(EMOJI.source + '[ \\u00A0]?', 'gu'), '');
    if (bo.trim() === '' || !/[\p{L}\d]/u.test(bo)) return chuoi; // chỉ có emoji: thay tay bằng icon lucide
    s = bo;
  }
  if (VIET.test(s)) {
    s = s.replace(/(?<=[\p{L}\d\p{No}\p{Lm}%°)\]”"’⁺⁻₀-₉–↑↓])[ \u00A0]?!+(?=[)\]”"’:.,;])/gu, '');
    s = s.replace(/(?<=[\p{L}\d\p{No}\p{Lm}%°)\]”"’⁺⁻₀-₉–↑↓])[ \u00A0]?!+(?=\s|$)/gu, '.');
    s = s.replace(/([\s\u00A0])—(?=[\s\u00A0]|$)/g, '$1–').replace(/^—(?=\s)/, '–');
  }
  return s;
}

async function chinh() {
  const thu = process.argv.includes('--thu');
  const { parseSync, traverse } = await import('@babel/core');
  const ds = [];
  const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== 'node_modules') duyet(p); } else if (/\.(jsx?|mjs|json)$/.test(f.name) && !/lewis/i.test(f.name) && !/lamSach/.test(f.name)) ds.push(p); } };
  duyet('src');
  let tong = 0; const canTay = [];
  for (const file of ds) {
    const goc = fs.readFileSync(file, 'utf8'); const sua = [];
    const xet = (a, b, laMa) => {
      const cu = goc.slice(a, b);
      if (laMa && /\\u/.test(cu)) { canTay.push(`${file}: chuỗi có mã \\u: ${cu.slice(0, 70)}`); return; }
      const moi = lamSach(cu);
      if (moi !== cu) sua.push([a, b, moi]);
      else if (new RegExp(EMOJI.source, 'u').test(cu)) canTay.push(`${file}: ${cu.trim().slice(0, 70)}`);
    };
    if (file.endsWith('.json')) { for (const m of goc.matchAll(/"((?:[^"\\]|\\.)*)"(\s*:)?/g)) if (!m[2]) xet(m.index + 1, m.index + 1 + m[1].length, false); }
    else {
      const cay = parseSync(goc, { sourceType: 'module', configFile: false, babelrc: false, parserOpts: { plugins: ['jsx'] } });
      const trongGoi = (p) => p.findParent((x) => x.isImportDeclaration() || x.isExportNamedDeclaration() && x.node.source || x.isTaggedTemplateExpression());
      traverse(cay, {
        StringLiteral(p) { if (!trongGoi(p)) xet(p.node.start + 1, p.node.end - 1, true); },
        TemplateElement(p) { if (!trongGoi(p)) xet(p.node.start, p.node.end, true); },
        JSXText(p) { xet(p.node.start, p.node.end, false); },
      });
    }
    if (!sua.length) continue;
    tong += sua.length;
    if (thu) for (const [a, b, moi] of sua) console.log(`${file}\n  - ${goc.slice(a, b).trim().slice(0, 160)}\n  + ${moi.trim().slice(0, 160)}`);
    else { let kq = goc; for (const [a, b, moi] of sua.sort((x, y) => y[0] - x[0])) kq = kq.slice(0, a) + moi + kq.slice(b); fs.writeFileSync(file, kq); }
  }
  console.log(`\nĐã xét ${ds.length} file, ${tong} chuỗi ${thu ? 'sẽ sửa' : 'đã sửa'}. Cần sửa tay ${canTay.length} chỗ:`);
  canTay.forEach((x) => console.log('  * ' + x));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await chinh();
