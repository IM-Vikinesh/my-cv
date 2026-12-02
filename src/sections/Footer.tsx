import { Github, Linkedin, Instagram, ArrowUp, Link2 } from "lucide-react";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Footer() {
  const { data } = usePortfolio();
  return (
    <footer className="px-4 pb-8 pt-4">
      <div className="section-shell glass rounded-[24px] px-6 md:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="font-display text-2xl text-white"><span className="text-red">S.</span>Vikinesh</div>
        <div className="flex flex-wrap justify-center gap-5 text-[11px] font-bold tracking-[0.14em] uppercase text-white/55">
          {data.ui.footerLinks.map((l) => <a key={l.href+l.label} href={l.href} className="relative py-1 hover:text-red-hot transition-colors duration-300 after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-red after:shadow-[0_0_10px_rgba(var(--red-rgb),0.8)] after:transition-all after:duration-300 hover:after:w-full">{l.label}</a>)}
        </div>
        <div className="flex items-center gap-3">
          {data.socialLinks.filter((link) => link.label && link.url).map(({ label, url, iconSvg }) => {
            const name = label.toLowerCase();
            const Icon = name.includes("github") ? Github : name.includes("linkedin") ? Linkedin : name.includes("instagram") ? Instagram : Link2;
            return <a key={`${label}-${url}`} href={url} target="_blank" rel="noreferrer" aria-label={label} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-red hover:border-red/40 transition">{iconSvg ? <img src={iconSvg} alt="" className="h-4 w-4 object-contain" /> : <Icon size={16} />}</a>;
          })}
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="w-10 h-10 rounded-full bg-red/15 border border-red/35 flex items-center justify-center text-red hover:bg-red hover:text-white transition" aria-label="Back to top"><ArrowUp size={16} /></button>
        </div>
      </div>
      <p data-admin-trigger className="text-center text-white/35 text-xs mt-5 cursor-default select-none">Â© {new Date().getFullYear()} {data.site.name}. {data.ui.footerText}</p>
    </footer>
  );
}


