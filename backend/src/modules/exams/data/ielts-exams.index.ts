import type {
  ExamCertMeta,
  ExamCertType,
  ExamLevelMeta,
  ExamTemplate,
} from '../exams.types';
import { FOUNDATION_EXAMS } from './ielts-foundation.data';
import { INTERMEDIATE_EXAMS } from './ielts-intermediate.data';
import { UPPER_EXAMS } from './ielts-upper.data';
import { ADVANCED_EXAMS } from './ielts-advanced.data';
import { JLPT_EXAMS } from './jlpt-exams.data';
import { HSK_EXAMS } from './hsk-exams.data';

export const CERT_METAS: ExamCertMeta[] = [
  {
    id: 'ielts',
    language: 'en',
    name: 'IELTS',
    labelVi: 'IELTS · Tiếng Anh',
    labelEn: 'IELTS · English',
    subtitleVi: 'Band 4.0 – 9.0 · Listening, Reading, Writing, Speaking',
    subtitleEn: 'Band 4.0 – 9.0 · Listening, Reading, Writing, Speaking',
    maxScore: 9,
    passScore: 6.0,
    scoreUnitVi: 'Band',
    scoreUnitEn: 'Band',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    accent: 'indigo',
  },
  {
    id: 'jlpt',
    language: 'ja',
    name: 'JLPT',
    labelVi: 'JLPT · Tiếng Nhật',
    labelEn: 'JLPT · Japanese',
    subtitleVi:
      'N5 – N1 · Từ vựng & Kanji (文字・語彙), Ngữ pháp (文法), Đọc hiểu (読解), Nghe hiểu (聴解)',
    subtitleEn:
      'N5 – N1 · Vocabulary & Kanji, Grammar, Reading & Listening',
    maxScore: 180,
    passScore: 90,
    scoreUnitVi: 'điểm',
    scoreUnitEn: 'pts',
    skills: ['vocabulary', 'grammar', 'reading', 'listening'],
    accent: 'rose',
  },
  {
    id: 'hsk',
    language: 'zh',
    name: 'HSK',
    labelVi: 'HSK · Tiếng Trung',
    labelEn: 'HSK · Chinese',
    subtitleVi: 'HSK 1 – 6 & HSKK · 听力 (Nghe), 阅读 (Đọc), 书写 (Viết), 口语 (Nói)',
    subtitleEn: 'HSK 1 – 6 & HSKK · Listening, Reading, Writing & Speaking',
    maxScore: 300,
    passScore: 180,
    scoreUnitVi: 'điểm',
    scoreUnitEn: 'pts',
    skills: ['listening', 'reading', 'writing', 'speaking'],
    accent: 'amber',
  },
];

export const CERT_META_BY_ID = new Map<ExamCertType, ExamCertMeta>(
  CERT_METAS.map((c) => [c.id, c]),
);

export const IELTS_LEVELS: ExamLevelMeta[] = [
  {
    id: 'foundation',
    cert: 'ielts',
    language: 'en',
    bandRange: '4.0 – 5.0',
    minBand: 4.0,
    maxBand: 5.0,
    cefr: 'A2 – B1',
    labelVi: 'Foundation · Band 4.0–5.0',
    labelEn: 'Foundation · Band 4.0–5.0',
    descriptionVi:
      'Làm quen cấu trúc IELTS với hội thoại đời sống, đoạn đọc cơ bản, luận ngắn 150+ từ và Speaking Part 1–2.',
    descriptionEn:
      'Build IELTS fundamentals with everyday dialogues, accessible readings, 150+ word essays, and Speaking Parts 1–2.',
    badgeColor: 'emerald',
  },
  {
    id: 'intermediate',
    cert: 'ielts',
    language: 'en',
    bandRange: '5.5 – 6.5',
    minBand: 5.5,
    maxBand: 6.5,
    cefr: 'B1 – B2',
    labelVi: 'Intermediate · Band 5.5–6.5',
    labelEn: 'Intermediate · Band 5.5–6.5',
    descriptionVi:
      'Mức mục tiêu phổ biến cho đại học/công việc: bẫy distractor Section 3, Academic Reading, Writing Task 1+2 và Speaking Part 2–3.',
    descriptionEn:
      'Target band for university & work: Section 3 distractors, Academic Reading, Task 1+2 Writing, and Speaking Parts 2–3.',
    badgeColor: 'sky',
  },
  {
    id: 'upper',
    cert: 'ielts',
    language: 'en',
    bandRange: '7.0 – 7.5',
    minBand: 7.0,
    maxBand: 7.5,
    cefr: 'C1',
    labelVi: 'Upper · Band 7.0–7.5',
    labelEn: 'Upper · Band 7.0–7.5',
    descriptionVi:
      'Nâng cao tư duy học thuật với bài giảng Section 4, Passage 3 suy luận, luận đa chiều và lập luận Speaking sắc bén.',
    descriptionEn:
      'Advance academic rigor with Section 4 lectures, inference-heavy Passage 3, policy essays, and nuanced speaking.',
    badgeColor: 'violet',
  },
  {
    id: 'advanced',
    cert: 'ielts',
    language: 'en',
    bandRange: '8.0 – 9.0',
    minBand: 8.0,
    maxBand: 9.0,
    cefr: 'C1 – C2',
    labelVi: 'Advanced · Band 8.0–9.0',
    labelEn: 'Advanced · Band 8.0–9.0',
    descriptionVi:
      'Thử thách đỉnh cao với hội thảo chuyên sâu, văn bản kinh tế học phức tạp, tổng hợp số liệu nâng cao và diễn đạt tinh tế.',
    descriptionEn:
      'Mastery-level symposium listening, dense academic passages, complex data synthesis, and idiomatic speaking.',
    badgeColor: 'amber',
  },
];

