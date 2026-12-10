import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Hungeo — Học ngoại ngữ thông minh cùng Heo AI',
  description:
    'Hungeo — Nền tảng học ngoại ngữ tương tác cùng Heo AI, hội thoại thực tế và lặp lại ngắt quãng SM-2.',
  icons: {
    icon: '/hungeo-logo.webp',
    shortcut: '/hungeo-logo.webp',
    apple: '/hungeo-logo.webp',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
