import { ArrowRight } from 'lucide-react';
import { Brand } from './Brand';

interface MarketingNavProps {
  hasProjects?: boolean;
  trialsRemaining?: number;
  onStart?: () => void;
  onOpenStudio?: () => void;
}

export function MarketingNav({ hasProjects = false, trialsRemaining = 0, onStart, onOpenStudio }: MarketingNavProps) {
  const openStudio = () => {
    if (trialsRemaining > 0 && onStart) onStart();
    else if (onOpenStudio) onOpenStudio();
    else window.location.hash = 'studio';
  };

  const openPilot = () => { window.location.hash = 'contact'; };

  return (
    <nav className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-[#07100f]/76 backdrop-blur-2xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 md:px-8 xl:px-12">
        <Brand />
        <div className="hidden items-center gap-7 text-sm text-white/55 lg:flex">
          <a className="nav-link" href="#progress">Progress</a>
          <a className="nav-link" href="#workflow">Workflow</a>
          <a className="nav-link" href="#mode-a">Walkthrough</a>
          <a className="nav-link" href="#studio-preview">Studio</a>
          <a className="nav-link" href="#plans">Pilot</a>
          <a className="nav-link" href="#about">About</a>
          <a className="nav-link" href="#contact">Contact</a>
        </div>
        <div className="flex items-center gap-2.5">
          {(hasProjects || onOpenStudio) && (
            <button className="hidden rounded-full px-4 py-2 text-sm font-medium text-white/48 transition hover:bg-white/5 hover:text-white sm:block" onClick={openStudio}>
              {hasProjects ? 'Resume studio' : 'Studio demo'}
            </button>
          )}
          <button className="button-lime group" onClick={openPilot}>
            Request pilot
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
