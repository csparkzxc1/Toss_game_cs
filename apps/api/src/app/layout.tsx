import type { ReactNode } from 'react';

export const metadata = {
  title: '삼매경 API',
  description: 'Backend for the 삼매경 mini-app',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
