import { motion } from "framer-motion";
import SectionHeading from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Education() {
  const { data } = usePortfolio();
  const h = data.headings.education;
  return (
    <section id="education" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <div className="relative max-w-4xl">
          <div className="absolute left-4 md:left-6 top-0 bottom-0 w-px bg-gradient-to-b from-red/60 via-red/20 to-transparent" />
          <div className="space-y-6">
            {data.education.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08}>
                <motion.article className="relative pl-12 md:pl-16">
                  <span className="absolute left-[11px] md:left-[19px] top-8 w-3 h-3 rounded-full bg-red shadow-[0_0_0_4px_rgba(var(--red-rgb),0.15),0_0_18px_rgba(var(--red-rgb),0.5)]" />
                  <motion.div whileHover={{ y: -4, x: 4, borderColor: "rgba(var(--red-rgb),0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.35), 0 0 24px rgba(var(--red-rgb),0.08)" }} className="glass rounded-[24px] p-6 md:p-7 border border-white/10 hover:border-red/25 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="text-red text-[11px] font-bold tracking-[0.22em] uppercase mb-2">{item.period}</p>
                        <h3 className="text-xl md:text-2xl font-bold text-white">{item.title}</h3>
                        <p className="text-white/55 mt-1">{item.institution}</p>
                      </div>
                    </div>
                    <motion.p whileHover={{ x: 3, color: "rgba(255,255,255,0.8)" }} className="text-white/62 leading-relaxed mb-4 transition-colors">{item.desc}</motion.p>
                    <div className="flex flex-wrap gap-2">
                      {item.highlights.map((h) => (
                        <motion.span key={h} whileHover={{ y: -3, scale: 1.04, borderColor: "rgba(var(--red-rgb),0.45)", backgroundColor: "rgba(var(--red-rgb),0.12)" }} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-white/72 transition-colors">{h}</motion.span>
                      ))}
                    </div>
                  </motion.div>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}



