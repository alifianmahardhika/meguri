import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[#faf8f5]/95 backdrop-blur-sm border-b border-[#e8e4dc]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-[#c0392b] text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
            廻
          </span>
          <span className="text-[#1a1a2e] font-semibold text-lg tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
            Meguri
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm text-[#4a4a6a] hover:text-[#c0392b] transition-colors"
          >
            Destinations
          </Link>
          <a
            href="https://open-meteo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#4a4a6a]/60 hover:text-[#4a4a6a] transition-colors"
          >
            Weather by Open-Meteo
          </a>
        </nav>
      </div>
    </header>
  );
}
