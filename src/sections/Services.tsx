import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Services() {
  const { data } = usePortfolio();
  const h = data.headings.services;
  const specialtyIds = data.services.filter((service) => service.specialty).map((service) => service.id);
  const specialtyKey = JSON.stringify(specialtyIds);
  const [open, setOpen] = useState<string | null>(specialtyIds[0] || null);
  const previousSpecialtyIds = useRef(specialtyIds);
  useEffect(() => {
    const previousIds = new Set(previousSpecialtyIds.current);
    const newlySelected = specialtyIds.find((id) => !previousIds.has(id));
    setOpen((current) => newlySelected || (current && specialtyIds.includes(current) ? current : specialtyIds[0] || null));
    previousSpecialtyIds.current = specialtyIds;
  }, [specialtyKey]);
  return (
    <section id="services" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <div className="space-y-4">
          {data.services.map((s, i) => {
            const isOpen = open === s.id;
            return (
              <Reveal key={s.id} delay={i * 0.05}>
                <motion.div layout whileHover={{ y: -4, borderColor: "rgba(var(--red-rgb),0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.35), 0 0 24px rgba(var(--red-rgb),0.08)" }} className={`glass rounded-[22px] overflow-hidden transition-colors duration-300 ${isOpen ? "border-red/30" : ""}`}>
                  <button onClick={() => setOpen(isOpen ? null : s.id)} className="w-full text-left px-5 md:px-7 py-5 md:py-6 flex items-center gap-4 md:gap-6 group">
                    <span className={`w-12 h-12 md:w-14 md:h-14 rounded-full border flex items-center justify-center shrink-0 font-display text-lg transition-all duration-300 ${isOpen ? "bg-red border-red text-white shadow-[0_0_24px_rgba(var(--red-rgb),0.35)]" : "border-red/35 bg-red/10 text-white"}`}>{s.id}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg md:text-2xl font-bold text-white group-hover:text-white/95">{s.title}</h3>
                        {s.specialty && <motion.span whileHover={{ y: -2, scale: 1.04 }} className="px-3 py-1 rounded-full bg-red/12 border border-red/30 text-red-hot text-[10px] font-extrabold tracking-widest">SPECIALTY</motion.span>}
                      </div>
                      <p className="text-white/45 text-sm mt-1 md:hidden">{s.price}</p>
                    </div>
                    <div className="hidden md:block text-right mr-2">
                      <div className="text-[10px] tracking-[0.18em] text-white/40 font-bold uppercase">{data.ui.servicesPriceLabel}</div>
                      <motion.div whileHover={{ scale: 1.03, color: "var(--red-hot)" }} className="text-white font-bold">{s.price}</motion.div>
                    </div>
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${isOpen ? "bg-red border-red text-white" : "border-red/35 text-red"}`}><ArrowUpRight size={18} /></motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as any }} className="overflow-hidden">
                        <div className="px-5 md:px-7 pb-6 md:pl-[6.5rem]">
                          <motion.p whileHover={{ x: 4, color: "rgba(255,255,255,0.82)" }} className="text-white/60 mb-4 max-w-3xl transition-colors">{s.desc}</motion.p>
                          <div className="flex flex-wrap gap-2 mb-5">{s.deliverables.map((d) => <motion.span key={d} whileHover={{ y: -3, scale: 1.04, borderColor: "rgba(var(--red-rgb),0.45)", backgroundColor: "rgba(var(--red-rgb),0.12)" }} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70 transition-colors">{d}</motion.span>)}</div>
                          <a href="#contact" onClick={(e) => { e.preventDefault(); document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex px-5 py-2.5 rounded-full bg-red text-[11px] font-extrabold tracking-widest uppercase red-glow hover:brightness-110 transition">{data.ui.servicesBookLabel}</a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}


