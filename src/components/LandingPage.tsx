import {
  ArrowRight,
  BadgeCheck,
  Box,
  Building2,
  ChevronRight,
  CirclePlay,
  Cuboid,
  Eye,
  Gauge,
  Layers3,
  MapPinned,
  MousePointer2,
  Orbit,
  Play,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WandSparkles,
  Workflow
} from 'lucide-react';
import { HeroWorld } from './HeroWorld';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';
import { ModeATour } from './ModeATour';

interface LandingPageProps {
  trialsUsed: number;
  trialsRemaining: number;
  hasProjects: boolean;
  onStart: () => void;
  onOpenStudio: () => void;
}

const featureCards = [
  {
    icon: ScanLine,
    eyebrow: 'Mode A · Property Tour',
    title: 'Capture reality as a connected experience.',
    body: 'Guide room-by-room panorama capture, connect real doorways and publish a lightweight tour that opens on an ordinary phone.',
    accent: 'emerald',
    stat: '26-point guided sphere',
    visual: 'tour'
  },
  {
    icon: Cuboid,
    eyebrow: 'Mode B · Design Scan',
    title: 'Turn rooms into editable spatial models.',
    body: 'Use a measurable room shell for materials, furniture, layout versions and client-ready design concepts.',
    accent: 'violet',
    stat: 'Parametric source of truth',
    visual: 'design'
  }
];

const personas = [
  { icon: Building2, label: 'Brokers & landlords', text: 'Qualify enquiries before physical visits.' },
  { icon: Layers3, label: 'Interior designers', text: 'Create, compare and present room concepts.' },
  { icon: Smartphone, label: 'Homeowners', text: 'Explore possibilities before committing.' }
];

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever demo',
    description: 'Try the spatial experience before any integration.',
    features: ['2 local Studio projects', 'Mode A sample walkthrough', 'PNG and JSON exports', 'No account or backend'],
    cta: 'Start free',
    action: 'studio',
    featured: false
  },
  {
    name: 'Tour Basic',
    price: '₹1,499',
    period: 'per published property',
    description: 'A pilot package for individual brokers and landlords.',
    features: ['Connected room panoramas', 'Doorway hotspot graph', 'Mobile share link', 'Property facts and enquiries'],
    cta: 'Discuss a pilot',
    action: 'contact',
    featured: true
  },
  {
    name: 'Studio Pro',
    price: '₹4,999',
    period: 'per designer / month',
    description: 'Focused tools for measurable interior proposals.',
    features: ['2D and 3D room editor', 'Materials and furniture', 'Design versions and exports', 'Client concept presentation'],
    cta: 'Join the studio pilot',
    action: 'contact',
    featured: false
  },
  {
    name: 'Business',
    price: '₹14,999',
    period: 'per organisation / month',
    description: 'A starting plan for teams operating tours and designs.',
    features: ['Team workspace', 'Branding and review flow', 'Tour analytics', 'Priority pilot support'],
    cta: 'Talk to Cognexon',
    action: 'contact',
    featured: false
  }
] as const;