export const JLPT_LEVELS: ExamLevelMeta[] = [
  {
    id: 'jlpt_n5',
    cert: 'jlpt',
    language: 'ja',
    bandRange: 'JLPT N5',
    minBand: 3.5,
    maxBand: 5.5,
    cefr: 'A1',
    labelVi: 'JLPT N5 · Sơ cấp',
    labelEn: 'JLPT N5 · Beginner',
    descriptionVi:
      'Từ vựng & Kanji N5, trợ từ & ngữ pháp căn bản, đọc đoạn ngắn và nghe hiểu hội thoại đời sống.',
    descriptionEn:
      'N5 Vocabulary & Kanji, foundational grammar, short readings, and everyday listening.',
    badgeColor: 'emerald',
  },
  {
    id: 'jlpt_n4',
    cert: 'jlpt',
    language: 'ja',
    bandRange: 'JLPT N4',
    minBand: 4.5,
    maxBand: 6.5,
    cefr: 'A2',
    labelVi: 'JLPT N4 · Sơ trung cấp',
    labelEn: 'JLPT N4 · Elementary',
    descriptionVi:
      'Kanji sơ trung cấp, ngữ pháp thể điều kiện/bị động/sai khiến, đọc thông báo và nghe hội thoại làm thêm.',
    descriptionEn:
      'Elementary Kanji/Vocab, conditional/passive grammar, notices reading, and workplace listening.',
    badgeColor: 'sky',
  },
  {
    id: 'jlpt_n3',
    cert: 'jlpt',
    language: 'ja',
    bandRange: 'JLPT N3',
    minBand: 5.5,
    maxBand: 7.5,
    cefr: 'B1',
    labelVi: 'JLPT N3 · Trung cấp',
    labelEn: 'JLPT N3 · Intermediate',
    descriptionVi:
      'Từ vựng & Kanji báo chí, ngữ pháp trung cấp (～につれて・～おかげで), đọc trung văn và nghe công sở.',
    descriptionEn:
      'Intermediate Kanji/Vocab, N3 grammar patterns, social-trend reading, and workplace listening.',
    badgeColor: 'indigo',
  },
  {
    id: 'jlpt_n2',
    cert: 'jlpt',
    language: 'ja',
    bandRange: 'JLPT N2',
    minBand: 6.5,
    maxBand: 8.5,
    cefr: 'B2',
    labelVi: 'JLPT N2 · Trung cao cấp',
    labelEn: 'JLPT N2 · Upper-Int',
    descriptionVi:
      'Chuẩn du học & việc làm: Kanji Hán-Nhật nâng cao, ngữ pháp N2 (～にほかならない・～つつ), đọc lập luận và nghe họp.',
    descriptionEn:
      'Business & university standard: advanced Kanji, N2 grammar, argumentative reading, and meeting listening.',
    badgeColor: 'violet',
  },
  {
    id: 'jlpt_n1',
    cert: 'jlpt',
    language: 'ja',
    bandRange: 'JLPT N1',
    minBand: 7.5,
    maxBand: 9.0,
    cefr: 'C1',
    labelVi: 'JLPT N1 · Cao cấp',
    labelEn: 'JLPT N1 · Advanced',
    descriptionVi:
      'Cấp độ cao nhất: Kanji học thuật & quán dụng ngữ, ngữ pháp N1 sắc thái tinh tế, đọc phê bình và nghe diễn thuyết.',
    descriptionEn:
      'Highest JLPT tier: academic Kanji/idioms, nuanced N1 grammar, critical reading, and lecture listening.',
    badgeColor: 'rose',
  },
];

