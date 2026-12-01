import { useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { X, ExternalLink, Github, ArrowUpRight } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { usePortfolio } from "../lib/PortfolioContext";
import { resolveImageUrl } from "../lib/utils";
import type { ProjectItem } from "../types/admin";

type Project = ProjectItem;

function ProjectCard({ p, onOpen, index }: { p: Project; onOpen: () => void; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 200, damping: 20 });

  function onMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() { mx.set(0); my.set(0); }

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.65, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] as any }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onOpen}
      className="group glass rounded-[24px] overflow-hidden cursor-pointer relative border border-white/10 hover:border-[#FF1F3D]/35 hover:shadow-[0_20px_60px_rgba(0,0,0,0.45),0_0_30px_rgba(255,31,61,0.08)] transition-[border-color,box-shadow] duration-300"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img src={resolveImageUrl(p.image)} alt={p.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0A12] via-[#0E0A12]/15 to-transparent" />
        <div className="absolute inset-0 bg-[#FF1F3D]/0 group-hover:bg-[#FF1F3D]/5 transition-colors duration-300" />
        <span className="absolute top-4 left-4 font-display text-4xl text-white/15">{p.id}</span>
        <span className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/35 border border-white/15 backdrop-blur flex items-center justify-center text-white/70 group-hover:text-white group-hover:bg-[#FF1F3D] group-hover:border-[#FF1F3D] transition-all duration-300">
          <ArrowUpRight size={16} />
        </span>
      </div>
      <div className="p-6">
        <p className="text-[#FF1F3D] text-[10px] font-bold tracking-[0.22em] uppercase mb-2">{p.type}</p>
        <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-white transition-colors">{p.title}</h3>
        <motion.p whileHover={{ x: 3, color: "rgba(255,255,255,0.78)" }} className="text-white/58 text-sm leading-relaxed mb-4 transition-colors">{p.desc}</motion.p>
        <div className="flex flex-wrap gap-2 mb-5">
          {p.tags.map((tag) => <motion.span key={tag} whileHover={{ y: -3, scale: 1.04, borderColor: "rgba(255,31,61,0.45)", backgroundColor: "rgba(255,31,61,0.12)" }} className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/5 border border-white/10 text-white/70 transition-colors">{tag}</motion.span>)}
        </div>
        <div className="flex flex-wrap gap-3" onClick={(e) => e.stopPropagation()}>
          {p.live && p.live !== "#" && <a href={p.live} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-full bg-[#FF1F3D] text-[10px] font-extrabold tracking-widest uppercase red-glow inline-flex items-center gap-2 hover:bg-white hover:text-[#FF1F3D] transition-all duration-300"><ExternalLink size={13} /> Demo</a>}
          {p.github && p.github !== "#" && <a href={p.github} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-full glass glass-hover text-[10px] font-extrabold tracking-widest uppercase inline-flex items-center gap-2 hover:bg-white hover:text-[#07060A] transition-all duration-300"><Github size={13} /> Source</a>}
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const { data } = usePortfolio();
  const h = data.headings.projects;
  const [active, setActive] = useState<Project | null>(null);
  return (
    <section id="projects" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {data.projects.map((p, i) => <ProjectCard key={p.id} p={p} index={i} onOpen={() => setActive(p)} />)}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-black/72 backdrop-blur-sm p-4 pt-24 md:pt-28 flex items-start md:items-center justify-center overflow-y-auto" onClick={() => setActive(null)}>
            <motion.div initial={{ y: 30, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35 }}
              onClick={(e) => e.stopPropagation()} className="glass max-w-4xl w-full rounded-[28px] overflow-hidden max-h-[calc(100vh-7rem)] md:max-h-[calc(100vh-8rem)] overflow-y-auto">
              <div className="relative aspect-video"><img src={resolveImageUrl(active.image)} alt={active.title} className="w-full h-full object-cover" />
                <button onClick={() => setActive(null)} className="absolute top-4 right-4 w-10 h-10 rounded-full glass flex items-center justify-center text-white hover:bg-[#FF1F3D] transition"><X size={18} /></button>
              </div>
              <div className="p-7 md:p-8">
                <p className="text-[#FF1F3D] text-xs font-bold tracking-[0.22em] uppercase mb-2">{active.type}</p>
                <h3 className="font-display text-4xl md:text-5xl text-white mb-4">{active.title}</h3>
                <motion.p whileHover={{ x: 4, color: "rgba(255,255,255,0.84)" }} className="text-white/68 leading-relaxed mb-4 transition-colors">{active.desc}</motion.p>
                <motion.p whileHover={{ x: 4 }} className="text-white/85 leading-relaxed mb-6 border-l-2 border-[#FF1F3D]/50 pl-4 transition-colors">{active.impact}</motion.p>
                <div className="flex flex-wrap gap-2 mb-8">{active.tags.map((tag) => <motion.span key={tag} whileHover={{ y: -3, scale: 1.04, borderColor: "rgba(255,31,61,0.45)", backgroundColor: "rgba(255,31,61,0.12)" }} className="px-3 py-1.5 rounded-full text-[11px] font-bold uppercase bg-white/5 border border-white/10 text-white/75 transition-colors">{tag}</motion.span>)}</div>
                <div className="flex flex-wrap gap-4">
                  <a href={active.live} target="_blank" rel="noreferrer" className="px-6 py-3 rounded-full bg-[#FF1F3D] text-xs font-extrabold tracking-widest uppercase red-glow inline-flex items-center gap-2 hover:bg-white hover:text-[#FF1F3D] transition-all duration-300"><ExternalLink size={14} /> Demo</a>
                  <a href={active.github} target="_blank" rel="noreferrer" className="px-6 py-3 rounded-full glass glass-hover text-xs font-extrabold tracking-widest uppercase inline-flex items-center gap-2 hover:bg-white hover:text-[#07060A] transition-all duration-300"><Github size={14} /> GitHub</a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

