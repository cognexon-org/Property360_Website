import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Brand } from './Brand';

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#07100f] py-12">
      <div className="mx-auto grid max-w-[1320px] gap-9 px-5 md:grid-cols-[1.15fr_1fr_1fr] md:px-8">
        <div>
          <Brand />
          <p className="mt-5 max-w-sm text-xs leading-6 text-white/32">ProgressionAi is a Cognexon reality-intelligence product focused first on repeat construction-site capture, spatial project history and remote progress review. Walkthrough and design capabilities remain supporting layers.</p>
          <a className="mt-5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.17em] text-white/38 transition hover:text-emerald-200" href="https://www.cognexon.in/" target="_blank" rel="noreferrer">Visit Cognexon <ArrowUpRight className="size-3" /></a>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/28">Contact Cognexon</p>
          <div className="mt-5 space-y-3 text-xs text-white/42"><a className="flex items-center gap-2 transition hover:text-emerald-200" href="mailto:admin@cognexon.in"><Mail className="size-3.5" />admin@cognexon.in</a><a className="flex items-center gap-2 transition hover:text-emerald-200" href="tel:+916306347946"><Phone className="size-3.5" />+91 6306347946</a><p className="flex items-start gap-2 leading-5"><MapPin className="mt-0.5 size-3.5 shrink-0" />Barra-8, Kanpur Nagar,<br />Uttar Pradesh – 208027</p></div>
        </div>
        <div className="md:text-right">
          <p className="text-xs leading-5 text-white/30">Progress, change and issue intelligence must remain evidence-linked and human-reviewable. Structural, engineering, code-compliance and regulated decisions require qualified professional verification.</p>
          <div className="mt-6 text-xs text-white/24">© 2026 Cognexon Solutions Pvt. Ltd.</div>
        </div>
      </div>
    </footer>
  );
}
