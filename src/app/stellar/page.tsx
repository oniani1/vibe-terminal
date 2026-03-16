import type { Metadata } from 'next';
import { StellarTerminal } from '@/components/stellar/StellarTerminal';

export const metadata: Metadata = {
  title: 'Stellar Terminal',
  description: 'A stellar-themed SOL/USD trading terminal',
};

export default function StellarPage() {
  return <StellarTerminal />;
}
