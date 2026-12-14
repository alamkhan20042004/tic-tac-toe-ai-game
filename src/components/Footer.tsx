export function Footer() {
  return (
    <footer className="w-full border-t border-slate-800/70 bg-[#070913]/80 backdrop-blur-md mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-400">
        <p className="font-medium text-slate-300">
          Tic Tac Toe AI – Ultimate Challenge
        </p>
        <p>
          Developed by{' '}
          <span className="font-semibold neon-text-gradient">Habib Alam</span>
        </p>
      </div>
    </footer>
  );
}
