export function PausedBanner() {
  return (
    <div className="max-w-3xl mx-auto mb-6 border border-amber-400 bg-amber-400/5 px-4 py-3 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
        ⏸ Tournament Paused — results shown are up to date, play is temporarily on hold
      </p>
    </div>
  );
}
