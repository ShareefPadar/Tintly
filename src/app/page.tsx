import { Suspense } from 'react';
import TintlyApp from '@/components/TintlyApp';

export default function Home() {
  return (
    <div className="font-[family-name:var(--font-geist-sans)]">
      <Suspense fallback={<div>Loading...</div>}>
        <TintlyApp />
      </Suspense>
    </div>
  );
}
