import Link from 'next/link';
import { Store } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white mb-4 shadow-md">
        <Store className="w-6 h-6" />
      </div>
      <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Page Not Found</h2>
      <p className="text-sm text-slate-600 mb-6">Could not find requested resource.</p>
      <Link href="/" className="btn-primary text-xs">
        Return Home
      </Link>
    </div>
  );
}
