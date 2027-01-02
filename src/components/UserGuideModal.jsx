import React, { useEffect, useState } from 'react';
import ModalShell from './shared/ModalShell';
import { GAMES } from '../data/constants';
import { ALL_DATA } from '../data';
import { BookOpen, GraduationCap, Users, Sparkles, CheckCircle2 } from './Icons';

const BALANCE_EQ_COUNT = ALL_DATA.filter((it) => it.gameId === 'balance').length;

export default function UserGuideModal({ open, onClose, isTeacher = false, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || (isTeacher ? 'overview' : 'student'));

  useEffect(() => {
    if (!isTeacher && activeTab === 'teacher') {
      setActiveTab('student');
    }
  }, [isTeacher, activeTab]);

  const tabs = [
    { id: 'overview', label: `1. Tổng quan ${GAMES.length} trò chơi`, Icon: Sparkles },
    ...(isTeacher ? [{ id: 'teacher', label: '2. Hướng dẫn Giáo viên', Icon: GraduationCap }] : []),
    { id: 'student', label: isTeacher ? '3. Hướng dẫn Học sinh' : '2. Hướng dẫn Học sinh', Icon: Users },
  ];

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Hướng dẫn sử dụng ChemGames Hub v5.0"
      subtitle="SGK Kết nối tri thức với cuộc sống (Lớp 7–12)"
      maxWidthClass="max-w-4xl"
      testId="user-guide-modal"
    >
      {/* Thanh chuyển Tab */}
      <div className="px-4 sm:px-5 pt-3 bg-white border-b border-slate-200 flex flex-wrap gap-1.5 shrink-0">
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`user-guide-tab-${id}`}
              onClick={() => setActiveTab(id)}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-extrabold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'border-[#E84A27] text-[#E84A27] bg-orange-50/50'
                  : 'border-transparent text-slate-600 hover:text-[#1B263B] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Nội dung từng Tab */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 bg-[#F4F6F9] space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {activeTab === 'overview' && (
          <div className="space-y-3" data-testid="guide-panel-overview">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5">
              <div className="font-extrabold text-[#1B263B] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#E84A27]" />
                <span>Hệ thống {GAMES.length} trò chơi tương tác Hóa học 7–12 ({BALANCE_EQ_COUNT} phương trình cân bằng)</span>
              </div>
              <p className="text-xs text-slate-600">
                Toàn bộ công thức hóa học, ion, thế điện cực E°, nhiệt động học (ΔᵣH°₂₉₈, ΔfH°₂₉₈) và thể tích khí đkc (24,79 L/mol ở 25 °C, 1 bar) tuân thủ chuẩn SGK Kết nối tri thức GDPT 2018; thứ tự game được sắp xếp từ nền tảng đến nâng cao (Ch. 1 → Ch. 7 ở Hóa 10) và tự động sắp xếp theo tiến độ chương học của từng khối lớp khi lọc.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GAMES.map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#1B263B] text-xs sm:text-sm">
                      {g.num}. {g.title}
                    </span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
                      {g.levelTag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'teacher' && isTeacher && (
          <div className="space-y-3" data-testid="guide-panel-teacher">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <h3 className="font-black text-[#1B263B] text-sm">
                1. Đăng nhập Giáo viên &amp; Chế độ Giáo viên (TeacherPanel)
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                <li>
                  Đăng nhập bằng tài khoản/mật khẩu giáo viên (hoặc tùy chỉnh qua biến môi trường <code>VITE_ADMIN_USER</code>, <code>VITE_ADMIN_PASS</code>, <code>VITE_TEACHER_KEY</code> trong file <code>.env</code>).
                </li>
                <li>
                  Bật nút <b>Chế độ GV: BẬT</b> trên thanh tiêu đề để hiện khung vàng <b>TeacherPanel</b> ngay trong từng trò chơi: nhảy nhanh bất kỳ câu nào theo mã số, mở <b>Gợi ý từng bước</b> và <b>Giải thích bản chất</b> ngay khi chiếu lên bảng.
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <h3 className="font-black text-[#1B263B] text-sm">
                2. Bộ lọc bài học SGK KNTT &amp; Độ khó
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                <li>
                  Thanh <b>Bài học (SGK KNTT)</b> phân nhóm đúng theo từng <b>Chương (Ch. 1 → Ch. 7 ở Hóa 10)</b> rồi đến <b>Bài chi tiết</b> theo tiến trình SGK 7–12 (không đảo ABC), hỗ trợ <b>bấm chọn nhiều chương/bài cùng lúc</b>.
                </li>
                <li>
                  Kết hợp hàng lọc phụ <b>Độ khó</b> (<i>Cơ bản 1–2</i> / <i>Vận dụng 3</i> / <i>Nâng cao 4–5</i>) để phân hóa bài giảng ngay trên lớp.
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <h3 className="font-black text-[#1B263B] text-sm">
                3. Quản lý lớp, tạo mã phòng có hạn và mật khẩu học sinh
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                <li>
                  Ở tab <b>1 kèm 1</b>, thầy thêm nhanh từng em (hoặc bấm <b>Lấy từ lớp</b>), hệ thống tự nhớ chương và hạn lần trước để chỉ cần một bấm <b>Tạo mã và copy tin</b> gửi riêng cho từng em. Mỗi em có mã phòng riêng, không trùng nhau dù giao cùng phạm vi và hạn.
                </li>
                <li>
                  Bấm <b>Tạo mã lớp</b>: ở tab <b>Lớp của tôi</b>, thầy tạo lớp, thêm hoặc dán danh sách học sinh (hỗ trợ cả hai cột từ Excel) và tự đặt hoặc cấp ngẫu nhiên mật khẩu 4 đến 12 ký tự.
                </li>
                <li>
                  Sang tab <b>Giao bài</b>, chọn lớp (hoặc <i>Không cần mật khẩu</i>), chọn khối, chương, hạn <i>12 giờ</i> hoặc <i>24 giờ</i> rồi bấm <b>Tạo mã phòng</b>. Copy tin cho từng em hoặc cả nhóm. Link gửi học sinh không chứa mã phòng hay mật khẩu.
                </li>
                <li>
                  Nút <b>Đồng bộ màn hình</b> mặc định <b>Tắt</b> để học sinh tự làm đúng bài đã giao. Khi thầy bật, máy học sinh chỉ chuyển theo những trò và câu nằm trong phạm vi của mã phòng; nếu thầy mở bài ngoài phạm vi, máy học sinh đứng nguyên và trên máy thầy sẽ hiện thông báo. Tải lại trang hoặc đổi sang phòng khác, đồng bộ tự quay về <b>Tắt</b>.
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <h3 className="font-black text-[#1B263B] text-sm">
                4. Chốt lỗi cuối buổi &amp; Xuất phiếu bài tập (In PDF)
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                <li>
                  <b>Chốt lỗi (N):</b> Tự động ghi nhận các câu trả lời sai trong phiên học theo từng mảng kiến thức kèm cảnh báo lỗi hay nhầm, hỗ trợ nút <b>Copy nhận xét gửi Zalo</b> cho lớp/phụ huynh.
                </li>
                <li>
                  <b>Xuất phiếu:</b> Lấy đúng danh sách câu hỏi đang lọc hiện tại (5 / 10 / 15 / Tất cả), tùy chọn chừa dòng làm bài và kèm đáp án chi tiết rồi xuất thẳng sang bản in A4 / Lưu PDF.
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'student' && (
          <div className="space-y-3" data-testid="guide-panel-student">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="font-black text-[#1B263B] text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Cách làm bài &amp; Nộp kết quả cho thầy Công Tiến</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 list-disc pl-5">
                <li>
                  <b>Vào phòng bằng mã:</b> Mở đúng đường link thầy gửi, nhập mã phòng 8 ký tự (và họ tên cùng mật khẩu thầy cấp nếu phòng có mật khẩu). Chú ý giờ hết hạn ở thanh trên cùng.
                </li>
                <li>
                  <b>Đọc cảnh báo lỗi sai đặc trưng:</b> Khi chọn nhầm đáp án hoặc cân bằng/tính toán sai, khung cảnh báo màu cam sẽ chỉ ra đúng bẫy hay nhầm (ví dụ: nhầm `22,4` với `24,79` L/mol, ngược dấu `ΔᵣH°₂₉₈`, quên hệ số `2` của `H₂SO₄`, ngược cực Pin Galvani...).
                </li>
                <li>
                  <b>Gửi báo cáo qua Zalo:</b> Sau khi hoàn thành lượt chơi, bấm nút <b>Nộp kết quả cho thầy</b> (ở đầu trang hoặc cuối trang) để tự động copy tóm tắt điểm số &amp; chủ đề cần ôn lại rồi dán trực tiếp vào Zalo gửi thầy.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
        <span className="text-slate-500 font-semibold">ChemGames Hub v5.0 · design by CongTien99</span>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-[#1B263B] text-white font-extrabold cursor-pointer"
        >
          Đã hiểu
        </button>
      </div>
    </ModalShell>
  );
}
