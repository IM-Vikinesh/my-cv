import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Navbar() {
  const { data } = usePortfolio();
  const links = data.ui.navLinks.filter(l => l.label && l.href);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const secs = links.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const obs = new IntersectionObserver((entries) => {
      const v = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (v?.target.id) setActive(v.target.id);
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0.2, 0.5] });
    secs.forEach((s) => obs.observe(s));
    return () => { window.removeEventListener("scroll", onScroll); obs.disconnect(); };
  }, [data.ui.navLinks]);

  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const go = (href: string) => { setOpen(false); if (href.startsWith("#")) document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" }); else window.location.href = href; };

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-[120] px-4">
        <nav className={`section-shell glass rounded-full px-5 md:px-7 flex items-center justify-between gap-4 transition-all ${scrolled ? "py-3 bg-black/30" : "py-4"}`}>
          <a href="#home" onClick={(e) => { e.preventDefault(); go("#home"); }} className="font-display text-2xl tracking-wide text-white shrink-0">
            <span className="text-[#FF1F3D]">S.</span>Vikinesh
          </a>
          <div className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <a key={l.href + l.label} href={l.href} onClick={(e) => { if (l.href.startsWith("#")) { e.preventDefault(); go(l.href); } }}
                className={`relative text-[11px] font-bold tracking-[0.18em] uppercase transition-colors duration-300 py-1 ${active === l.href.replace("#", "") ? "text-white" : "text-white/55 hover:text-[#FF4D5E]"} after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:bg-[#FF1F3D] after:shadow-[0_0_10px_rgba(255,31,61,0.8)] after:transition-all after:duration-300 ${active === l.href.replace("#","") ? "after:w-full" : "after:w-0 hover:after:w-full"}`}>
                {l.label}
              </a>
            ))}
          </div>
          <a href="#contact" onClick={(e) => { e.preventDefault(); go("#contact"); }} className="hidden md:inline-flex px-5 py-2.5 rounded-full bg-[#FF1F3D] text-white text-[11px] font-extrabold tracking-[0.14em] uppercase red-glow hover:bg-white hover:text-[#FF1F3D] hover:shadow-[0_0_24px_rgba(255,255,255,0.35)] transition-all duration-300">{data.ui.navCta}</a>
          <button className="md:hidden text-white p-2" onClick={() => setOpen((v) => !v)} aria-label="Menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </nav>
      </header>
      {open && (
        <div className="fixed inset-0 z-[110] bg-[#07060A]/96 backdrop-blur-xl flex flex-col items-center justify-center gap-7 md:hidden px-6">
          {links.map((l) => <a key={l.href + l.label} href={l.href} onClick={(e) => { if (l.href.startsWith("#")) { e.preventDefault(); go(l.href); } }} className="text-2xl font-display tracking-wider text-white hover:text-[#FF4D5E] hover:drop-shadow-[0_0_12px_rgba(255,31,61,0.55)] transition-all duration-300">{l.label.toUpperCase()}</a>)}
          <a href="#contact" onClick={(e) => { e.preventDefault(); go("#contact"); }} className="mt-2 px-8 py-3 rounded-full bg-[#FF1F3D] text-white font-bold tracking-widest red-glow hover:bg-white hover:text-[#FF1F3D] transition-all duration-300">{data.ui.navCta}</a>
        </div>
      )}
    </>
  );
}
