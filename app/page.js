'use client';
import dynamic from 'next/dynamic';

const CFONextGenGame = dynamic(
  () => import('../components/CFONextGenGame'),
  { ssr: false }
);

export default function Home() {
  return <CFONextGenGame />;
}
