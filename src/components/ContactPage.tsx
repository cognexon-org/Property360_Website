import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Clipboard, Globe2, Mail, MessageSquareText } from 'lucide-react';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';

export function ContactPage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [interest, setInterest] = useState('Property tours');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const enquiry = useMemo(() => [
    'PropertyTour360 enquiry',
    `Name: ${name || '[your name]'}`,
    `Company: ${company || '[company / independent]'}`,
    `Interest: ${interest}`,
    '',
    message || '[Tell us about the properties, rooms, team and launch goal.]'
  ].join('\n'), [company, interest, message, name]);

  async function copyEnquiry() {
    try {
      await navigator.clipboard.writeText(enquiry);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />
      <MarketingNav />
      <main className="pt-[72px]">
        <section className="relative overflow-hidden py-24 md:py-32">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute left-[10%] top-[15%] size-[420px] rounded-full bg-emerald-400/10 blur-[140px]" />
          <div className="relative mx-auto grid max-w-[1280px] gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <span className="section-kicker">Contact</span>
              <h1 className="mt-6 font-display text-[clamp(3.5rem,6vw,6.3rem)] font-semibold leading-[0.92] tracking-[-0.068em]">Bring your property workflow into the room.</h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-white/48">Tell Cognexon whether you are evaluating property-tour capture, an interior-design workflow, a managed pilot or an organisation deployment.</p>
              <div className="mt-10 space-y-3">
                <a className="contact-route-card" href="https://www.cognexon.in/" target="_blank" rel="noreferrer">
                  <span><Globe2 className="size-5" /></span><div><b>Cognexon website</b><small>Company, capabilities and project portfolio</small></div><ArrowUpRight className="size-4" />
                </a>
                <a className="contact-route-card" href="#plans">
                  <span><MessageSquareText className="size-5" /></span><div><b>View pilot plans</b><small>Compare free, tour, studio and business options</small></div><ArrowRight className="size-4" />
                </a>
              </div>
            </div>

            <div className="contact-form-card">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
                <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">Project enquiry</p><h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.04em]">Start a conversation</h2></div>
                <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]"><Mail className="size-5 text-white/60" /></span>
              </div>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <label className="contact-field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label>
                <label className="contact-field"><span>Company</span><input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company or independent" /></label>
                <label className="contact-field sm:col-span-2"><span>Interested in</span><select value={interest} onChange={(event) => setInterest(event.target.value)}><option>Property tours</option><option>Designer Studio</option><option>Both product modes</option><option>Business / white label</option><option>Technology partnership</option></select></label>
                <label className="contact-field sm:col-span-2"><span>Project details</span><textarea rows={7} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Property count, target users, cities, timeline and the outcome you want to test." /></label>
              </div>
              <div className="mt-6 rounded-2xl border border-amber-200/10 bg-amber-200/[0.035] p-4 text-xs leading-5 text-white/38">This website build has no backend. The button below copies a formatted enquiry so you can paste it into Cognexon’s official contact channel.</div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button className="button-lime button-lime-large flex-1" onClick={copyEnquiry}>{copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}{copied ? 'Enquiry copied' : 'Copy enquiry'}</button>
                <a className="button-glass" href="https://www.cognexon.in/" target="_blank" rel="noreferrer">Open Cognexon <ArrowUpRight className="size-4" /></a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