export const HSK_LEVELS: ExamLevelMeta[] = [
  {
    id: 'hsk_1_2',
    cert: 'hsk',
    language: 'zh',
    bandRange: 'HSK 1–2',
    minBand: 3.5,
    maxBand: 5.5,
    cefr: 'A1 – A2',
    labelVi: 'HSK 1–2 · Sơ cấp',
    labelEn: 'HSK 1–2 · Beginner',
    descriptionVi:
      'Giao tiếp mua sắm, sinh hoạt hằng ngày, đọc đoạn văn ngắn, viết 80+ chữ Hán và HSKK Sơ cấp.',
    descriptionEn:
      'Shopping and daily life dialogues, short passages, 80+ char writing, and HSKK Beginner.',
    badgeColor: 'emerald',
  },
  {
    id: 'hsk_3',
    cert: 'hsk',
    language: 'zh',
    bandRange: 'HSK 3',
    minBand: 4.5,
    maxBand: 6.5,
    cefr: 'B1',
    labelVi: 'HSK 3 · Trung cấp nền tảng',
    labelEn: 'HSK 3 · Lower-Int',
    descriptionVi:
      'Lập kế hoạch du lịch, thói quen sống khỏe, viết đoạn 120+ chữ dùng liên từ và kể chuyện HSKK Trung cấp.',
    descriptionEn:
      'Travel planning, healthy habits, 120+ char writing with connectors, and HSKK Intermediate speaking.',
    badgeColor: 'sky',
  },
  {
    id: 'hsk_4',
    cert: 'hsk',
    language: 'zh',
    bandRange: 'HSK 4',
    minBand: 5.5,
    maxBand: 7.5,
    cefr: 'B2',
    labelVi: 'HSK 4 · Chuẩn Du học ĐH',
    labelEn: 'HSK 4 · University',
    descriptionVi:
      'Giao tiếp công sở, công nghệ đô thị, viết luận so sánh 200+ chữ Hán và trình bày quan điểm trôi chảy.',
    descriptionEn:
      'Workplace communication, urban tech readings, 200+ char essays, and clear opinion speaking.',
    badgeColor: 'indigo',
  },
  {
    id: 'hsk_5',
    cert: 'hsk',
    language: 'zh',
    bandRange: 'HSK 5',
    minBand: 6.5,
    maxBand: 8.5,
    cefr: 'C1',
    labelVi: 'HSK 5 · Báo chí & Công việc',
    labelEn: 'HSK 5 · Advanced-Int',
    descriptionVi:
      'Phỏng vấn chuyên gia, bình luận văn hóa–xã hội nhiều thành ngữ, nghị luận 260+ chữ và HSKK Cao cấp.',
    descriptionEn:
      'Expert interviews, idiomatic commentary, 260+ char argumentative writing, and HSKK Advanced.',
    badgeColor: 'violet',
  },
  {
    id: 'hsk_6',
    cert: 'hsk',
    language: 'zh',
    bandRange: 'HSK 6',
    minBand: 7.5,
    maxBand: 9.0,
    cefr: 'C2',
    labelVi: 'HSK 6 · Thành thạo C2',
    labelEn: 'HSK 6 · Mastery C2',
    descriptionVi:
      'Cấp độ cao nhất: tọa đàm quy hoạch sinh thái, bài nghị luận hàn lâm, viết sâu 400+ chữ và biện luận C2.',
    descriptionEn:
      'Highest HSK tier: academic symposia, C2 media criticism, 400+ char scholarly essays, and C2 debate.',
    badgeColor: 'amber',
  },
];

export const ALL_EXAM_LEVELS: ExamLevelMeta[] = [
  ...IELTS_LEVELS,
  ...JLPT_LEVELS,
  ...HSK_LEVELS,
];

export const ALL_IELTS_EXAMS: ExamTemplate[] = [
  ...FOUNDATION_EXAMS,
  ...INTERMEDIATE_EXAMS,
  ...UPPER_EXAMS,
  ...ADVANCED_EXAMS,
].map((e) => ({ ...e, language: 'en' as const }));

export const ALL_CERT_EXAMS: ExamTemplate[] = [
  ...ALL_IELTS_EXAMS,
  ...JLPT_EXAMS,
  ...HSK_EXAMS,
];

export const IELTS_EXAM_BY_ID = new Map<string, ExamTemplate>(
  ALL_CERT_EXAMS.map((exam) => [exam.id, exam]),
);

export const EXAM_BY_ID = IELTS_EXAM_BY_ID;

export const IELTS_LEVEL_BY_ID = new Map<string, ExamLevelMeta>(
  ALL_EXAM_LEVELS.map((lvl) => [lvl.id, lvl]),
);

export const LEVEL_BY_ID = IELTS_LEVEL_BY_ID;
