import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import SectionHeading from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { usePortfolio } from "../lib/PortfolioContext";

export default function About() {
  const { data } = usePortfolio();
  const h = data.headings.about;
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 180, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 20 });

  function onMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() { mx.set(0); my.set(0); }

  const hoverCard = { y: -4, borderColor: "rgba(var(--red-rgb),0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.35), 0 0 24px rgba(var(--red-rgb),0.08)" };

  return (
    <section id="about" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <Reveal>
          <motion.div
            ref={ref}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            className="glass rounded-[30px] p-7 md:p-10 max-w-5xl border border-white/10 hover:border-red/35 hover:shadow-[0_24px_70px_rgba(0,0,0,0.45),0_0_30px_rgba(var(--red-rgb),0.08)] transition-[border-color,box-shadow] duration-300"
          >
            <div className="space-y-4 mb-8">
              {data.about.map((p, i) => (
                <motion.p key={i} whileHover={{ x: 4, color: "rgba(255,255,255,0.82)" }} className="text-white/68 leading-relaxed text-base md:text-lg transition-colors">{p}</motion.p>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <motion.div whileHover={hoverCard} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition-colors">
                <p className="text-[11px] font-bold tracking-[0.28em] text-red uppercase mb-4">{data.ui.aboutTechLabel}</p>
                <div className="flex flex-wrap gap-2.5">
                  {data.aboutTech.map((t, i) => (
                    <motion.span key={t} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
                      whileHover={{ y: -4, scale: 1.04, borderColor: "rgba(var(--red-rgb),0.45)", backgroundColor: "rgba(var(--red-rgb),0.12)" }}
                      className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-semibold text-white/85 cursor-default transition-colors">{t}</motion.span>
                  ))}
                </div>
              </motion.div>

              <motion.div whileHover={hoverCard} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition-colors">
                <p className="text-[11px] font-bold tracking-[0.28em] text-red uppercase mb-4">{data.ui.aboutFocusLabel}</p>
                <div className="flex flex-wrap gap-2.5">
                  {data.aboutFocus.map((t) => (
                    <motion.span key={t} whileHover={{ y: -4, scale: 1.04, borderColor: "rgba(var(--red-rgb),0.5)", backgroundColor: "rgba(var(--red-rgb),0.16)" }}
                      className="px-4 py-2 rounded-full border border-red/25 bg-red/10 text-sm font-semibold text-white/88 cursor-default transition-colors">{t}</motion.span>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
