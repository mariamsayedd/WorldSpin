import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import StarField from '@/components/StarField';
import './globals.css';

export const metadata: Metadata = {
  title: 'WorldSpin',
  description: 'Interactive 3D geography learning app',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="relative h-screen w-screen overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 48% 38%, #0d1b30 0%, #07101e 55%, #040810 100%)',
          fontFamily: 'Nunito, system-ui, sans-serif',
        }}
      >
        <StarField />

        <div
          className="pointer-events-none absolute"
          aria-hidden
          style={{
            left: '50%',
            top: '44%',
            transform: 'translate(-50%, -50%)',
            width: '65vw',
            height: '65vw',
            maxWidth: 800,
            maxHeight: 800,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(20,60,130,0.08) 0%, transparent 65%)',
          }}
        />

        <div className="absolute inset-0 z-10">{children}</div>

        <Navigation />
      </body>
    </html>
  );
}