import { motion } from "framer-motion";

export default function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-12 md:mb-16">
      <motion.p initial={{ opacity: 0, y: 14, letterSpacing: "0.5em" }} whileInView={{ opacity: 1, y: 0, letterSpacing: "0.3em" }} viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="text-[#FF1F3D] text-[11px] md:text-xs font-bold uppercase mb-4">{eyebrow}</motion.p>
      <div className="overflow-hidden">
        <motion.h2 initial={{ opacity: 0, y: "100%" }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as any }}
          className="font-display text-[clamp(2.6rem,7vw,6rem)] leading-[0.95] tracking-tight text-white uppercase">
          {title}<span className="text-[#FF1F3D]">.</span>
        </motion.h2>
      </div>
      <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 }} className="mt-5 h-[3px] w-16 origin-left bg-[#FF1F3D] shadow-[0_0_14px_rgba(255,31,61,0.6)]" />
    </div>
  );
}
