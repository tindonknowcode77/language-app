# Hướng dẫn đọc & sửa code Frontend (`web/`)

Frontend dùng **Next.js (App Router) + React + TypeScript + Tailwind CSS**.

## Bản đồ thư mục `src/`

```text
web/src/
├── app/
│   ├── layout.tsx          # Font & khung HTML chung
│   ├── page.tsx            # Trang chính -> render <AppShell />
│   └── admin/page.tsx      # Trang quản trị
│
├── features/               # Các tính năng & tiện ích tách gọn theo từng miền
│   ├── exams/              # 🎓 Luyện thi chứng chỉ IELTS · JLPT · HSK
│   ├── roleplay/           # Cấu hình tính cách AI & chip chấm phát âm
│   ├── video/              # Parse phụ đề SRT/VTT, preset video & YouTube IFrame API
│   └── srs/                # Phân loại ngôn ngữ thẻ SRS & trạng thái ôn tập
│       ├── index.ts                # Export chính (CertExamHubView)
│       ├── CertExamHubView.tsx     # Màn hình chọn chứng chỉ, cấp độ, lọc đề
│       ├── constants.ts            # Cấu hình IELTS/JLPT/HSK, màu sắc, đổi điểm
│       └── components/
│           ├── ExamRunner.tsx          # Điều phối phòng thi, đồng hồ, nộp bài
│           ├── ListeningSection.tsx    # Trình phát audio Listening + câu hỏi
│           ├── ReadingSection.tsx      # Bố cục chia đôi bài đọc + câu hỏi
│           ├── WritingSection.tsx      # Khung viết luận, bảng số liệu, đếm từ/ký tự
│           ├── SpeakingSection.tsx     # Cue Card, thu âm micro, chuyển giọng thành chữ
│           ├── ObjectiveQuestionList.tsx # Hiển thị trắc nghiệm, T/F/NG, điền từ
│           ├── ExamResultView.tsx      # Bảng điểm, đáp án chi tiết, nhận xét AI
│           ├── ExamHistoryList.tsx     # Danh sách lịch sử làm bài
│           └── AiExamGeneratorForm.tsx # Form AI tạo đề mới theo chủ đề
│
├── hooks/                  # React hooks dùng chung
│   └── useAudioRecorder.ts # Hook ghi âm micro + nhận diện giọng nói (EN/JA/ZH)
│
├── lib/                    # Gọi API (tách theo từng miền), kiểu dữ liệu, đa ngôn ngữ
│   ├── api.ts              # Barrel gộp các API module (25 dòng)
│   ├── api-http.ts         # Hàm fetch chung + GET cache (tự gắn Bearer token)
│   ├── api-auth.ts         # API Đăng nhập, Google OAuth, Onboarding, Quản lý user
│   ├── api-curriculum.ts   # API Khóa học, Bài học, Tiến độ, Chấm phát âm AI
│   ├── api-srs.ts          # API Ôn tập thẻ ghi nhớ SM-2 & Context Quiz
│   ├── api-dictionary.ts   # API Từ điển Anh/Nhật/Trung & Admin Sync
│   ├── api-roleplay.ts     # API Hội thoại AI, Live Voice & Mẫu câu
│   ├── api-video.ts        # API Học qua Video, phụ đề & giải thích câu
│   ├── exams-api.ts        # API Luyện thi chứng chỉ IELTS / JLPT / HSK
│   ├── exam-types.ts       # Kiểu dữ liệu Luyện thi chứng chỉ
│   ├── types.ts            # Kiểu dữ liệu chung (re-export exam-types)
│   ├── tts.ts              # Đọc giọng nói trình duyệt (EN/JA/ZH) dùng chung
│   └── i18n.ts             # Nhãn giao diện song ngữ Việt / Anh
│
└── components/             # Khung ứng dụng và các màn hình khác
    ├── AppShell.tsx        # Thanh điều hướng chính & chuyển giữa các tab
    ├── AuthView.tsx        # Đăng nhập / Đăng ký
    ├── ProfileView.tsx     # Hồ sơ & thống kê XP/Streak
    ├── DictionaryView.tsx  # Từ điển Anh / Nhật / Trung
    ├── SrsReviewView.tsx   # Ôn tập SRS
    ├── RoleplayStudioView.tsx
    ├── VideoLearnView.tsx
    └── ui/                 # Các component nút bấm / input cơ bản
```

## Muốn sửa tính năng nào thì mở file nào?

| Việc cần sửa | Mở file |
| --- | --- |
| Đổi menu / thêm tab trên thanh điều hướng | `src/components/AppShell.tsx` & `src/lib/i18n.ts` |
| Sửa giao diện chọn IELTS / JLPT / HSK | `src/features/exams/CertExamHubView.tsx` |
| Sửa trình phát Audio phần Nghe | `src/features/exams/components/ListeningSection.tsx` |
| Sửa giao diện chia đôi phần Đọc | `src/features/exams/components/ReadingSection.tsx` |
| Sửa khung viết bài / đếm từ / ký tự | `src/features/exams/components/WritingSection.tsx` |
| Sửa thu âm Speaking / Cue Card | `src/features/exams/components/SpeakingSection.tsx` |
| Sửa bảng điểm / đáp án sau khi nộp | `src/features/exams/components/ExamResultView.tsx` |
| Sửa lỗi giọng đọc TTS hoặc thu âm micro | `src/lib/tts.ts` hoặc `src/hooks/useAudioRecorder.ts` |
| Thêm hoặc sửa nội dung câu hỏi thi | `backend/src/modules/exams/data/` |

## Quy ước giữ code đơn giản

1. **Mỗi file 1 nhiệm vụ** (nên giữ khoảng 100–300 dòng). Khi 1 phần giao diện dài hơn ~350 dòng, tách thành component con trong `components/`.
2. **Dùng lại tiện ích chung**: gọi `speakText` / `playDialogueScript` từ `src/lib/tts.ts` và `useAudioRecorder` từ `src/hooks/useAudioRecorder.ts` thay vì tự viết lại Web Speech API hay `MediaRecorder`.
3. **Luôn chạy `npm run typecheck`** trước khi xong để đảm bảo không sót lỗi TypeScript.

