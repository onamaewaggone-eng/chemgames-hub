import { useId, useRef, useState } from "react";
import { locDapSo, soO } from "../../utils/dapSo.js";

// trangThai: "" khi chưa nộp, "dung" hoặc "sai" sau khi nộp.
// Một ô input trong suốt phủ lên hàng ô, nên gõ, xóa, dán và bàn phím điện thoại đều chạy như ô thường.
export default function ODapSo({ value = "", onChange, onSubmit, dap, donVi = "", trangThai = "", disabled = false, testId = "o-dap-so" }) {
  const id = useId();
  const ref = useRef(null);
  const [dangGo, setDangGo] = useState(false);
  const tong = soO(dap);
  const khoa = disabled || trangThai === "dung";
  const mau = trangThai === "dung"
    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
    : trangThai === "sai"
      ? "border-red-600 bg-red-50 text-red-700"
      : "border-[#1B263B] bg-white text-[#1B263B]";
  const doi = (text) => onChange?.(locDapSo(text, tong));
  const doiDau = () => {
    doi(value.startsWith("−") ? value.slice(1) : `−${value}`);
    ref.current?.focus();
  };
  return (
    <div data-testid={testId} data-trang-thai={trangThai || "chua-nop"}>
      <label htmlFor={id} className="block text-sm font-bold text-[#1B263B] mb-2">Trả lời:</label>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative inline-flex gap-1.5">
          {Array.from({ length: tong }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`w-10 h-12 sm:w-12 sm:h-12 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${mau} ${
                dangGo && !khoa && !trangThai && i === Math.min(value.length, tong - 1) ? "ring-2 ring-[#E84A27] border-[#E84A27]" : ""
              }`}
            >
              {value[i] || ""}
            </span>
          ))}
          <input
            id={id}
            ref={ref}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            readOnly={khoa}
            aria-invalid={trangThai === "sai"}
            onChange={(e) => doi(e.target.value)}
            onSelect={(e) => {
              const cuoi = e.target.value.length;
              if (e.target.selectionStart !== cuoi && e.target.selectionStart === e.target.selectionEnd) e.target.setSelectionRange(cuoi, cuoi);
            }}
            onFocus={() => setDangGo(true)}
            onBlur={() => setDangGo(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value) { e.preventDefault(); onSubmit?.(); }
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-text text-base"
          />
        </div>
        {!khoa && (
          <button
            type="button"
            onClick={doiDau}
            aria-label="Thêm hoặc bỏ dấu âm"
            className="w-10 h-12 rounded-lg border border-slate-300 bg-slate-50 text-lg font-bold text-[#1B263B] cursor-pointer"
          >
            ±
          </button>
        )}
        {donVi && <span className="text-sm font-semibold text-slate-700">{donVi}</span>}
      </div>
      <p role="status" className={`mt-2 min-h-5 text-sm font-bold ${trangThai === "dung" ? "text-emerald-700" : "text-red-700"}`}>
        {trangThai === "dung" ? "Đúng" : trangThai === "sai" ? "Chưa đúng, em sửa rồi nộp lại nhé" : ""}
      </p>
    </div>
  );
}
