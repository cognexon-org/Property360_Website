import { Box } from 'lucide-react';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <button
      type="button"
      className="group inline-flex items-center gap-3 text-left"
      onClick={() => {
        window.location.hash = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      aria-label="PropertyTour360 home"
    >
      <span className="relative grid size-10 place-items-center overflow-hidden rounded-[14px] border border-emerald-200/20 bg-emerald-300/10 shadow-glow">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_35%_20%,rgba(140,255,218,.45),transparent_45%)]" />
        <Box className="relative size-5 text-emerald-100 transition-transform duration-500 group-hover:rotate-12" strokeWidth={1.8} />
      </span>
      {!compact && (
        <span>
          <span className="block font-display text-[15px] font-semibold tracking-[-0.02em] text-white">PropertyTour<span className="text-emerald-300">360</span></span>
          <span className="block text-[9px] uppercase tracking-[0.25em] text-white/35">Spatial intelligence</span>
        </span>
      )}
    </button>
  );
}
