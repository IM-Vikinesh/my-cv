import { Github, Linkedin, Instagram, ArrowUp } from "lucide-react";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Footer() {
  const { data } = usePortfolio();
  return (
    <footer className="px-4 pb-8 pt-4">
      <div className="section-shell glass rounded-[24px] px-6 md:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="font-display text-2xl text-white"><span className="text-[#FF1F3D]">S.</span>Vikinesh</div>
        <div className="flex flex-wrap justify-center gap-5 text-[11px] font-bold tracking-[0.14em] uppercase text-white/55">
          {data.ui.footerLinks.map((l) => <a key={l.href+l.label} href={l.href} className="relative py-1 hover:text-[#FF4D5E] transition-colors duration-300 after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-[#FF1F3D] after:shadow-[0_0_10px_rgba(255,31,61,0.8)] after:transition-all after:duration-300 hover:after:w-full">{l.label}</a>)}
        </div>
        <div className="flex items-center gap-3">
          {[{ I: Github, h: data.contact.github }, { I: Linkedin, h: data.contact.linkedin }, { I: Instagram, h: data.contact.instagram }].map(({ I, h }, i) => (
            <a key={i} href={h} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-[#FF1F3D] hover:border-[#FF1F3D]/40 transition"><I size={16} /></a>
          ))}
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="w-10 h-10 rounded-full bg-[#FF1F3D]/15 border border-[#FF1F3D]/35 flex items-center justify-center text-[#FF1F3D] hover:bg-[#FF1F3D] hover:text-white transition" aria-label="Back to top"><ArrowUp size={16} /></button>
        </div>
      </div>
      <p data-admin-trigger className="text-center text-white/35 text-xs mt-5 cursor-default select-none">Â© {new Date().getFullYear()} {data.site.name}. {data.ui.footerText}</p>
    </footer>
  );
}


