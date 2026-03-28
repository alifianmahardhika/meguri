import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-32 text-center">
      <p className="text-7xl mb-6">🗺️</p>
      <h1
        className="text-4xl font-bold text-[#1a1a2e] mb-4"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        Page not found
      </h1>
      <p className="text-[#4a4a6a] mb-8">The path you're looking for doesn't exist.</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-[#c0392b] text-white rounded-full font-medium hover:bg-[#e74c3c] transition-colors"
      >
        ← Back to Meguri
      </Link>
    </div>
  );
}
