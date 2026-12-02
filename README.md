# ChemGames Hub — Bản v4.5 (Full KNTT 9–12, Modular)

Dự án đã được tách gọn từ file đơn 7.788 dòng thành kiến trúc module rõ ràng, dễ nâng cấp dữ liệu từng lớp và dễ nhúng vào bất kỳ website nào.

## 1. Cấu trúc thư mục

```text
chemgames-hub-v4.5/
├── src/
│   ├── App.jsx                   # Khung chính + hỗ trợ tham số URL (?grade, ?game, ?teacher)
│   ├── data/
│   │   ├── curriculum.js         # Mục lục chuẩn SGK KNTT 9–12
│   │   ├── constants.js          # Cấu hình 11 game, bảng nguyên tố, bộ lọc lớp
│   │   ├── grade9.js             # Dữ liệu KHTN 9 (55 học liệu) — Sửa/thêm bài lớp 9 ở đây
│   │   ├── grade10.js            # Dữ liệu Hóa 10 (86 học liệu) — Sửa/thêm bài lớp 10 ở đây
│   │   ├── grade11.js            # Dữ liệu Hóa 11 (95 học liệu) — Sửa/thêm bài lớp 11 ở đây
│   │   ├── grade12.js            # Dữ liệu Hóa 12 (100 học liệu) — Sửa/thêm bài lớp 12 ở đây
│   │   └── index.js              # Gộp tự động toàn bộ dữ liệu
│   ├── utils/
│   │   └── helpers.jsx           # Âm thanh, đồng hồ đếm ngược, thuật toán hỗ trợ
│   └── components/
│       ├── Icons.jsx             # Toàn bộ icon SVG nội tuyến (không phụ thuộc thư viện ngoài)
│       ├── SharedUI.jsx          # TeacherPanel, GameHUD, QuickGuideCard
│       └── games/                # 11 file độc lập cho 11 trò chơi
└── embed-example.html            # Mẫu code nhúng <iframe> vào website
```

## 2. Chạy thử trên máy cá nhân

```bash
npm install
npm run dev
```

## 3. Đưa lên web miễn phí & Nhúng vào website của bạn

### Cách A — Deploy lên Vercel / Netlify rồi nhúng `<iframe>` (Nhanh nhất, dùng được cho WordPress, Google Sites, Wix, HTML thuần...)
1. Đưa thư mục này lên GitHub, sau đó vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repo → bấm **Deploy** (Vercel tự nhận Vite, không cần cấu hình).
2. Lấy link vừa deploy (ví dụ `https://chemgames-hub.vercel.app`) rồi dán đoạn sau vào bất kỳ trang nào trên web của bạn:

```html
<iframe
  src="https://chemgames-hub.vercel.app/"
  style="width: 100%; height: 860px; border: 0; border-radius: 16px;"
  allowfullscreen
></iframe>
```

**Mẹo nhúng theo từng lớp / từng bài giảng:**
- Nhúng riêng Lớp 10: `https://chemgames-hub.vercel.app/?grade=10`
- Nhúng thẳng Game Vẽ Ô lượng tử: `https://chemgames-hub.vercel.app/?grade=10&game=orbital`
- Mở sẵn Chế độ Giáo viên: `https://chemgames-hub.vercel.app/?grade=12&teacher=1`

### Cách B — Nhúng trực tiếp nếu web của bạn đã viết bằng React / Next.js
1. Copy toàn bộ thư mục `src/data`, `src/utils`, `src/components` và `src/App.jsx` (đổi tên thành `ChemGamesHub.jsx`) vào dự án web của bạn.
2. Trong Next.js App Router, thêm dòng `'use client';` ở dòng đầu tiên của `ChemGamesHub.jsx` rồi gọi `<ChemGamesHub />` trong trang bất kỳ.

## 4. Cách nâng cấp dữ liệu về sau
- Muốn thêm câu hỏi hoặc chất mới cho lớp nào, chỉ cần mở đúng file `src/data/grade9.js` ... `src/data/grade12.js`, copy 1 object mẫu trong đó và sửa nội dung.
- Nếu nhờ AI viết thêm bài, chỉ cần gửi **đúng 1 file lớp đó** (nhẹ hơn 5–8 lần so với file gốc) nên AI viết nhanh và không bị cắt code.
