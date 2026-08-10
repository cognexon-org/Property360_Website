import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clipboard,
  Clock3,
  Copy,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Sparkles
} from 'lucide-react';
import { MarketingFooter } from './MarketingFooter';
import { MarketingNav } from './MarketingNav';

export function ContactPage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [interest, setInterest] = useState('ProgressionAi construction progress pilot');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const enquiry = useMemo(() => [
    'Cognexon project enquiry',
    `Name: ${name || '[your name]'}`,
    `Company: ${company || '[company / independent]'}`,
    `Interest: ${interest}`,
    '',
    message || '[Tell us about the product, workflow, users, timeline and outcome you want to achieve.]'
  ].join('\n'), [company, interest, message, name]);

  const mailHref = useMemo(() => 'mailto:admin@cognexon.in?subject=' + encodeURIComponent(interest + ' enquiry') + '&body=' + encodeURIComponent(enquiry), [enquiry, interest]);

  async function copyEnquiry() {
    try {
      await navigator.clipboard.writeText(enquiry);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText('Cognexon Solutions Pvt. Ltd., A-235, LIG-3, Barra-8, Near Ramgopal Chauraha Barra, Kanpur Nagar, Uttar Pradesh – 208027');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#07100f] text-white">
      <div className="noise pointer-events-none fixed inset-0 z-50 opacity-[0.035]" />
      <MarketingNav />
      <main className="pt-[72px]">
        <section className="relative overflow-hidden px-5 pb-20 pt-20 md:px-8 md:pb-28 md:pt-28">
          <div className="hero-aurora absolute inset-0" />
          <div className="absolute left-[7%] top-[14%] size-[430px] rounded-full bg-emerald-400/10 blur-[145px]" />
          <div className="absolute right-[4%] top-[15%] size-[470px] rounded-full bg-violet-500/13 blur-[150px]" />
          <div className="relative mx-auto max-w-[1320px]">
            <span className="section-kicker">Contact Us</span>
            <div className="mt-7 grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-end">
              <h1 className="max-w-4xl font-display text-[clamp(3.6rem,7vw,7.2rem)] font-semibold leading-[0.89] tracking-[-0.072em]">Let&apos;s build something <span className="bg-gradient-to-r from-emerald-200 via-cyan-100 to-violet-300 bg-clip-text text-transparent">worth shipping.</span></h1>
              <div className="max-w-2xl justify-self-end"><p className="text-lg leading-8 text-white/52">At Cognexon Solutions Private Limited, we are committed to delivering solutions that go beyond expectations. We focus on building long-term relationships through consistent value, transparency, and adaptability.</p><div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/15 bg-emerald-300/[0.06] px-4 py-2 text-xs font-semibold text-emerald-200"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-70" /><span className="relative size-2 rounded-full bg-emerald-300" /></span>Currently accepting new projects</div></div>
            </div>
          </div>
        </section>

        <section className="relative pb-24 md:pb-32">
          <div className="mx-auto grid max-w-[1320px] gap-5 px-5 md:px-8 lg:grid-cols-3">
            <a className="contact-detail-card" href="mailto:admin@cognexon.in"><span className="contact-detail-icon"><Mail className="size-5" /></span><div><small>Email</small><strong>admin@cognexon.in</strong><p>Send product, service or partnership enquiries.</p></div><ArrowRight className="size-4" /></a>
            <a className="contact-detail-card" href="tel:+916306347946"><span className="contact-detail-icon"><Phone className="size-5" /></span><div><small>Phone</small><strong>+91 6306347946</strong><p>Speak directly with the Cognexon team.</p></div><ArrowRight className="size-4" /></a>
            <div className="contact-detail-card contact-detail-status"><span className="contact-detail-icon"><Clock3 className="size-5" /></span><div><small>Project status</small><strong>Open for new builds</strong><p>Currently accepting new projects.</p></div><span className="contact-status-dot" /></div>
          </div>
        </section>

        <section className="border-y border-white/[0.065] bg-white/[0.018] py-24 md:py-32">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 md:px-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
            <div>
              <span className="section-kicker">Registered Office</span>
              <h2 className="section-title mt-5">Find us in Kanpur.</h2>
              <div className="office-map-card mt-10">
                <div className="office-map-grid" />
                <div className="office-map-road road-one" /><div className="office-map-road road-two" /><div className="office-map-road road-three" />
                <div className="office-map-pin"><MapPin className="size-6" /><span>Cognexon</span></div>
                <div className="office-map-location"><small>Registered office</small><strong>Barra-8 · Kanpur Nagar</strong></div>
              </div>
              <div className="mt-6 rounded-[24px] border border-white/[0.075] bg-white/[0.025] p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">Cognexon Solutions Pvt. Ltd.</p>
                <address className="mt-5 not-italic text-base leading-8 text-white/56">A-235, LIG-3, Barra-8,<br />Near Ramgopal Chauraha Barra,<br />Kanpur Nagar, Uttar Pradesh – 208027</address>
                <button className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-white/52 transition hover:text-emerald-200" onClick={copyAddress}><Copy className="size-3.5" />Copy office address</button>
              </div>
            </div>

            <div className="contact-form-card contact-form-card-v12">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
                <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">Project enquiry</p><h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.04em]">Start a conversation</h2></div>
                <span className="grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]"><MessageSquareText className="size-5 text-white/60" /></span>
              </div>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <label className="contact-field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label>
                <label className="contact-field"><span>Company</span><input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company or independent" /></label>
                <label className="contact-field sm:col-span-2"><span>Interested in</span><select value={interest} onChange={(event) => setInterest(event.target.value)}><option>ProgressionAi construction progress pilot</option><option>Property walkthrough pilot</option><option>Design Studio pilot</option><option>Custom software development</option><option>Web & mobile application</option><option>SaaS product development</option><option>Automation & workflow system</option><option>AI-powered integration</option><option>Technology partnership</option></select></label>
                <label className="contact-field sm:col-span-2"><span>Project details</span><textarea rows={7} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us about the problem, users, expected timeline and the outcome you want to create." /></label>
              </div>
              <div className="mt-6 rounded-2xl border border-emerald-200/10 bg-emerald-200/[0.035] p-4 text-xs leading-5 text-white/40"><div className="flex gap-2"><Sparkles className="mt-0.5 size-4 shrink-0 text-emerald-200" /><span>No website backend is connected in this demo. “Email Cognexon” opens your mail application with the enquiry prepared; “Copy enquiry” keeps a portable text version.</span></div></div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <a className="button-lime button-lime-large" href={mailHref}><Send className="size-4" />Email Cognexon</a>
                <button className="button-glass" onClick={copyEnquiry}>{copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}{copied ? 'Copied' : 'Copy enquiry'}</button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
