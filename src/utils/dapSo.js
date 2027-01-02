// Dùng cho ô nhập đáp số kiểu phiếu thi: mỗi ô một ký tự, tối thiểu 4 ô.
export const hienSo = (so) => String(so).replace("-", "−").replace(".", ",");

// Câu có đáp số dài hơn 4 ký tự (ví dụ −92,3 hay 0,0375) thì thêm ô cho đủ chỗ gõ.
export const soO = (dap) => Math.min(8, Math.max(4, String(dap).length));

// Giữ chữ số, một dấu phẩy, dấu trừ ở đầu. Nhận cả dấu chấm và các kiểu dấu trừ khi dán.
export function locDapSo(text, toiDa) {
  let ra = "";
  for (const ch of String(text ?? "")) {
    if (/\d/.test(ch)) ra += ch;
    else if (/[.,]/.test(ch) && !ra.includes(",")) ra += ",";
    else if (/[-\u2212\u2013]/.test(ch) && ra === "") ra = "−";
  }
  return ra.slice(0, toiDa);
}

export function docDapSo(text) {
  const t = String(text ?? "").replace("−", "-").replace(",", ".");
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

export function chamDapSo(text, dap, sai = 0) {
  const so = docDapSo(text);
  return Number.isFinite(so) && Math.abs(so - Number(dap)) <= Number(sai) + 1e-9;
}
