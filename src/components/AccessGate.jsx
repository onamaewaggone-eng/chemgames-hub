import React, { useState, useEffect, useRef } from 'react';
import { Atom, Check, AlertTriangle, Eye, ArrowRight } from './Icons';
import { normalizeRoomCode, readTimedCode } from '../utils/maPhongCoHan.js';
import { checkStudent, cleanName, PASS_MAX } from '../utils/matKhauHocSinh.js';
import { roomNow, syncRoomClock } from '../utils/gioMayChu.js';
import {
  sanitizeDisplayName,
  titleCaseStudentName,
  ROOM_EXPIRED_MSG,
  MISSING_ROOM_KEYS_MSG,
} from '../utils/accessControl';

export const JOIN_LOCKOUT_STORAGE_KEY = 'chemgames_join_lockout_v1';
const MAX_JOIN_FAILS = 5;
const LOCKOUT_MS = 60 * 1000;

function readLockoutState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { fails: 0, lockUntil: 0 };
    const raw = window.localStorage.getItem(JOIN_LOCKOUT_STORAGE_KEY);
    if (!raw) return { fails: 0, lockUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      fails: Math.max(0, Number(parsed?.fails) || 0),
      lockUntil: Math.max(0, Number(parsed?.lockUntil) || 0),
    };
  } catch {
    return { fails: 0, lockUntil: 0 };
  }
}

