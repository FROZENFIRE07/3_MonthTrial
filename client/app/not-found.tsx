'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <div className="text-center">
        <h1 className="text-6xl font-bold gradient-text mb-4">404</h1>
        <p className="text-lg mb-6" style={{ color: 'var(--text-secondary)' }}>
          Page not found
        </p>
        <Link
          href="/"
          className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#0056D2] to-[#3B82F6] hover:shadow-lg transition-all"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
