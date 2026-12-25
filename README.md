# Hungeo — Ứng dụng Học Ngoại Ngữ & Luyện Thi Chứng Chỉ (EN · JA · ZH)

Ứng dụng web & backend giúp học **Tiếng Anh, Tiếng Nhật, Tiếng Trung** kèm luyện thi chứng chỉ **IELTS, JLPT (N5–N1), HSK (1–6 & HSKK)** đủ 4 kỹ năng Nghe · Đọc · Viết · Nói.

## Cấu trúc tổng thể

```text
language-app/
├── backend/                # NestJS + MongoDB (Mongoose) API server (cổng 3000)
│   └── src/
│       ├── app.module.ts   # Nơi gắn tất cả các module backend
│       ├── main.ts         # Cấu hình CORS, ValidationPipe, giới hạn body 15MB cho audio
│       └── modules/
│           ├── auth/       # Đăng nhập, đăng ký, JWT, Google OAuth
│           ├── users/      # Hồ sơ người dùng, XP, chuỗi ngày học (streak)
│           ├── exams/      # Luyện thi chứng chỉ IELTS, JLPT, HSK (70 đề + AI chấm/tạo đề)
│           ├── roleplay/   # Hội thoại AI & Mẫu câu nói
│           ├── video/      # Học qua video YouTube / phụ đề
│           ├── dictionary/ # Từ điển Anh / Nhật / Trung
│           ├── srs/        # Ôn tập thẻ ghi nhớ SM-2
│           └── ai-speech/  # Chấm phát âm AI
│
└── web/                    # Next.js 15 + React 19 + Tailwind CSS (cổng 3001)
    └── README.md           # Hướng dẫn chi tiết cách đọc & sửa code frontend
```

## Chạy dự án ở máy local

1. **Cài dependencies (lần đầu):**
   ```powershell
   cd backend; npm install
   cd ..\web; npm install
   ```
2. **Cấu hình môi trường:**
   - Sao chép `backend/.env.example` → `backend/.env` (cần `MONGODB_URI`, `JWT_SECRET`, tùy chọn `GEMINI_API_KEY` để bật AI chấm Writing/Speaking & tạo đề).
   - Sao chép `web/.env.example` → `web/.env.local` (mặc định gọi `http://localhost:3000/api`).
3. **Khởi chạy 2 server:**
   ```powershell
   # Terminal 1 — Backend (http://localhost:3000)
   cd backend; npm run start:dev

   # Terminal 2 — Frontend (http://localhost:3001)
   cd web; npm run dev
   ```

## Kiểm tra nhanh trước khi commit

```powershell
# Kiểm tra Backend (build + unit tests)
cd backend; npm run build; npm test

# Kiểm tra Frontend (TypeScript)
cd web; npm run typecheck
```

