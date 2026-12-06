import React, { useState } from 'react';
import { Atom, Check, AlertTriangle, Eye, ArrowRight } from './Icons';

export default function AccessGate({
  onUnlock,
  onJoinRoom,
  isExpired = false,
  defaultJoinMode = false,
}) {
  const [gateTab, setGateTab] = useState(defaultJoinMode ? 'join' : 'teacher'); // 'teacher' | 'join'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onUnlock({ username, password });
    if (!ok) {
      setError('Tài khoản hoặc mật khẩu giáo viên chưa chính xác. Vui lòng kiểm tra lại!');
    } else {
      setError('');
    }
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!onJoinRoom) return;
    const res = onJoinRoom(roomCodeInput);
    if (!res?.ok) {
      setJoinError(res?.error || 'Mã lớp 6 ký tự chưa chính xác. Vui lòng kiểm tra lại!');
    } else {
      setJoinError('');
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

            {/* Thanh chuyển: Học sinh nhập Mã lớp 6 ký tự vs Giáo viên đăng nhập */}
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                type="button"
                data-testid="gate-tab-teacher"
                onClick={() => { setGateTab('teacher'); setJoinError(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  gateTab === 'teacher'
                    ? 'bg-[#1B263B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                🔐 Giáo viên
              </button>
              <button
                type="button"
                data-testid="gate-tab-join"
                onClick={() => { setGateTab('join'); setError(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  gateTab === 'join'
                    ? 'bg-[#E84A27] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                🎓 Mã lớp 6 ký tự
              </button>
            </div>

            {gateTab === 'join' ? (
              <form onSubmit={handleJoinSubmit} className="space-y-3.5" data-testid="room-join-form">
                <div className="text-center space-y-1">
                  <h2 className="text-base font-black text-[#1B263B]">Vào lớp bằng Mã 6 ký tự</h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Nhập mã phòng giáo viên vừa đọc để mở thẳng đúng lớp, chương và bài tập.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                    Mã lớp 6 ký tự
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    autoCapitalize="characters"
                    autoComplete="off"
                    data-testid="room-code-input"
                    value={roomCodeInput}
                    onChange={(e) => {
                      setRoomCodeInput(e.target.value.toUpperCase());
                      setJoinError('');
                    }}
                    placeholder="VD: A7K3M9"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-black text-center tracking-[0.28em] text-xl text-[#1B263B] uppercase font-mono"
                  />
                </div>

                {joinError && (
                  <div
                    data-testid="room-join-error"
                    className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{joinError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="room-code-submit"
                  className="w-full bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-sm py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 shadow-xs transition"
                >
                  <span>Vào lớp làm bài ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-xs text-sky-900 leading-relaxed font-semibold text-center">
                  Không cần tạo tài khoản hay nhập mật khẩu; hệ thống tự động mở đúng chuyên đề giáo viên đã giao.
                </div>
              </form>
            ) : (
              <>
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
                  Học sinh vui lòng mở trực tiếp đường link bài tập được thầy gửi hoặc chuyển sang tab <b>Mã lớp 6 ký tự</b> ở trên.
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="pt-4 pb-1 text-center text-[11px] font-semibold text-slate-400">
        design by: <span className="font-bold text-slate-500">CongTien99</span>
      </footer>
    </div>
  );
}
