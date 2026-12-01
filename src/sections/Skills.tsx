import { motion } from "framer-motion";
import SectionHeading from "../components/SectionHeading";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Skills() {
  const { data } = usePortfolio();
  const h = data.headings.skills;
  return (
    <section id="skills" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {data.skillCategories.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.6 }}
              whileHover={{ y: -6, borderColor: "rgba(255,31,61,0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.35), 0 0 24px rgba(255,31,61,0.08)" }} className="glass rounded-[24px] p-7 border border-white/10 hover:border-[#FF1F3D]/30 transition-colors group">
              <div className="w-10 h-1 bg-[#FF1F3D]/60 rounded-full mb-5 group-hover:w-16 group-hover:bg-[#FF1F3D] transition-all duration-300" />
              <h3 className="text-2xl font-bold text-white mb-3">{s.title}</h3>
              <motion.p whileHover={{ x: 3, color: "rgba(255,255,255,0.72)" }} className="text-white/45 text-xs tracking-[0.16em] font-semibold leading-relaxed mb-7 transition-colors">{s.items}</motion.p>
              <motion.span whileHover={{ y: -3, scale: 1.04, backgroundColor: "rgba(255,31,61,0.2)" }} className="inline-flex px-3 py-1.5 rounded-full bg-[#FF1F3D]/12 border border-[#FF1F3D]/30 text-[#FF4D5E] text-[10px] font-extrabold tracking-widest transition-colors">{s.badge}</motion.span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

