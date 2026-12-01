import { motion } from "framer-motion";
import SectionHeading from "../components/SectionHeading";
import { usePortfolio } from "../lib/PortfolioContext";

export default function TechStack() {
  const { data } = usePortfolio();
  const h = data.headings.tech;
  return (
    <section id="tech" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow="Languages & Tools" title="MY TECH STACK" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-5">
          {data.techStack.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 24, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.55 }}
              whileHover={{ y: -8, scale: 1.02 }} className="glass rounded-[22px] p-5 md:p-6 flex flex-col items-center gap-4 text-center border border-white/10 hover:border-[#FF1F3D]/30 hover:shadow-[0_12px_40px_rgba(255,31,61,0.08)] transition-all cursor-default">
              <motion.img whileHover={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 0.5 }} src={`https://cdn.simpleicons.org/${t.icon}/${t.color.replace("#", "")}`} alt={t.name} className="w-11 h-11 object-contain" loading="lazy" />
              <span className="text-sm font-semibold text-white/75">{t.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

