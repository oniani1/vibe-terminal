import Link from 'next/link';
import { GhibliTerminal } from '@/components/GhibliTerminal';

export default function Home() {
  return (
    <>
      <GhibliTerminal />
      <Link
        href="/stellar"
        className="fixed top-6 right-6 z-[200] text-white/30 hover:text-white/60 text-xs tracking-wider transition-colors"
        style={{ fontFamily: 'monospace' }}
      >
        stellar &rarr;
      </Link>
    </>
  );
}
