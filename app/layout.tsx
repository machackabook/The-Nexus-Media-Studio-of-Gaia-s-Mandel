import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Nexus AI Studio',
  description: 'The unified creative intelligence pipeline.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-[#09090b] text-white antialiased selection:bg-cyan-500/30`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
