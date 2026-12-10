export type Locale = 'vi' | 'en';

const dictionaries = {
  vi: {
    'app.title': 'Language App',
    'tabs.curriculum': 'Lộ trình',
    'tabs.lesson': 'Bài học',
    'tabs.srs': 'Ôn tập SRS',
    'tabs.profile': 'Hồ sơ',
    'auth.welcome': 'Chào mừng trở lại',
    'auth.signIn': 'Đăng nhập',
    'auth.register': 'Đăng ký',
    'auth.signOut': 'Đăng xuất',
    'auth.email': 'Email',
    'auth.password': 'Mật khẩu',
    'auth.displayName': 'Tên hiển thị',
    'curriculum.courses': 'Khóa học của bạn',
    'curriculum.startLesson': 'Học ngay',
    'curriculum.minutes': '{{count}} phút',
    'lesson.listen': 'Nghe phát âm',
    'lesson.next': 'Tiếp theo',
    'lesson.finish': 'Hoàn thành bài học',
    'lesson.completed': 'Hoàn thành! Điểm số: {{score}}%',
    'srs.dueTitle': 'Thẻ cần ôn hôm nay ({{count}})',
    'srs.showAnswer': 'Hiện đáp án',
    'srs.empty': 'Bạn đã hoàn thành toàn bộ thẻ ôn tập hôm nay!',
    'srs.again': 'Học lại',
    'srs.hard': 'Khó',
    'srs.good': 'Tốt',
    'srs.easy': 'Dễ',
    'profile.streak': 'Chuỗi ngày học',
    'profile.xp': 'Điểm kinh nghiệm',
    'profile.dailyGoal': 'Mục tiêu mỗi ngày',
    'profile.language': 'Ngôn ngữ giao diện',
  },
  en: {
    'app.title': 'Language App',
    'tabs.curriculum': 'Curriculum',
    'tabs.lesson': 'Lesson',
    'tabs.srs': 'SRS Review',
    'tabs.profile': 'Profile',
    'auth.welcome': 'Welcome back',
    'auth.signIn': 'Sign In',
    'auth.register': 'Create Account',
    'auth.signOut': 'Sign Out',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.displayName': 'Display Name',
    'curriculum.courses': 'Your Courses',
    'curriculum.startLesson': 'Start Lesson',
    'curriculum.minutes': '{{count}} min',
    'lesson.listen': 'Play Audio',
    'lesson.next': 'Next',
    'lesson.finish': 'Complete Lesson',
    'lesson.completed': 'Completed! Score: {{score}}%',
    'srs.dueTitle': 'Cards due today ({{count}})',
    'srs.showAnswer': 'Show Answer',
    'srs.empty': 'You have reviewed all due cards for today!',
    'srs.again': 'Again',
    'srs.hard': 'Hard',
    'srs.good': 'Good',
    'srs.easy': 'Easy',
    'profile.streak': 'Day Streak',
    'profile.xp': 'Total XP',
    'profile.dailyGoal': 'Daily Goal',
    'profile.language': 'Interface Language',
  },
} as const;

export type TranslationKey = keyof typeof dictionaries.en;

let currentLocale: Locale = 'vi';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(
  key: TranslationKey,
  params?: Record<string, string | number>,
  locale: Locale = currentLocale,
): string {
  const template: string = dictionaries[locale][key] ?? dictionaries.en[key] ?? key;
  if (!params) return template;

  return Object.entries(params).reduce(
    (result, [paramKey, value]) =>
      result.replace(new RegExp(`\\{\\{${paramKey}\\}\\}`, 'g'), String(value)),
    template,
  );
}
