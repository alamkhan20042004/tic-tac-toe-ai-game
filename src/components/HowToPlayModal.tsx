import { X } from 'lucide-react';
import { useEffect } from 'react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-2xl max-w-md w-full p-6 animate-banner-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <h2
            id="rules-modal-title"
            className="font-display text-xl font-bold text-white"
          >
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-semibold text-sky-300 mb-1">Objective</h3>
            <p>
              Align three of your marks (X or O) horizontally, vertically, or
              diagonally on the 3×3 grid before your opponent does.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-purple-300 mb-1">
              Difficulty Levels
            </h3>
            <ul className="space-y-1.5 text-slate-300">
              <li>
                <span className="font-semibold text-white">Easy:</span> The
                computer picks random open squares.
              </li>
              <li>
                <span className="font-semibold text-white">Medium:</span> Blocks
                obvious threats and takes winning openings when spotted.
              </li>
              <li>
                <span className="font-semibold text-white">Hard:</span> Powered
                by the Minimax search algorithm—guaranteed unbeatable. At best,
                you can force a draw.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-100 mb-1">
              Keyboard Shortcuts
            </h3>
            <p className="text-slate-400">
              Use keys <span className="font-mono text-slate-200">1–9</span> to
              place a mark directly on squares 1 through 9, or press{' '}
              <span className="font-mono text-slate-200">R</span> to restart the
              round.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="neon-gradient-btn px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