export function LandingPage({ trialsUsed, trialsRemaining, hasProjects, onStart, onOpenStudio }: LandingPageProps) {
  const goToContact = () => { window.location.hash = 'contact'; };

  return (
    <div className="min-h-screen overflow-hidden bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />
      <MarketingNav hasProjects={hasProjects} trialsRemaining={trialsRemaining} onStart={onStart} onOpenStudio={onOpenStudio} />

      <main>
        <section className="relative min-h-[900px] overflow-hidden pt-[72px] lg:min-h-screen">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_86%)]" />
          <div className="absolute left-[-14%] top-[12%] size-[520px] rounded-full bg-emerald-400/10 blur-[140px]" />
          <div className="absolute right-[-8%] top-[16%] size-[540px] rounded-full bg-violet-500/15 blur-[150px]" />

          <div className="relative mx-auto grid min-h-[calc(100vh-72px)] max-w-[1440px] items-center px-5 py-16 md:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-8 lg:py-8 xl:px-12">
            <div className="relative z-10 max-w-[720px] py-12 lg:py-20">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-emerald-300/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.19em] text-emerald-200">
                <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-300" /></span>
                Cognexon spatial product · Interactive demo
              </div>
              <h1 className="max-w-[740px] font-display text-[clamp(3.4rem,7.4vw,7.5rem)] font-semibold leading-[0.88] tracking-[-0.07em]">
                Tour reality.
                <span className="mt-2 block bg-gradient-to-r from-emerald-200 via-cyan-100 to-violet-300 bg-clip-text text-transparent">Design possibility.</span>
              </h1>
              <p className="mt-8 max-w-xl text-base leading-7 text-white/58 md:text-lg md:leading-8">One platform for truthful connected property tours and editable interior concepts. Capture the space, understand it, then let customers step inside what comes next.</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <button className="button-lime button-lime-large group" onClick={() => document.getElementById('mode-a')?.scrollIntoView({ behavior: 'smooth' })}>
                  <Play className="size-4 fill-current" /> Walk through Mode A <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button className="button-glass" onClick={trialsRemaining > 0 ? onStart : onOpenStudio}><Sparkles className="size-5" /> Open design studio</button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/42">
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-300" /> Front-end demo · no API calls</span>
                <span className="inline-flex items-center gap-2"><BadgeCheck className="size-4 text-emerald-300" /> {trialsUsed}/2 local trials used</span>
                <span className="inline-flex items-center gap-2"><MousePointer2 className="size-4 text-emerald-300" /> Live Three.js worlds</span>
              </div>
            </div>

            <div className="relative h-[590px] min-w-0 lg:h-[760px]">
              <div className="hero-world-frame absolute inset-[-5%] lg:inset-[0_-10%_-3%_-8%]">
                <div className="hero-world-label"><span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,255,207,.9)]" /> LIVE SPATIAL MODEL</div>
                <HeroWorld />
                <div className="hero-world-floor-tag hero-world-floor-tag-a">Mode A route</div>
                <div className="hero-world-floor-tag hero-world-floor-tag-b">Mode B shell</div>
              </div>
              <div className="glass-float absolute right-0 top-[11%] z-10 w-[210px] p-3.5 lg:right-[1%]">
                <div className="flex items-center justify-between"><span className="text-[10px] uppercase tracking-[0.18em] text-white/42">Spatial status</span><span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(110,255,207,.9)]" /></div>
                <div className="mt-3 flex items-end justify-between"><div><div className="text-2xl font-semibold tracking-tight">4 rooms</div><div className="text-[11px] text-white/40">Connected experience</div></div><Gauge className="size-8 text-emerald-200/70" strokeWidth={1.4} /></div>
              </div>
              <div className="glass-float absolute bottom-[10%] left-0 z-10 w-[235px] p-3.5 lg:left-[1%]">
                <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-violet-400/15"><Orbit className="size-5 text-violet-200" /></span><div><div className="text-sm font-semibold">Dual-mode property</div><div className="mt-0.5 text-[11px] text-white/42">Tour graph + design model</div></div></div>
              </div>
              <div className="absolute bottom-[3%] right-[5%] z-10 hidden items-center gap-3 rounded-full border border-white/10 bg-black/35 px-4 py-2 text-[11px] text-white/55 backdrop-blur-xl md:flex"><span className="grid size-7 place-items-center rounded-full bg-white/10"><MousePointer2 className="size-3.5" /></span> Move your pointer across the house</div>
            </div>
          </div>
        </section>

        <section id="platform" className="relative border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="mb-14 grid gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
              <div><span className="section-kicker">One property. Two truths.</span><h2 className="section-title mt-5">Reality for decisions.<br />Geometry for design.</h2></div>
              <p className="max-w-xl justify-self-end text-base leading-7 text-white/48 md:text-lg md:leading-8">Panoramas show what is actually there. A parametric model makes walls, openings, measurements and furniture editable. PropertyTour360 connects them without misrepresenting one as the other.</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              {featureCards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <article key={card.title} className={`mode-card mode-card-${card.accent}`}>
                    <div className="mode-card-visual" aria-hidden="true">
                      {card.visual === 'tour' ? (
                        <div className="tour-graphic"><span className="tour-node n1" /><span className="tour-node n2" /><span className="tour-node n3" /><span className="tour-node n4" /><i className="tour-route r1" /><i className="tour-route r2" /><i className="tour-route r3" /><div className="tour-room-grid" /></div>
                      ) : (
                        <div className="design-graphic"><div className="design-floor" /><div className="design-wall dw1" /><div className="design-wall dw2" /><div className="design-cube dc1" /><div className="design-cube dc2" /><span className="design-axis axis-x" /><span className="design-axis axis-y" /><span className="design-axis axis-z" /></div>
                      )}
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-start justify-between"><span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]"><Icon className="size-6" strokeWidth={1.5} /></span><span className="font-mono text-xs text-white/25">0{index + 1}</span></div>
                      <p className="mt-14 text-xs font-semibold uppercase tracking-[0.19em] text-white/40">{card.eyebrow}</p>
                      <h3 className="mt-4 max-w-xl font-display text-3xl font-medium leading-tight tracking-[-0.04em] md:text-4xl">{card.title}</h3>
                      <p className="mt-5 max-w-lg leading-7 text-white/48">{card.body}</p>
                      <div className="mt-7 inline-flex rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white/42">{card.stat}</div>
                      <button onClick={card.visual === 'tour' ? () => document.getElementById('mode-a')?.scrollIntoView({ behavior: 'smooth' }) : onStart} className="mt-7 flex items-center gap-2 text-sm font-semibold text-white transition hover:text-emerald-200">Explore the experience <ChevronRight className="size-4" /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="mode-a" className="relative py-24 md:py-36">
          <div className="absolute left-[5%] top-[18%] size-[520px] rounded-full bg-emerald-400/[0.075] blur-[150px]" />
          <div className="relative mx-auto max-w-[1380px] px-5 md:px-8">
            <div className="grid gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
              <div><span className="section-kicker">Mode A · Property Tour</span><h2 className="section-title mt-5">Walk the actual property from anywhere.</h2></div>
              <div className="max-w-2xl justify-self-end"><p className="text-base leading-7 text-white/48 md:text-lg md:leading-8">The mobile capture app creates room panoramas and real doorway links. The published viewer then lets a buyer or renter move room to room without installing an app.</p><div className="mt-5 flex flex-wrap gap-3 text-xs text-white/40"><span className="mode-a-feature-pill"><MapPinned className="size-3.5" /> Connected room graph</span><span className="mode-a-feature-pill"><Smartphone className="size-3.5" /> Mobile browser delivery</span><span className="mode-a-feature-pill"><ShieldCheck className="size-3.5" /> Captured-content labels</span></div></div>
            </div>
            <div className="mt-14"><ModeATour /></div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[['Capture', 'The app guides complete spherical room coverage and asks the operator to mark the next doorway.'], ['Connect', 'Each panorama becomes a node in a truthful room graph—not an invented free-roam reconstruction.'], ['Publish', 'Approved derivatives load progressively through a shareable browser link with gallery fallback.']].map(([title, text], index) => <article key={title} className="mode-a-explain-card"><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}
            </div>
          </div>
        </section>

        <section id="studio-preview" className="relative border-y border-white/[0.06] bg-white/[0.014] py-24 md:py-36">
          <div className="absolute inset-x-0 top-[10%] mx-auto h-[500px] max-w-5xl rounded-full bg-violet-500/[0.08] blur-[120px]" />
          <div className="relative mx-auto max-w-[1380px] px-5 md:px-8">
            <div className="mx-auto max-w-3xl text-center"><span className="section-kicker">Mode B · Designer Studio</span><h2 className="section-title mt-5">A creative cockpit,<br />not another CAD maze.</h2><p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/48 md:text-lg">Move through the room, change finishes, place furniture, switch to plan view and save concepts locally—all from a focused browser experience.</p></div>
            <div className="studio-shell-preview mt-16">
              <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4 md:px-5"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-xl bg-emerald-300/10"><Box className="size-4 text-emerald-200" /></span><div><div className="text-xs font-semibold">Aurora Living Studio</div><div className="text-[9px] text-white/30">Local concept · autosaved</div></div></div><div className="flex gap-1 rounded-lg border border-white/10 bg-black/20 p-1 text-[9px] text-white/45"><span className="rounded-md bg-white/10 px-3 py-1">3D</span><span className="px-3 py-1">Plan</span></div></div>
              <div className="grid min-h-[520px] grid-cols-[74px_1fr] md:grid-cols-[190px_1fr_220px]">
                <div className="border-r border-white/[0.07] p-3 md:p-4"><div className="mb-4 hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30 md:block">Object library</div>{['Sofa', 'Chair', 'Table', 'Plant', 'Lighting'].map((label, index) => <div key={label} className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5"><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${index === 0 ? 'bg-emerald-300/15 text-emerald-200' : 'bg-white/[0.05] text-white/35'}`}><Cuboid className="size-4" /></span><span className="hidden text-[10px] text-white/45 md:block">{label}</span></div>)}</div>
                <div className="relative overflow-hidden bg-[radial-gradient(circle_at_52%_20%,rgba(78,255,197,.11),transparent_32%),linear-gradient(160deg,#101c1b,#0b1212)]"><div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:34px_34px] [mask-image:linear-gradient(to_bottom,black,transparent)]" /><div className="studio-preview-room"><div className="studio-preview-wall wall-left" /><div className="studio-preview-wall wall-back" /><div className="studio-preview-sofa" /><div className="studio-preview-table" /><div className="studio-preview-plant" /></div><div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-xl border border-white/10 bg-black/35 p-1.5 backdrop-blur-xl">{[MousePointer2, Orbit, WandSparkles].map((Icon, index) => <span key={index} className={`grid size-8 place-items-center rounded-lg ${index === 0 ? 'bg-white/12 text-white' : 'text-white/35'}`}><Icon className="size-4" /></span>)}</div></div>
                <div className="hidden border-l border-white/[0.07] p-4 md:block"><div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">Room inspector</div>{['Width · 5.8m', 'Depth · 4.5m', 'Height · 2.85m'].map((item) => <div key={item} className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2.5 text-[10px] text-white/46">{item}</div>)}<div className="mt-5 text-[9px] uppercase tracking-[0.15em] text-white/25">Mood</div><div className="mt-2 grid grid-cols-4 gap-2">{['#284f46', '#66537e', '#a85f43', '#2f5a73'].map((color) => <span key={color} className="aspect-square rounded-lg border border-white/10" style={{ backgroundColor: color }} />)}</div></div>
              </div>
            </div>
            <div className="mt-8 flex justify-center"><button className="button-lime button-lime-large group" onClick={trialsRemaining > 0 ? onStart : onOpenStudio}><Sparkles className="size-4" /> Launch interactive studio <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></button></div>
          </div>
        </section>

        <section id="workflow" className="bg-[#0a1413] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8"><div className="grid gap-10 lg:grid-cols-[0.76fr_1.24fr]"><div className="lg:sticky lg:top-32 lg:self-start"><span className="section-kicker">Spatial workflow</span><h2 className="section-title mt-5">From room<br />to revelation.</h2><p className="mt-6 max-w-md leading-7 text-white/45">A simple customer story, backed by capture evidence, quality checks and honest model status.</p></div><div className="space-y-4">{[
            ['01', ScanLine, 'Capture', 'Create connected panoramas or collect a design-ready room scan with manual measurement confirmation.'],
            ['02', Workflow, 'Structure', 'Convert source evidence into room nodes, walls, openings and a versioned parametric model.'],
            ['03', WandSparkles, 'Design', 'Edit dimensions, finishes and furniture while comparing visual concepts in 2D and 3D.'],
            ['04', Eye, 'Present', 'Share a mobile-ready tour or client concept with clear labels, fallbacks and approvals.']
          ].map(([number, Icon, title, body]) => { const StepIcon = Icon as typeof ScanLine; return <article key={number as string} className="workflow-card group"><span className="font-mono text-xs text-emerald-200/45">{number as string}</span><span className="grid size-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-white/55 transition group-hover:border-emerald-200/20 group-hover:bg-emerald-300/10 group-hover:text-emerald-200"><StepIcon className="size-5" strokeWidth={1.5} /></span><div><h3 className="font-display text-xl font-medium tracking-tight">{title as string}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-white/42 md:text-base md:leading-7">{body as string}</p></div><ChevronRight className="size-5 text-white/15 transition group-hover:translate-x-1 group-hover:text-emerald-200/60" /></article>; })}</div></div></div>
        </section>

        <section className="border-y border-white/[0.06] py-24 md:py-32"><div className="mx-auto max-w-[1320px] px-5 md:px-8"><div className="rounded-[36px] border border-white/[0.08] bg-[radial-gradient(circle_at_15%_20%,rgba(82,255,199,.13),transparent_28%),radial-gradient(circle_at_85%_80%,rgba(111,87,255,.13),transparent_28%),rgba(255,255,255,.025)] p-7 md:p-12 lg:p-16"><div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center"><div><span className="section-kicker">Built for the whole decision loop</span><h2 className="mt-5 font-display text-4xl font-medium leading-tight tracking-[-0.045em] md:text-5xl">See it. Shape it. Believe it.</h2><p className="mt-5 max-w-lg leading-7 text-white/45">A single visual language for selling the existing space and presenting its future potential.</p></div><div className="grid gap-3 sm:grid-cols-3">{personas.map(({ icon: Icon, label, text }) => <article key={label} className="rounded-2xl border border-white/[0.08] bg-black/15 p-5 backdrop-blur-xl"><Icon className="size-5 text-emerald-200" strokeWidth={1.5} /><h3 className="mt-7 text-sm font-semibold">{label}</h3><p className="mt-2 text-xs leading-5 text-white/38">{text}</p></article>)}</div></div></div></div></section>

        <section id="plans" className="bg-white/[0.015] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8"><div className="text-center"><span className="section-kicker">Indicative pilot plans</span><h2 className="section-title mt-5">Start free. Scale when the workflow proves itself.</h2><p className="mx-auto mt-5 max-w-2xl leading-7 text-white/45">The free demo remains front-end only. Paid cards are proposed launch pricing in Indian rupees and can be refined during the Cognexon pilot.</p></div>
            <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">{plans.map((plan) => <article key={plan.name} className={`pricing-card ${plan.featured ? 'pricing-card-featured' : ''}`}>
              {plan.featured && <div className="pricing-badge">Recommended pilot</div>}
              <div className="text-xs font-semibold uppercase tracking-[0.19em] text-white/42">{plan.name}</div><div className="mt-5 font-display text-4xl font-medium tracking-[-0.055em]">{plan.price}</div><div className="mt-1 text-xs text-white/32">{plan.period}</div><p className="mt-5 min-h-[72px] text-sm leading-6 text-white/44">{plan.description}</p><div className="my-6 h-px bg-white/[0.07]" /><div className="space-y-3">{plan.features.map((feature) => <div key={feature} className="flex items-start gap-2.5 text-sm leading-5 text-white/58"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />{feature}</div>)}</div><button className={plan.featured ? 'button-lime mt-8 w-full' : 'pricing-button mt-8'} onClick={plan.action === 'studio' ? (trialsRemaining > 0 ? onStart : onOpenStudio) : goToContact}>{plan.cta}<ArrowRight className="size-4" /></button>
            </article>)}</div>
            <p className="mt-6 text-center text-xs text-white/28">Taxes, processing allowances, storage limits and managed-capture fees are not included in these indicative pilot prices.</p>
          </div>
        </section>

        <section className="border-t border-white/[0.06] py-20 md:py-28"><div className="mx-auto max-w-[1180px] px-5 md:px-8"><div className="contact-cta"><div><span className="section-kicker">A Cognexon product</span><h2 className="mt-5 font-display text-4xl font-medium tracking-[-0.05em] md:text-5xl">Ready to test a real property workflow?</h2><p className="mt-4 max-w-xl leading-7 text-white/43">Discuss a controlled tour pilot, designer workflow or organisation deployment with the team behind the product.</p></div><div className="flex flex-col gap-3 sm:flex-row lg:flex-col"><button className="button-lime button-lime-large" onClick={goToContact}>Contact Cognexon <ArrowRight className="size-4" /></button><a className="button-glass" href="#about">About the product</a></div></div></div></section>
      </main>

      <MarketingFooter />
    </div>
  );
}
