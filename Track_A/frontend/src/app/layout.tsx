import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'Task Hub — Personal Task Manager',
  description: 'A calm, focused space to manage your work.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="noise-bg" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}