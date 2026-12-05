import React, { useState } from 'react';
import { Atom, Check, AlertTriangle, Eye } from './Icons';

export default function AccessGate({ onUnlock, isExpired = false }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onUnlock({ username, password });
    if (!ok) {
      setError('Tài khoản hoặc mật khẩu giáo viên chưa chính xác. Vui lòng kiểm tra lại!');
    } else {
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-between p-4">
      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl border-2 border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-[#1B263B] text-white p-6 text-center space-y-2.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E84A27] flex items-center justify-center shadow-md">
              <Atom className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tight">ChemGames Hub</h1>
            <div className="inline-block text-[11px] font-extrabold bg-amber-400 text-[#1B263B] px-2.5 py-0.5 rounded-full">
              v5.0 (Full KNTT 8–12)
            </div>
          </div>

          <div className="p-6 space-y-4">
            {isExpired && (
              <div
                data-testid="access-expired-notice"
                className="flex items-start gap-2.5 bg-red-50 border-2 border-red-200 text-red-800 rounded-2xl p-3.5 text-xs font-extrabold leading-relaxed shadow-2xs"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E84A27]" />
                <span>
                  Link bài tập này đã hết hạn làm bài. Vui lòng liên hệ thầy Công Tiến để nhận link mới.
                </span>
              </div>
            )}

            <div className="text-center space-y-1">
              <h2 className="text-base font-black text-[#1B263B]">Đăng nhập Giáo viên</h2>
              <p className="text-xs text-slate-500 font-semibold">
                Tài liệu giảng dạy &amp; luyện tập Hóa học 8–12 của thầy Công Tiến
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                  Tài khoản
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  placeholder="Nhập tài khoản giáo viên..."
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-bold text-sm text-[#1B263B]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                  Mật khẩu
                </label>
                <div className="flex items-center rounded-xl border-2 border-slate-200 focus-within:border-[#E84A27] bg-white overflow-hidden">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="Nhập mật khẩu..."
                    className="flex-1 px-4 py-2.5 outline-none font-bold text-sm text-[#1B263B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="px-3 py-2.5 text-slate-400 hover:text-[#1B263B] cursor-pointer"
                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-sm py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 shadow-xs transition"
              >
                <Check className="w-4 h-4" /> Đăng nhập hệ thống
              </button>
            </form>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-950 leading-relaxed font-semibold text-center">
              Học sinh vui lòng mở trực tiếp đường link bài tập được thầy gửi (không cần đăng nhập).
            </div>
          </div>
        </div>
      </div>

      <footer className="pt-4 pb-1 text-center text-[11px] font-semibold text-slate-400">
        design by: <span className="font-bold text-slate-500">CongTien99</span>
      </footer>
    </div>
  );
}
