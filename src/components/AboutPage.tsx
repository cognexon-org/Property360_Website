import {
  ArrowRight,
  Bot,
  Boxes,
  BrainCircuit,
  CheckCircle2,
  Code2,
  Gauge,
  Globe2,
  Layers3,
  Lightbulb,
  Rocket,
  Smartphone,
  Sparkles,
  Workflow
} from 'lucide-react';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';

const services = [
  { icon: Code2, title: 'Custom Software Development', text: 'Tailored solutions designed to meet specific business needs with scalability and performance in mind.' },
  { icon: Smartphone, title: 'Web & Mobile App Development', text: 'Modern, responsive, and user-friendly applications built using current technologies.' },
  { icon: Layers3, title: 'SaaS Product Development', text: 'Designing and developing scalable SaaS platforms with long-term usability and growth potential.' },
  { icon: Workflow, title: 'Automation & Workflow Systems', text: 'Reducing manual effort and increasing efficiency through intelligent, reliable automation.' },
  { icon: BrainCircuit, title: 'AI-Powered Integrations', text: 'Implementing AI-driven features and tools to enhance decision-making and user experience.' }
];

const approach = [
  { number: '01', title: 'Understand deeply', text: 'We analyze problems before jumping into solutions — clarity first, code second.' },
  { number: '02', title: 'Build smart', text: 'Scalability, performance, and usability are not afterthoughts — they are built in from the start.' },
  { number: '03', title: 'Stay lean', text: 'Efficient execution without unnecessary complexity — we keep things clean and purposeful.' },
  { number: '04', title: 'Improve continuously', text: 'Iterative development and constant optimization — because good software is never truly finished.' }
];

const founders = [
  { initials: 'PP', name: 'Pranshu Pandey', role: 'Co-Founder', text: 'Drives the technical vision and execution backbone of Cognexon — turning complex ideas into working systems.' },
  { initials: 'SS', name: 'Sarthak Sachan', role: 'Co-Founder', text: 'Brings strategic depth and product thinking to every solution — ensuring what we build creates real-world value.' },
  { initials: 'SG', name: 'Sparsh Gupta', role: 'Co-Founder', text: 'Leads with an innovation-first mindset — connecting business needs with modern technology for sustainable impact.' }
];

