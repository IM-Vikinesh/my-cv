import { useEffect, useRef, useState } from "react";
import { useInView, motion } from "framer-motion";
import { usePortfolio } from "../lib/PortfolioContext";

function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    setV(0);
    const t0 = performance.now(); const dur = 900;
    let raf = 0;
    const tick = (now: number) => { const p = Math.min((now - t0) / dur, 1); setV(Math.floor((1 - Math.pow(1 - p, 3)) * to)); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, suffix]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export default function Stats() {
  const { data } = usePortfolio();
  return (
    <section id="stats" className="px-4 py-8 md:py-12">
      <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="section-shell glass rounded-[28px] p-6 md:p-10 grid md:grid-cols-3 gap-6 md:gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,31,61,0.08),transparent_35%),radial-gradient(circle_at_80%_100%,rgba(255,31,61,0.06),transparent_35%)] pointer-events-none" />
        {data.stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] as any }}
            whileHover={{ y: -8, scale: 1.02 }}
            className={`group relative text-center px-6 py-6 md:py-7 rounded-2xl border border-transparent hover:border-[#FF1F3D]/25 hover:bg-white/[0.03] transition-colors duration-300 ${i < data.stats.length - 1 ? "md:after:absolute md:after:right-[-0.55rem] md:after:top-1/2 md:after:-translate-y-1/2 md:after:h-16 md:after:w-px md:after:bg-white/10" : ""}`}
          >
            <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_top,rgba(255,31,61,0.14),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-24 h-24 bg-[#FF1F3D]/0 group-hover:bg-[#FF1F3D]/10 blur-2xl rounded-full transition-colors duration-300 pointer-events-none" />
            <div className="relative">
              <motion.div whileHover={{ scale: 1.03 }} className="font-display text-5xl md:text-6xl text-white group-hover:text-[#FF4D5E] transition-colors duration-300 group-hover:drop-shadow-[0_0_18px_rgba(255,31,61,0.35)]">
                <Count to={s.value} suffix={s.suffix} />
              </motion.div>
              <div className="mx-auto mt-4 mb-3 h-px w-10 bg-[#FF1F3D]/40 group-hover:w-16 group-hover:bg-[#FF1F3D] transition-all duration-300" />
              <motion.p whileHover={{ y: -2 }} className="text-[11px] md:text-xs tracking-[0.24em] font-bold text-white/50 uppercase group-hover:text-white/80 transition-colors duration-300">{s.label}</motion.p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

