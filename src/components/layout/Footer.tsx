export function Footer() {
  return (
    <footer className="border-t border-[#e8e4dc] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[#c0392b] text-lg font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
            廻
          </span>
          <span className="text-[#1a1a2e] font-medium text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>
            Meguri
          </span>
          <span className="text-[#4a4a6a]/50 text-xs ml-2">Japan Trip Planner</span>
        </div>
        <p className="text-xs text-[#4a4a6a]/60 text-center">
          Weather data provided by{' '}
          <a
            href="https://open-meteo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[#c0392b] transition-colors"
          >
            Open-Meteo
          </a>
          . Transport prices are indicative. Always check current fares.
        </p>
      </div>
    </footer>
  );
}
