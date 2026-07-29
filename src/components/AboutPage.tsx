import { ArrowRight, ArrowUpRight, Boxes, BrainCircuit, Layers3, ShieldCheck, Sparkles } from 'lucide-react';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';

const principles = [
  ['Truth before novelty', 'Panorama tours remain evidence of the real property. Editable geometry is clearly labelled as a draft until it is reviewed.', ShieldCheck],
  ['Progressive capture', 'Ordinary phones get a useful flow, while ARCore Depth and Apple RoomPlan can improve supported-device results.', Layers3],
  ['Focused intelligence', 'AI supports concepts, layouts and product choices without silently changing verified dimensions or structural facts.', BrainCircuit]
] as const;

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />
      <MarketingNav />
      <main className="pt-[72px]">
        <section className="relative overflow-hidden px-5 py-24 md:px-8 md:py-32">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute left-[8%] top-[16%] size-[380px] rounded-full bg-emerald-400/10 blur-[130px]" />
          <div className="absolute right-[8%] top-[22%] size-[420px] rounded-full bg-violet-500/13 blur-[140px]" />
          <div className="relative mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <span className="section-kicker">About PropertyTour360</span>
              <h1 className="mt-6 max-w-3xl font-display text-[clamp(3.6rem,7vw,7rem)] font-semibold leading-[0.9] tracking-[-0.07em]">A spatial product built for real decisions.</h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-white/52">PropertyTour360 connects two different jobs: showing the property that exists and designing the home that could exist. Keeping those truths separate is the foundation of the product.</p>
              <div className="mt-10 flex flex-wrap gap-3">
                <a className="button-lime button-lime-large" href="#mode-a">Explore Mode A <ArrowRight className="size-4" /></a>
                <a className="button-glass" href="https://www.cognexon.in/" target="_blank" rel="noreferrer">Visit Cognexon <ArrowUpRight className="size-4" /></a>
              </div>
            </div>
            <div className="about-orbit-card">
              <div className="about-orbit-grid" />
              <div className="about-orbit-core"><Boxes className="size-12" /></div>
              <div className="about-orbit about-orbit-one"><span>Mode A</span><small>Connected tours</small></div>
              <div className="about-orbit about-orbit-two"><span>Mode B</span><small>Editable models</small></div>
              <div className="about-orbit about-orbit-three"><span>Studio</span><small>Design versions</small></div>
              <div className="about-orbit-ring about-orbit-ring-one" />
              <div className="about-orbit-ring about-orbit-ring-two" />
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.06] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <span className="section-kicker">Made by Cognexon</span>
                <h2 className="section-title mt-5">Product thinking meets production engineering.</h2>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <article className="about-story-card sm:col-span-2">
                  <Sparkles className="size-6 text-emerald-200" />
                  <h3>Cognexon builds and launches its own digital products.</h3>
                  <p>That operating experience shapes PropertyTour360: a practical path from product idea and native capture to scalable services, browser experiences and long-term iteration.</p>
                </article>
                <article className="about-story-card"><h3>Modern product systems</h3><p>SaaS platforms, AI-powered applications, enterprise systems, custom internal tools, web platforms and mobile products.</p></article>
                <article className="about-story-card"><h3>Built beyond the prototype</h3><p>Clean experience design, resilient architecture, performance validation, rollout discipline and support for future scale.</p></article>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="max-w-3xl"><span className="section-kicker">Product principles</span><h2 className="section-title mt-5">Immersive, useful and honest.</h2></div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {principles.map(([title, body, Icon]) => (
                <article key={title} className="principle-card">
                  <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.05]"><Icon className="size-5 text-emerald-200" /></span>
                  <h3 className="mt-9 font-display text-2xl font-medium tracking-[-0.035em]">{title}</h3>
                  <p className="mt-4 leading-7 text-white/44">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
