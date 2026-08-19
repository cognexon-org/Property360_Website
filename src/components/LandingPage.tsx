import { lazy, Suspense, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Box,
  Building2,
  Camera,
  ChevronRight,
  Clock3,
  Cuboid,
  Eye,
  FileCheck2,
  Gauge,
  HardHat,
  History,
  Layers3,
  MapPinned,
  MousePointer2,
  Orbit,
  Play,
  ScanLine,
  Smartphone,
  Sparkles,
  WandSparkles,
  Workflow
} from 'lucide-react';
import { CinematicStage } from './CinematicStage';
import { CinematicVideo } from './CinematicVideo';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';
import { LazyMount } from './LazyMount';


const ModeATour = lazy(() =>
  import('./ModeATour').then((module) => ({ default: module.ModeATour }))
);

const ModeCardWorld = lazy(() =>
  import('./ModeCardWorld').then((module) => ({ default: module.ModeCardWorld }))
);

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
    eyebrow: 'Walkthrough',
    title: (
      <>
        Capture reality <br /> as a connected experience.
      </>
    ),
    body: 'Room-by-room panoramas and doorway links remain available for remote property walkthroughs, handover context and visual reference.',
    accent: 'emerald',
    visual: 'tour' as const
  },
  {
    icon: Cuboid,
    eyebrow: 'Design Studio',
    title: 'Keep the editable spatial design layer.',
    body: 'The measurable room shell, furniture, materials and design workflow remain part of the platform and can grow into the retained Design Copilot roadmap.',
    accent: 'violet',
    visual: 'design' as const
  }
] as const;

const personas = [
  {
    icon: HardHat,
    label: 'Builders & contractors',
    text: 'Create a repeatable visual progress record without specialist scanners.'
  },
  {
    icon: Building2,
    label: 'Owners & investors',
    text: 'Review the actual site remotely instead of depending only on selected updates.'
  },
  {
    icon: Layers3,
    label: 'Architects & project teams',
    text: 'Tie comments and issues to a place, week and visible site condition.'
  }
];

const plans = [
  {
    name: 'Progress Pilot',
    price: '30 days',
    period: '1 active site',
    description: 'Prove the weekly capture and remote review workflow on a real project.',
    features: [
      'Founder-assisted onboarding',
      'Weekly smartphone walkthrough',
      'Spatial project timeline',
      'Pilot outcome report'
    ],
    cta: 'Request a pilot',
    action: 'contact',
    featured: true
  },
  {
    name: 'Progress Project',
    price: '₹6k–15k',
    period: 'per active project / month',
    description: 'Indicative recurring package after a successful pilot.',
    features: [
      'Repeat site captures',
      'Timeline and sharing',
      'Annotations and issue context',
      'Progress reporting'
    ],
    cta: 'Discuss project pricing',
    action: 'contact',
    featured: false
  },
  {
    name: 'Walkthrough',
    price: '₹1,499',
    period: 'indicative / published property',
    description: 'Keep the connected property-tour capability as an optional workflow.',
    features: [
      'Connected room panoramas',
      'Doorway hotspot graph',
      'Mobile share link',
      'Gallery fallback'
    ],
    cta: 'Discuss walkthrough use',
    action: 'contact',
    featured: false
  },
  {
    name: 'Design Studio',
    price: '₹4,999',
    period: 'indicative / designer / month',
    description: 'Retain the editable design experience as a secondary product layer.',
    features: [
      '2D and 3D room editor',
      'Materials and furniture',
      'Local concept versions',
      'Future Design Copilot path'
    ],
    cta: 'Discuss design workflow',
    action: 'contact',
    featured: false
  }
] as const;

