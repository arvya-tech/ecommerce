'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BillingPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/cart');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FCFBF8] flex items-center justify-center p-6 text-center">
      <div className="space-y-4">
        <div className="w-10 h-10 border-4 border-[#1B3B22] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-600 font-sans uppercase tracking-wider">
          Redirecting to Billing & Cart Summary...
        </p>
      </div>
    </div>
  );
}
