import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Language App — Học ngoại ngữ thông minh với SRS & AI Speech',
  description:
    'Nền tảng học ngoại ngữ với lộ trình bài bản, lặp lại ngắt quãng SM-2 và luyện phát âm AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