export function LandingPage({
  trialsUsed,
  trialsRemaining,
  hasProjects,
  onStart,
  onOpenStudio
}: LandingPageProps) {
  const [walkthroughInteractive, setWalkthroughInteractive] = useState(false);

  const goToContact = () => {
    window.location.hash = 'contact';
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />

      <MarketingNav
        hasProjects={hasProjects}
        trialsRemaining={trialsRemaining}
        onStart={onStart}
        onOpenStudio={onOpenStudio}
      />

      <main>
        {/* Hero Section */}
        <section className="progression-hero relative overflow-hidden pt-[72px]">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.022)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.022)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_86%)]" />
          <div className="absolute left-[-14%] top-[12%] size-[520px] rounded-full bg-emerald-400/10 blur-[140px]" />

          <CinematicStage className="hero-video-stage" initialActive>
            <CinematicVideo
              src="/Cinematic_slow_push_in_shot_of_gwr_video_mvp.mp4"
              ariaLabel="Architect scanning a construction site with a smartphone spatial capture interface"
              className="hero-background-media"
              priority
              playbackRate={0.9}
            />

            <div className="hero-video-blend" aria-hidden="true" />

            {/* <div className="hero-record-card glass-float">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.18em] text-white/48">
                  Project record
                </span>
                <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(110,255,207,.9)]" />
              </div>
             <div className="mt-3 flex items-end justify-between gap-4">
                <div>
                  <div className="text-2xl font-semibold tracking-tight">4 rooms</div>
                  <div className="text-[11px] text-white/40">Indexed by place</div>
                </div>
                <Gauge className="size-8 text-emerald-200/70" strokeWidth={1.4} />
              </div> 
            </div> */}

            <div className="hero-history-card glass-float">
              <History className="size-4 text-violet-200" />
              <span>Capture + space + time</span>
            </div>
          </CinematicStage>

          <div className="hero-content-shell relative mx-auto flex max-w-[1440px] items-center px-5 md:px-8 xl:px-12">
            <div className="hero-copy-panel relative z-10 max-w-[700px] py-20 lg:py-24">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-emerald-300/[0.055] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-emerald-300" />
                Construction progress intelligence
              </div>

              <h1 className="max-w-[780px] font-display text-[clamp(3.4rem,7.0vw,6.0rem)] font-semibold leading-[1.0] tracking-[-0.07em]">
                Project Progress.
                <span className="block bg-gradient-to-r from-emerald-200 via-cyan-100 to-violet-300 bg-clip-text text-transparent">
                  Vision Design.
                </span>
              </h1>

              <p className="mt-8 max-w-[650px] text-base leading-7 text-white/58 md:text-lg md:leading-8">
                ProgressionAi turns repeated smartphone walkthroughs into a navigable, time-stamped
                spatial history of a construction site—so teams can revisit the same place, review
                progress remotely and build a clearer record of what actually happened.
              </p>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <button
                  className="button-lime button-lime-large group"
                  onClick={() =>
                    document.getElementById('progress')?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  <BarChart3 className="size-4" />
                  Explore progress workflow
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button className="button-glass" onClick={goToContact}>
                  <Sparkles className="size-5" />
                  Request a pilot
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/34">
                <span>Normal smartphone capture</span>
                <span className="hidden size-1 rounded-full bg-white/20 sm:block" />
                <span>Browser review</span>
                <span className="hidden size-1 rounded-full bg-white/20 sm:block" />
                <span>Walkthrough + design layers retained</span>
              </div>
            </div>
          </div>
        </section>

        {/* Progress Section */}
        <section
          id="progress"
          className="relative border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32"
        >
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="grid gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <span className="section-kicker">Core approach · ProgressionAi</span>
                <h2 className="section-title mt-5">
                  A weekly walkthrough becomes a living project record.
                </h2>
              </div>

              <p className="max-w-xl justify-self-end text-base leading-7 text-white/48 md:text-lg md:leading-8">
                The goal is not to make a 3D model for its own sake. Video is the low-friction
                capture method; spatial reconstruction gives each week a common structure so
                progress, issues and evidence can be revisited by location and time.
              </p>
            </div>

            <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                [Camera, '01', 'Record', 'A site engineer records an ordinary smartphone walkthrough using a repeatable capture guide.'],
                [Cuboid, '02', 'Reconstruct', 'The processing layer turns usable footage into a navigable spatial snapshot and preserves source evidence.'],
                [Clock3, '03', 'Timeline', 'Every accepted capture is attached to the same project, floor, room and capture date instead of becoming another loose video file.'],
                [Eye, '04', 'Review', 'Stakeholders revisit the site remotely, compare stages and attach issues to the exact place they are discussing.']
              ].map(([Icon, number, title, body]) => {
                const StepIcon = Icon as typeof Camera;

                return (
                  <article key={number as string} className="rounded-[26px] border border-white/[0.08] bg-black/15 p-6">
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-2xl border border-emerald-200/12 bg-emerald-300/[0.06] text-emerald-200">
                        <StepIcon className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="font-mono text-xs text-white/24">{number as string}</span>
                    </div>

                    <h3 className="mt-8 font-display text-2xl font-medium tracking-[-0.035em]">
                      {title as string}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-white/44">
                      {body as string}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
              <article className="rounded-[30px] border border-rose-200/10 bg-rose-300/[0.025] p-7 md:p-9">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl border border-rose-200/10 bg-rose-300/[0.055] text-rose-200">
                    <AlertTriangle className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-100/60">
                      The actual problem
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium tracking-[-0.035em]">
                      Progress is visible, but difficult to verify.
                    </h3>
                  </div>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {[
                    'Photos and WhatsApp videos become scattered evidence.',
                    'A selected camera angle cannot recreate the full site context.',
                    'Managers still wait for reports or travel for routine review.',
                    'There is no consistent place-linked history for handover or disputes.'
                  ].map((text) => (
                    <div
                      key={text}
                      className="rounded-2xl border border-white/[0.06] bg-black/15 p-4 text-sm leading-6 text-white/43"
                    >
                      {text}
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-[30px] border border-emerald-200/12 bg-[radial-gradient(circle_at_90%_0%,rgba(82,255,199,.11),transparent_30%),rgba(255,255,255,.025)] p-7 md:p-9">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl border border-emerald-200/12 bg-emerald-300/[0.07] text-emerald-200">
                    <MapPinned className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200/70">
                      Why not just share the video?
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium tracking-[-0.035em]">
                      Video records a camera path. ProgressionAi organizes the place.
                    </h3>
                  </div>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.06] bg-black/15 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/30">
                      Plain video
                    </p>
                    <ul className="mt-4 space-y-3 text-sm leading-5 text-white/42">
                      <li>Linear file that must be scrubbed</li>
                      <li>Hard to find the same room across weeks</li>
                      <li>Comments and issues stay disconnected</li>
                      <li>Difficult to build a comparable history</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-emerald-200/10 bg-emerald-300/[0.035] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/60">
                      Spatial project record
                    </p>
                    <ul className="mt-4 space-y-3 text-sm leading-5 text-white/56">
                      <li>Navigate by project, floor and room</li>
                      <li>Revisit the same location over time</li>
                      <li>Tie issues to visible spatial context</li>
                      <li>Create an AI-ready temporal dataset</li>
                    </ul>
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-white/32">
                  AI change detection and automated progress percentages are roadmap capabilities and
                  should only be presented as live once validated on repeat-site data.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Platform Section */}
        <section id="platform" className="relative py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="mb-14 grid gap-7 lg:grid-cols-[1.5fr_1.05fr] lg:items-end">
              <div>
                <span className="section-kicker">One property. Two truths.</span>
                <h2 className="section-title mt-5">
                  Reality for decisions.<br />Geometry for design.
                </h2>
              </div>

              <p className="max-w-xl justify-self-end text-base leading-7 text-white/48 md:text-lg md:leading-8">
                Panoramas show what is actually there. A parametric model makes walls, openings,
                measurements and furniture editable. KalpAI connects them without misrepresenting
                one as the other.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {featureCards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <article key={index} className={`mode-card mode-card-${card.accent}`}>
                    <div className="mode-card-visual" aria-hidden="true">
                      <LazyMount
                        className="absolute inset-0"
                        fallback={<div className="mode-card-world" aria-hidden="true" />}
                      >
                        <Suspense fallback={<div className="mode-card-world" aria-hidden="true" />}>
                          <ModeCardWorld mode={card.visual} />
                        </Suspense>
                      </LazyMount>
                    </div>

                    <div className="relative z-10">
                      <div className="flex items-start justify-between">
                        <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]">
                          <Icon className="size-6" strokeWidth={1.5} />
                        </span>
                      </div>

                      <p className="mt-14 text-xs font-semibold uppercase tracking-[0.19em] text-white/40">
                        {card.eyebrow}
                      </p>

                      <h3 className="mt-4 max-w-sm font-display text-3xl font-medium leading-tight tracking-[-0.04em] md:text-4xl">
                        {card.title}
                      </h3>

                      <p className="mt-10 max-w-xl leading-7 text-white/70">
                        {card.body}
                      </p>

                      <button
                        onClick={
                          card.visual === 'tour'
                            ? () =>
                                document
                                  .getElementById('mode-a')
                                  ?.scrollIntoView({ behavior: 'smooth' })
                            : trialsRemaining > 0
                              ? onStart
                              : onOpenStudio
                        }
                        className="mt-7 flex items-center gap-2 text-sm font-semibold text-white/55 transition hover:text-emerald-200"
                      >
                        View supporting capability
                        <ChevronRight className="size-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mode A Tour Section */}
        <section
          id="mode-a"
          className="relative border-t border-white/[0.06] py-24 md:py-36"
        >
          <div className="absolute left-[5%] top-[18%] size-[520px] rounded-full bg-emerald-400/[0.075] blur-[150px]" />

          <div className="relative mx-auto max-w-[1380px] px-5 md:px-8">
            <div className="grid gap-9 lg:grid-cols-[1.88fr_1.05fr] lg:items-end">
              <div>
                <span className="section-kicker">Supporting capability · Property Walkthrough</span>
                <h2 className="section-title mt-5">
                  Walk the actual property from anywhere.
                </h2>
              </div>

              <div className="max-w-2xl justify-self-end">
                <p className="text-base leading-7 text-white/48 md:text-lg md:leading-8">
                  The existing panorama walkthrough remains useful for remote visibility and visual
                  context. ProgressionAi adds a repeat-capture timeline above it rather than
                  replacing the capability.
                </p>
              </div>
            </div>

            <div className="mt-14">
              <CinematicStage className="mode-a-tour-shell cinematic-tour-shell max-w-6xl mx-auto">
                {walkthroughInteractive ? (
                  <div className="walkthrough-interactive-layer">
                    <LazyMount fallback={<div className="walkthrough-loading-surface" aria-hidden="true" />}>
                      <Suspense fallback={<div className="walkthrough-loading-surface" aria-hidden="true" />}>
                        <ModeATour />
                      </Suspense>
                    </LazyMount>

                    <button
                      type="button"
                      className="walkthrough-preview-toggle walkthrough-preview-toggle-active"
                      onClick={() => setWalkthroughInteractive(false)}
                    >
                      <Eye className="size-4" />
                      Back to cinematic preview
                    </button>
                  </div>
                ) : (
                  <>
                    <CinematicVideo
                      src="/Over_the_shoulder_POV_shot_of_gwr_video_mvp.mp4"
                      ariaLabel="Architect reviewing an interactive remote property walkthrough on a curved display"
                      className="cinematic-tour-media"
                      playbackRate={0.95}
                    />

                    <div className="mode-a-top-overlay">
                      <span className="mode-a-live-pill">
                        <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,255,207,.8)]" />
                        Remote review · walkthrough preview
                      </span>
                      <span className="mode-a-room-pill">Project spatial record</span>
                    </div>

                    <div className="mode-a-guide cinematic-tour-caption">
                      <Play className="size-3.5 text-emerald-200" fill="currentColor" />
                      <b>Walk through, revisit, compare.</b>
                      <span>Place-linked visual context</span>
                    </div>

                    <button
                      type="button"
                      className="walkthrough-preview-toggle"
                      onClick={() => setWalkthroughInteractive(true)}
                    >
                      <Play className="size-4" fill="currentColor" />
                      Open interactive walkthrough
                      <ArrowRight className="size-4" />
                    </button>
                  </>
                )}
              </CinematicStage>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                ['Capture', 'The app guides room coverage and asks the operator to mark the next doorway.'],
                ['Connect', 'Each panorama becomes a node in a truthful room graph—not an invented free-roam reconstruction.'],
                ['Revisit', 'The walkthrough can remain a supporting visual layer inside a longer project or property history.']
              ].map(([title, text], index) => (
                <article key={title} className="mode-a-explain-card">
                  <span>0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Studio Preview Section */}
        <section
          id="studio-preview"
          className="relative border-y border-white/[0.06] bg-white/[0.014] py-24 md:py-36"
        >
          <div className="absolute inset-x-0 top-[10%] mx-auto h-[500px] max-w-5xl rounded-full bg-violet-500/[0.08] blur-[120px]" />

          <div className="relative mx-auto max-w-[1380px] px-5 md:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <span className="section-kicker">Supporting capability · Designer Studio</span>
              <h2 className="section-title mt-5">
                The design layer remains,<br />
                without competing with the core pitch.
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/48 md:text-lg">
                Move through the room, change finishes, place furniture, switch to plan view and
                save concepts locally. This experience stays available and preserves the path toward
                the original constraint-aware Design Copilot.
              </p>
            </div>

            <CinematicStage className="studio-shell-preview mt-16">
              <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4 md:px-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-xl bg-emerald-300/10">
                    <Box className="size-4 text-emerald-200" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold">Aurora Living Studio</div>
                    <div className="text-[9px] text-white/30">Project-linked concept · autosaved</div>
                  </div>
                </div>

                <div className="flex gap-1 rounded-lg border border-white/10 bg-black/20 p-1 text-[9px] text-white/45">
                  <span className="rounded-md bg-white/10 px-3 py-1">3D</span>
                  <span className="px-3 py-1">Plan</span>
                </div>
              </div>

              <div className="grid min-h-[520px] grid-cols-[74px_1fr] md:grid-cols-[190px_1fr_220px]">
                <div className="border-r border-white/[0.07] p-3 md:p-4">
                  <div className="studio-progress-tools hidden md:block">
                    <div className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">
                      Project layer
                    </div>

                    <div className="space-y-2">
                      <button type="button" className="studio-progress-tool is-active">
                        <History className="size-3.5" />
                        <span>Timeline</span>
                        <b>W04</b>
                      </button>
                      <button type="button" className="studio-progress-tool">
                        <Eye className="size-3.5" />
                        <span>Compare</span>
                        <b>2 views</b>
                      </button>
                      <button type="button" className="studio-progress-tool">
                        <FileCheck2 className="size-3.5" />
                        <span>Evidence</span>
                        <b>Linked</b>
                      </button>
                    </div>
                  </div>

                  <div className="mb-4 mt-5 hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30 md:block">
                    Object library
                  </div>

                  {['Sofa', 'Chair', 'Table', 'Plant', 'Lighting'].map((label, index) => (
                    <div
                      key={label}
                      className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5"
                    >
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                          index === 0
                            ? 'bg-emerald-300/15 text-emerald-200'
                            : 'bg-white/[0.05] text-white/35'
                        }`}
                      >
                        <Cuboid className="size-4" />
                      </span>
                      <span className="hidden text-[10px] text-white/45 md:block">{label}</span>
                    </div>
                  ))}
                </div>

                <div className="studio-preview-live-world studio-preview-live-world-cinematic relative overflow-hidden">
                  <CinematicVideo
                    src="/Architectural_transformation_v_gwr_video_mvp.mp4"
                    ariaLabel="Apartment transforming from raw construction into a measured, furnished design concept"
                    className="studio-cinematic-media"
                    playbackRate={0.9}
                  />

                  <div className="studio-cinematic-label">
                    <span>Reality</span>
                    <ArrowRight className="size-3.5" />
                    <span>Geometry</span>
                    <ArrowRight className="size-3.5" />
                    <span>Design</span>
                  </div>

                  <div className="studio-capture-status" aria-hidden="true">
                    <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,255,207,.75)]" />
                    Capture W04 · Living room
                  </div>

                  <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-xl border border-white/10 bg-black/35 p-1.5 backdrop-blur-xl">
                    {[MousePointer2, Orbit, WandSparkles].map((Icon, index) => (
                      <span
                        key={index}
                        className={`grid size-8 place-items-center rounded-lg ${
                          index === 0 ? 'bg-white/12 text-white' : 'text-white/35'
                        }`}
                      >
                        <Icon className="size-4" />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="hidden border-l border-white/[0.07] p-4 md:block">
                  <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">
                    Progress snapshot
                  </div>

                  <div className="studio-progress-stats mt-3">
                    <div><span>Capture</span><b>Week 04</b></div>
                    <div><span>Rooms</span><b>4 indexed</b></div>
                    <div><span>Evidence</span><b>Linked</b></div>
                    <div><span>Issues</span><b>2 open</b></div>
                  </div>

                  <div className="mt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">
                    Room inspector
                  </div>

                  {['Width · 5.8m', 'Depth · 4.5m', 'Height · 2.85m'].map((item) => (
                    <div
                      key={item}
                      className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2.5 text-[10px] text-white/46"
                    >
                      {item}
                    </div>
                  ))}

                  <div className="mt-5 text-[9px] uppercase tracking-[0.15em] text-white/25">
                    Mood
                  </div>

                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {['#284f46', '#66537e', '#a85f43', '#2f5a73'].map((color) => (
                      <span
                        key={color}
                        className="aspect-square rounded-lg border border-white/10"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CinematicStage>

            <div className="mt-8 flex justify-center">
              <button
                className="button-glass group"
                onClick={trialsRemaining > 0 ? onStart : onOpenStudio}
              >
                <Sparkles className="size-4" />
                Try design studio demo
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="bg-[#0a1413] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.76fr_1.24fr]">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <span className="section-kicker">Reality intelligence workflow</span>
                <h2 className="section-title mt-5">
                  Capture once.<br />Build history.
                </h2>
                <p className="mt-6 max-w-md leading-7 text-white/45">
                  A narrow construction-progress workflow first, backed by the spatial and design
                  capabilities already present in the platform.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  ['01', Smartphone, 'Capture', 'Record a guided smartphone walkthrough on a repeat schedule with project, floor and capture metadata.'],
                  ['02', Workflow, 'Organize', 'Process the capture into a navigable spatial record and attach it to the same physical project history.'],
                  ['03', History, 'Compare', 'Review earlier and later captures by place, preserve issues and create a stronger time-stamped audit trail.'],
                  ['04', FileCheck2, 'Understand', 'Generate reports and, after validation, add AI-assisted change and progress intelligence without inventing unsupported claims.']
                ].map(([number, Icon, title, body]) => {
                  const StepIcon = Icon as typeof ScanLine;

                  return (
                    <article key={number as string} className="workflow-card group">
                      <span className="font-mono text-xs text-emerald-200/45">
                        {number as string}
                      </span>

                      <span className="grid size-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-white/55 transition group-hover:border-emerald-200/20 group-hover:bg-emerald-300/10 group-hover:text-emerald-200">
                        <StepIcon className="size-5" strokeWidth={1.5} />
                      </span>

                      <div>
                        <h3 className="font-display text-xl font-medium tracking-tight">
                          {title as string}
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/42 md:text-base md:leading-7">
                          {body as string}
                        </p>
                      </div>

                      <ChevronRight className="size-5 text-white/15 transition group-hover:translate-x-1 group-hover:text-emerald-200/60" />
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Social Value Section */}
        <section className="border-y border-white/[0.06] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="rounded-[36px] border border-white/[0.08] bg-[radial-gradient(circle_at_15%_20%,rgba(82,255,199,.13),transparent_28%),radial-gradient(circle_at_85%_80%,rgba(111,87,255,.13),transparent_28%),rgba(255,255,255,.025)] p-7 md:p-12 lg:p-16">
              <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                <div>
                  <span className="section-kicker">Social value through visibility</span>
                  <h2 className="mt-5 font-display text-4xl font-medium leading-tight tracking-[-0.045em] md:text-5xl">
                    More transparent sites. Better-informed decisions.
                  </h2>
                  <p className="mt-5 max-w-lg leading-7 text-white/45">
                    ProgressionAi is designed to make the physical progress of a property easier to
                    revisit and verify—reducing dependence on scattered updates and unnecessary
                    routine travel.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {personas.map(({ icon: Icon, label, text }) => (
                    <article
                      key={label}
                      className="rounded-2xl border border-white/[0.08] bg-black/15 p-5 backdrop-blur-xl"
                    >
                      <Icon className="size-5 text-emerald-200" strokeWidth={1.5} />
                      <h3 className="mt-7 text-sm font-semibold">{label}</h3>
                      <p className="mt-2 text-xs leading-5 text-white/38">{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Plans Section */}
        <section id="plans" className="bg-white/[0.015] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="text-center">
              <span className="section-kicker">Indicative pilot model</span>
              <h2 className="section-title mt-5">
                Sell a measurable pilot, not a futuristic promise.
              </h2>
              <p className="mx-auto mt-5 max-w-2xl leading-7 text-white/45">
                Start with one active site, one repeat capture workflow and clear evidence of time
                saved and remote-review value. Pricing remains a hypothesis to validate during pilots.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`pricing-card ${plan.featured ? 'pricing-card-featured' : ''}`}
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.19em] text-white/42">
                    {plan.name}
                  </div>

                  <div className="mt-5 font-display text-4xl font-medium tracking-[-0.055em]">
                    {plan.price}
                  </div>

                  <div className="mt-1 text-xs text-white/32">{plan.period}</div>

                  <p className="mt-5 min-h-[72px] text-sm leading-6 text-white/44">
                    {plan.description}
                  </p>

                  <div className="my-6 h-px bg-white/[0.07]" />

                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-5 text-white/58"
                      >
                        <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <button
                    className={plan.featured ? 'button-lime mt-8 w-full' : 'pricing-button mt-8'}
                    onClick={goToContact}
                  >
                    {plan.cta}
                    <ArrowRight className="size-4" />
                  </button>
                </article>
              ))}
            </div>

            <p className="mt-6 text-center text-xs text-white/28">
              Taxes, processing allowances, storage limits, capture support and future premium
              analytics are not included in these indicative figures.
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t border-white/[0.06] py-20 md:py-28">
          <div className="mx-auto max-w-[1180px] px-5 md:px-8">
            <div className="contact-cta">
              <div>
                <span className="section-kicker">A Cognexon product</span>
                <h2 className="mt-5 font-display text-4xl font-medium tracking-[-0.05em] md:text-5xl">
                  Ready to test ProgressionAi on a real site?
                </h2>
                <p className="mt-4 max-w-xl leading-7 text-white/43">
                  Run one repeat-capture pilot and measure reconstruction usability, remote review
                  behavior, reporting effort and willingness to pay before scaling the vision.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <button className="button-lime button-lime-large" onClick={goToContact}>
                  Request a progress pilot
                  <ArrowRight className="size-4" />
                </button>

                <a className="button-glass" href="#about">
                  About Cognexon
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}