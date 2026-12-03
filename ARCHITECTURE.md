# Kiến trúc & Quy chuẩn phát triển ChemGames Hub (KNTT GDPT 2018)

Tài liệu này quy định các nguyên tắc bắt buộc cho mọi mở rộng, sửa lỗi và bảo trì dự án **ChemGames Hub**.

---

## 1. Phân quyền & Tách bạch khối lớp (Auth-ready)

- Toàn bộ ứng dụng sử dụng cấu hình truy cập thống nhất từ `src/App.jsx`:
  ```js
  userAccess = {
    role: 'teacher',          // 'student' | 'teacher' | 'admin'
    lockedGrade: null,        // null (mở) hoặc 8 | 9 | 10 | 11 | 12 (khóa cứng theo khối)
    allowedGrades: [8, 9, 10, 11, 12],
  }
  ```
- **Quy tắc khóa lớp (`lockedGrade !== null`)**:
  - Sidebar, Trang chủ và mọi bộ lọc nội bộ bên trong các game (như `IsomerGame`, `NomenclatureGame`) **tự động ẩn nút `"Tất cả"`** và ẩn toàn bộ các khối lớp khác.
  - Tham số URL `?grade=` trái phép (khác `lockedGrade` hoặc nằm ngoài `allowedGrades`) bị bỏ qua và không thể vượt quyền qua URL.
  - `filteredByGame` luôn lọc theo quyền khối lớp trước khi áp dụng bộ lọc giao diện.
  - Prop `lockedGrade` và `allowedGrades` được truyền thống nhất từ `App.jsx` xuống toàn bộ 11 game.
- **Tách riêng dữ liệu theo khối**:
  - Dữ liệu từng khối đặt tách biệt tại `src/data/grade9.js` → `src/data/grade12.js` (cấu trúc mở cho `grade8.js`) và `src/data/nomenclatureData.js`.
  - Mỗi học liệu mới **bắt buộc** khai báo `grade`, `chapterId` và `lesson` (mã bài khớp với `CURRICULUM_TREE` trong `src/data/curriculumKNTT.js`).

---

## 2. Khung chương trình dùng chung (`curriculumKNTT.js`)

- **Nguồn chân lý duy nhất (Single Source of Truth)**: `src/data/curriculumKNTT.js` (cây `grade → chapters → lessons`, mỗi bài gồm `{ id, code, title, isOrganic?, chapterId }`) chuẩn tên chương và tên bài theo **SGK Kết nối tri thức với cuộc sống (GDPT 2018)**.
- **Không hardcode** mảng tên bài học hay danh sách chương riêng lẻ trong component; mọi dropdown, bộ lọc 2 tầng (Lớp → Bài) và nhãn chương đều đọc trực tiếp từ `curriculumKNTT.js` qua các helper (`getChaptersByGrade`, `getLessonsByGrade`, `findLessonById`).

---

## 3. Quy chuẩn kỹ thuật & Hóa học

- **Định dạng Hóa học chuẩn**:
  - Bắt buộc dùng **Unicode chỉ số trên/dưới** (`H₂O`, `C₆H₁₂`, `CH₃`, `MgF₂`, `Fe³⁺`, `t°nc`, `t°s`) — **không dùng LaTeX** (`$...$`, `_{}`) trong UI và data.
  - Tuân thủ danh pháp tiếng Anh **IUPAC** và quy ước **GDPT 2018** (alkane, alkene, alkyne, arene, ethylic alcohol, acetic acid, sodium chloride...).
- **Tách bạch Data và Presentation**:
  - Tuyệt đối không trộn mã màu HEX, kích thước CSS, hay class Tailwind vào file dữ liệu Hóa học trong `src/data/`.
  - Giao diện tự ánh xạ theme thông qua object theme riêng (ví dụ `BOND_COMPARISON_THEME` trong `bondComparisonData.js` tách riêng khỏi dữ liệu nhiệt độ sôi/nóng chảy và bộ câu hỏi).
- **An toàn hệ thống & Hiệu năng**:
  - Giữ singleton `AudioContext` + `resume()` khi `'suspended'` trong `src/utils/helpers.jsx`.
  - Giữ bộ đếm giờ (`useGameTimer`) chạy theo đồng hồ thực `Date.now()` + `visibilitychange` (chống trôi tick / gian lận khi ẩn tab).
  - Giữ guard `scoredIds` / `scoredSigs` / `scoredMatchIds` ở mọi game để mỗi câu/mục chỉ cộng điểm đúng 1 lần qua `onScore`.
  - Bọc `ErrorBoundary` toàn cục ở `src/main.jsx` và theo từng game với `resetKey` ở `src/App.jsx`.
  - Tách chunk 11 game bằng `React.lazy` + `Suspense` để giữ kích thước bundle khởi đầu nhỏ gọn, và tách các component chia sẻ (`StructureView`, `StructureZoomModal`) vào `src/components/shared/`.