export function AboutPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />
      <MarketingNav />
      <main className="pt-[72px]">
        <section className="relative overflow-hidden px-5 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute left-[4%] top-[12%] size-[430px] rounded-full bg-emerald-400/10 blur-[145px]" />
          <div className="absolute right-[2%] top-[18%] size-[500px] rounded-full bg-violet-500/14 blur-[150px]" />
          <div className="relative mx-auto grid max-w-[1360px] gap-14 lg:grid-cols-[0.93fr_1.07fr] lg:items-center">
            <div>
              <span className="section-kicker">Cognexon Solutions Private Limited</span>
              <h1 className="mt-7 max-w-4xl font-display text-[clamp(3.5rem,7.2vw,7.4rem)] font-semibold leading-[0.89] tracking-[-0.072em]">We build systems that create <span className="bg-gradient-to-r from-emerald-200 via-cyan-100 to-violet-300 bg-clip-text text-transparent">measurable impact.</span></h1>
              <p className="mt-8 max-w-2xl text-lg leading-8 text-white/52">Cognexon Solutions Private Limited is a technology-driven company focused on building scalable digital solutions that solve real-world problems. We simplify complexity through smart, efficient, and future-ready technology.</p>
              <div className="mt-10 flex flex-wrap gap-3">
                <a className="button-lime button-lime-large" href="#contact">Get in Touch <ArrowRight className="size-4" /></a>
                <a className="button-glass" href="#">Back to Home</a>
              </div>
            </div>

            <div className="company-system-visual" aria-label="Cognexon digital product system illustration">
              <div className="company-system-grid" />
              <div className="company-system-ring ring-one" />
              <div className="company-system-ring ring-two" />
              <div className="company-system-core"><Boxes className="size-11" /><span>Cognexon</span><small>Build · Scale · Improve</small></div>
              <div className="company-system-node node-one"><Code2 className="size-4" /><span>Software</span></div>
              <div className="company-system-node node-two"><Layers3 className="size-4" /><span>SaaS</span></div>
              <div className="company-system-node node-three"><Bot className="size-4" /><span>AI</span></div>
              <div className="company-system-node node-four"><Workflow className="size-4" /><span>Automation</span></div>
              <div className="company-system-beam beam-one" /><div className="company-system-beam beam-two" /><div className="company-system-beam beam-three" /><div className="company-system-beam beam-four" />
            </div>
          </div>

          <div className="relative mx-auto mt-16 grid max-w-[1360px] grid-cols-2 gap-3 lg:grid-cols-4">
            {[['2026', 'Year Founded'], ['5+', 'Service Domains'], ['3', 'Founders'], ['∞', 'Ambition']].map(([value, label]) => (
              <div key={label} className="company-stat-card"><strong>{value}</strong><span>{label}</span></div>
            ))}
          </div>
        </section>

        <section className="border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="grid gap-5 lg:grid-cols-2">
              <article className="company-belief-card belief-mission">
                <div className="company-belief-icon"><Rocket className="size-6" /></div>
                <p>Our Mission</p>
                <h2>Intelligence meets disciplined execution</h2>
                <div className="company-belief-line" />
                <span>To design and deliver high-quality digital solutions that help businesses and individuals operate more efficiently, scale faster, and adapt to an ever-changing technological landscape.</span>
              </article>
              <article className="company-belief-card belief-vision">
                <div className="company-belief-icon"><Lightbulb className="size-6" /></div>
                <p>Our Vision</p>
                <h2>A trusted innovation partner</h2>
                <div className="company-belief-line" />
                <span>To establish Cognexon Solutions Private Limited as a trusted and innovation-focused technology partner known for building impactful, scalable, and reliable digital products.</span>
              </article>
            </div>
          </div>
        </section>

        <section className="py-24 md:py-32">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 md:px-8 lg:grid-cols-[0.72fr_1.28fr]">
            <div><span className="section-kicker">Our Story</span><h2 className="section-title mt-5">Built with a learning-first mindset.</h2></div>
            <div className="company-story-panel">
              <Sparkles className="size-6 text-emerald-200" />
              <p>Cognexon Solutions was founded by a team of young, driven individuals who recognized a gap between traditional service-based development and modern, innovation-led product thinking.</p>
              <p>Instead of relying on rigid processes or outdated systems, we built Cognexon with a flexible approach — where innovation is continuous and solutions are driven by real-world needs rather than assumptions. From the start, we&apos;ve operated lean: faster execution, adaptability, and a strong focus on results.</p>
              <div className="mt-8 flex flex-wrap gap-3 text-xs text-white/42"><span className="company-story-pill"><Gauge className="size-3.5" /> Faster execution</span><span className="company-story-pill"><Globe2 className="size-3.5" /> Real-world needs</span><span className="company-story-pill"><CheckCircle2 className="size-3.5" /> Results focused</span></div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="max-w-4xl"><span className="section-kicker">What We Do</span><h2 className="section-title mt-5">End-to-end technology solutions.</h2><p className="mt-6 max-w-2xl text-lg leading-8 text-white/46">We work across multiple domains to deliver solutions that solve real problems and scale with your growth.</p></div>
            <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map(({ icon: Icon, title, text }, index) => (
                <article key={title} className={`service-domain-card ${index === 0 ? 'service-domain-featured' : ''}`}>
                  <div className="flex items-start justify-between"><span className="service-domain-icon"><Icon className="size-5" /></span><span className="font-mono text-xs text-white/20">0{index + 1}</span></div>
                  <h3>{title}</h3><p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="grid gap-9 lg:grid-cols-[0.72fr_1.28fr] lg:items-end"><div><span className="section-kicker">Our Approach</span><h2 className="section-title mt-5">Simple, effective, results-driven.</h2></div><p className="max-w-2xl justify-self-end text-lg leading-8 text-white/46">We prioritize clarity, speed, and real-world impact over unnecessary complexity. Four pillars guide every engagement — from the first conversation to the final deployment.</p></div>
            <div className="approach-track mt-16">
              {approach.map((item) => <article key={item.number} className="approach-step"><span>{item.number}</span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="max-w-3xl"><span className="section-kicker">Our Team</span><h2 className="section-title mt-5">The people who drive it forward.</h2><p className="mt-6 text-lg leading-8 text-white/46">Technical expertise, execution capability, and a strong vision — the foundation behind everything Cognexon builds.</p></div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {founders.map((founder, index) => (
                <article key={founder.name} className="founder-card">
                  <div className="founder-avatar"><span>{founder.initials}</span><i /></div>
                  <div className="mt-8 flex items-center justify-between"><div><h3>{founder.name}</h3><p>{founder.role}</p></div><span className="font-mono text-xs text-white/20">0{index + 1}</span></div>
                  <div className="founder-divider" /><p className="founder-copy">{founder.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-24 md:px-8 md:py-32">
          <div className="company-final-cta mx-auto max-w-[1320px]"><div><span className="section-kicker">Start a conversation</span><h2 className="mt-5 max-w-3xl font-display text-4xl font-medium tracking-[-0.05em] md:text-6xl">Let&apos;s build something worth shipping.</h2></div><a href="#contact" className="button-lime button-lime-large">Get in Touch <ArrowRight className="size-4" /></a></div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
