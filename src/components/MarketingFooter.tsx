import { ArrowUpRight } from 'lucide-react';
import { Brand } from './Brand';

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#07100f] py-10">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 md:grid-cols-[1fr_1.35fr_auto] md:items-center md:px-8">
        <div>
          <Brand />
          <a className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.17em] text-white/32 transition hover:text-emerald-200" href="https://www.cognexon.in/" target="_blank" rel="noreferrer">
            A Cognexon product <ArrowUpRight className="size-3" />
          </a>
        </div>
        <p className="max-w-xl text-xs leading-5 text-white/30">Concept visualization only. Dimensions, structural changes, electrical, plumbing and fabrication work require qualified professional verification.</p>
        <div className="text-xs text-white/28">© 2026 PropertyTour360</div>
      </div>
    </footer>
  );
}
