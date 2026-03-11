import InteractiveGlobe from '@/components/InteractiveGlobe';

export default function Home() {
  return (
    <main className="w-screen h-screen flex items-center justify-center bg-black overflow-hidden">
      <InteractiveGlobe />
    </main>
  );
}