function writeLockoutState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (!state || (!state.fails && !state.lockUntil)) {
      window.localStorage.removeItem(JOIN_LOCKOUT_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(JOIN_LOCKOUT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export default function AccessGate({
  onUnlock,
  onJoinRoom,
  isExpired = false,
  teacherLoginMode = false,
  noticeMessage = '',
  prefillStudentName = '',
  roomKeys = '',
}) {
  const safePrefill = sanitizeDisplayName(prefillStudentName);
  const safeRoomKeys = String(roomKeys || '').trim().toUpperCase();
  const codeInputRef = useRef(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [verifiedPinRoomCode, setVerifiedPinRoomCode] = useState('');
  const [studentNameInput, setStudentNameInput] = useState(safePrefill);
  const [studentPassInput, setStudentPassInput] = useState('');
  const [showStudentPass, setShowStudentPass] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [checkingRoom, setCheckingRoom] = useState(false);
  const [lockRemainingSec, setLockRemainingSec] = useState(() => {
    const st = readLockoutState();
    const left = st.lockUntil - roomNow();
    return left > 0 ? Math.ceil(left / 1000) : 0;
  });

  // Tự đưa con trỏ vào ô nhập mã khi mở trang trên máy tính
  useEffect(() => {
    if (teacherLoginMode) return;
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      codeInputRef.current?.focus();
    }
  }, [teacherLoginMode]);

  useEffect(() => {
    if (safePrefill && !studentNameInput) {
      setStudentNameInput(safePrefill);
    }
  }, [safePrefill]);

  useEffect(() => {
    if (lockRemainingSec <= 0) return undefined;
    const timer = window.setInterval(() => {
      const st = readLockoutState();
      const left = st.lockUntil - roomNow();
      if (left <= 0) {
        writeLockoutState({ fails: 0, lockUntil: 0 });
        setLockRemainingSec(0);
      } else {
        setLockRemainingSec(Math.ceil(left / 1000));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockRemainingSec]);

  const recordFailure = (nowMs) => {
    const st = readLockoutState();
    const nextFails = (st.lockUntil > nowMs ? MAX_JOIN_FAILS : st.fails) + 1;
    if (nextFails >= MAX_JOIN_FAILS) {
      const lockUntil = nowMs + LOCKOUT_MS;
      writeLockoutState({ fails: MAX_JOIN_FAILS, lockUntil });
      setLockRemainingSec(60);
      return true;
    }
    writeLockoutState({ fails: nextFails, lockUntil: 0 });
    return false;
  };

  const clearFailure = () => {
    writeLockoutState({ fails: 0, lockUntil: 0 });
    setLockRemainingSec(0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onUnlock({ username, password });
    if (!ok) {
      setError('Tài khoản hoặc mật khẩu giáo viên chưa chính xác. Vui lòng kiểm tra lại.');
    } else {
      setError('');
    }
  };

  const normalizedInputCode = normalizeRoomCode(roomCodeInput);
  const showPinFields = Boolean(verifiedPinRoomCode && verifiedPinRoomCode === normalizedInputCode);

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (!onJoinRoom || checkingRoom) return;

    const currentLock = readLockoutState();
    const nowBefore = roomNow();
    if (currentLock.lockUntil > nowBefore) {
      const sec = Math.ceil((currentLock.lockUntil - nowBefore) / 1000);
      setLockRemainingSec(sec);
      setJoinError(`Em nhập sai quá 5 lần liên tiếp. Chờ ${sec} giây rồi thử lại nhé.`);
      return;
    }
    if (currentLock.lockUntil > 0 && currentLock.lockUntil <= nowBefore) {
      writeLockoutState({ fails: 0, lockUntil: 0 });
      setLockRemainingSec(0);
    }

    setCheckingRoom(true);
    try {
      await syncRoomClock();
      const now = roomNow();
      const timed = readTimedCode(roomCodeInput, now);
      if (!timed.ok) {
        const lockedNow = recordFailure(now);
        setVerifiedPinRoomCode('');
        setJoinError(
          lockedNow
            ? `${timed.error} Em nhập sai 5 lần liên tiếp, chờ 60 giây rồi thử lại nhé.`
            : timed.error,
        );
        return;
      }

      if (!timed.needPin) {
        const res = onJoinRoom({ code: timed.code, now });
        if (res?.ok) {
          clearFailure();
          setJoinError('');
        } else {
          const lockedNow = recordFailure(now);
          setJoinError(
            lockedNow
              ? `${res?.error || 'Mã phòng chưa đúng.'} Chờ 60 giây rồi thử lại nhé.`
              : res?.error || 'Mã phòng chưa đúng. Em kiểm tra lại từng ký tự nhé.',
          );
        }
        return;
      }

      // Phòng có yêu cầu mật khẩu: link phải có ?k= (thiếu k không tính là nhập sai)
      if (!safeRoomKeys) {
        setVerifiedPinRoomCode('');
        setJoinError(MISSING_ROOM_KEYS_MSG);
        return;
      }

      if (!showPinFields) {
        setVerifiedPinRoomCode(timed.code);
        if (safePrefill && !studentNameInput) {
          setStudentNameInput(safePrefill);
        }
        setJoinError('');
        return;
      }

      const rawName = sanitizeDisplayName(studentNameInput);
      const rawPass = String(studentPassInput || '').trim();
      if (!checkStudent({ room: timed.code, name: rawName, pass: rawPass, keys: safeRoomKeys })) {
        const lockedNow = recordFailure(now);
        setJoinError(
          lockedNow
            ? 'Tên hoặc mật khẩu chưa đúng. Em nhập sai 5 lần liên tiếp, chờ 60 giây rồi thử lại nhé.'
            : 'Tên hoặc mật khẩu chưa đúng.',
        );
        return;
      }

      const keptLinkName = Boolean(safePrefill && cleanName(rawName) === cleanName(safePrefill));
      const finalDisplayName = keptLinkName ? safePrefill : titleCaseStudentName(rawName);
      const res = onJoinRoom({
        code: timed.code,
        name: finalDisplayName,
        pass: rawPass,
        keys: safeRoomKeys,
        fromLinkName: keptLinkName,
        now,
      });

      if (res?.ok) {
        clearFailure();
        setJoinError('');
      } else if (res?.missingKeys) {
        setJoinError(MISSING_ROOM_KEYS_MSG);
      } else {
        const lockedNow = recordFailure(now);
        setJoinError(
          lockedNow
            ? 'Tên hoặc mật khẩu chưa đúng. Em nhập sai 5 lần liên tiếp, chờ 60 giây rồi thử lại nhé.'
            : res?.error || 'Tên hoặc mật khẩu chưa đúng.',
        );
      }
    } finally {
      setCheckingRoom(false);
    }
  };

  const bannerMessage = noticeMessage || (isExpired ? ROOM_EXPIRED_MSG : '');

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
              v5.0 (Full KNTT 7–12)
            </div>
          </div>

          <div className="p-6 space-y-4">
            {!teacherLoginMode && bannerMessage && (
              <div
                data-testid="access-expired-notice"
                className="flex items-start gap-2.5 bg-red-50 border-2 border-red-200 text-red-800 rounded-2xl p-3.5 text-xs font-extrabold leading-relaxed shadow-2xs"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E84A27]" />
                <span>{bannerMessage}</span>
              </div>
            )}

            {teacherLoginMode ? (
              <>
                <div className="text-center space-y-1">
                  <h2 className="text-base font-black text-[#1B263B]">Đăng nhập Giáo viên</h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Tài liệu giảng dạy và luyện tập Hóa học 7 đến 12 của thầy Công Tiến
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3" data-testid="teacher-login-form">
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

                <p
                  data-testid="teacher-login-student-note"
                  className="text-center text-xs text-slate-500 font-semibold pt-1"
                >
                  Học sinh vào bằng link thầy gửi
                </p>
              </>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-3.5" data-testid="room-join-form">
                <div className="text-center space-y-1">
                  <h2 data-testid="join-greeting-heading" className="text-lg font-black text-[#1B263B] break-words">
                    {safePrefill ? (
                      <>
                        Xin chào <span className="text-[#E84A27]">{safePrefill}</span>
                      </>
                    ) : (
                      'Xin chào em'
                    )}
                  </h2>
                  <p className="text-xs text-slate-600 font-semibold">
                    {safePrefill
                      ? 'Em nhập mã phòng và mật khẩu thầy gửi để vào bài.'
                      : 'Em nhập mã phòng thầy gửi để vào bài.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="student-join-room-code" className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                    Mã phòng
                  </label>
                  <input
                    id="student-join-room-code"
                    name="student_room_code"
                    ref={codeInputRef}
                    type="text"
                    maxLength={14}
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-testid="room-code-input"
                    value={roomCodeInput}
                    onChange={(e) => {
                      const nextVal = e.target.value.toUpperCase();
                      setRoomCodeInput(nextVal);
                      setJoinError('');
                      if (verifiedPinRoomCode && normalizeRoomCode(nextVal) !== verifiedPinRoomCode) {
                        setVerifiedPinRoomCode('');
                      }
                    }}
                    placeholder="VD: TAMF-7PX9"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-black text-center tracking-[0.2em] text-xl text-[#1B263B] uppercase font-mono"
                  />
                </div>

                {showPinFields && (
                  <div className="space-y-3 pt-1" data-testid="room-pin-step">
                    <div className="space-y-1.5">
                      <label htmlFor="student-join-display-name" className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                        Họ và tên
                      </label>
                      <input
                        id="student-join-display-name"
                        name="student_join_display_name"
                        type="text"
                        maxLength={40}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        data-lpignore="true"
                        data-1p-ignore="true"
                        data-testid="room-student-name-input"
                        value={studentNameInput}
                        onChange={(e) => {
                          setStudentNameInput(e.target.value);
                          setJoinError('');
                        }}
                        placeholder="Nhập họ tên của em..."
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-bold text-sm text-[#1B263B]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="student-join-passcode" className="block text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                        Mật khẩu
                      </label>
                      <div className="flex items-center rounded-xl border-2 border-slate-200 focus-within:border-[#E84A27] bg-white overflow-hidden">
                        <input
                          id="student-join-passcode"
                          name="student_room_passcode"
                          type="text"
                          maxLength={PASS_MAX}
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="off"
                          spellCheck={false}
                          data-lpignore="true"
                          data-1p-ignore="true"
                          data-masked={showStudentPass ? 'false' : 'true'}
                          data-testid="room-student-pin-input"
                          value={studentPassInput}
                          onChange={(e) => {
                            setStudentPassInput(e.target.value.slice(0, PASS_MAX));
                            setJoinError('');
                          }}
                          placeholder="Nhập mật khẩu thầy gửi"
                          style={!showStudentPass ? { WebkitTextSecurity: 'disc' } : undefined}
                          className={`flex-1 px-4 py-2.5 outline-none font-bold text-sm text-[#1B263B] font-mono ${!showStudentPass ? 'masked-pass-input' : ''}`}
                        />
                        <button
                          type="button"
                          data-testid="toggle-student-pass-btn"
                          onClick={() => setShowStudentPass((v) => !v)}
                          className="px-3 py-2.5 text-slate-400 hover:text-[#1B263B] cursor-pointer"
                          title={showStudentPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          aria-label={showStudentPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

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
                  disabled={checkingRoom || lockRemainingSec > 0}
                  data-testid="room-code-submit"
                  className="w-full bg-[#E84A27] hover:bg-[#d13f1e] disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-sm py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 shadow-xs transition"
                >
                  <span>
                    {lockRemainingSec > 0
                      ? `Chờ ${lockRemainingSec} giây`
                      : checkingRoom
                        ? 'Đang kiểm tra...'
                        : showPinFields
                          ? 'Xác nhận và vào bài'
                          : 'Vào lớp làm bài'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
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
