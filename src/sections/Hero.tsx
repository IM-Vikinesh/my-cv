import { motion } from "framer-motion";
import { ArrowRight, Download, Github, Instagram, Linkedin, Link2 } from "lucide-react";
import { usePortfolio } from "../lib/PortfolioContext";
import { resolveImageUrl } from "../lib/utils";
import { useState } from "react";

export default function Hero({ ready }: { ready: boolean }) {
  const { data } = usePortfolio();
  const [resumeNotice, setResumeNotice] = useState(false);
  const [resumeDownloadError, setResumeDownloadError] = useState("");
  const downloadResume = async () => {
    if (!data.resume) {
      setResumeDownloadError("");
      setResumeNotice(true);
      return;
    }
    setResumeNotice(false);
    setResumeDownloadError("");
    try {
      const response = await fetch(data.resume.data);
      if (!response.ok) throw new Error(`Resume download failed (${response.status}).`);
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = data.resume.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      setResumeDownloadError(error instanceof Error ? error.message : "Could not download the resume.");
    }
  };
  const show = (d = 0) => ({
    initial: { opacity: 0, y: 28 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.8, delay: d, ease: [0.22, 1, 0.36, 1] as any },
  });

  return (
    <section id="home" className="relative px-4 pt-28 md:pt-32 pb-16 md:pb-20">
      <div className="group section-shell glass rounded-[32px] md:rounded-[40px] p-6 md:p-10 lg:p-12 overflow-hidden relative border border-white/10 hover:border-red/35 hover:shadow-[0_20px_60px_rgba(0,0,0,0.45),0_0_30px_rgba(var(--red-rgb),0.08)] transition-[border-color,box-shadow] duration-300">
        <div className="absolute inset-0 bg-[linear-gradient(130deg,rgba(18,44,40,0.24),rgba(7,6,10,0.03)_45%,rgba(7,6,10,0.2))]" />
        <motion.div className="absolute -right-16 top-10 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(var(--red-rgb),0.28),transparent_68%)]"
          animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
        <div className="absolute inset-0 bg-red/0 group-hover:bg-red/[0.03] transition-colors duration-300 pointer-events-none" />
        <div className="relative z-10 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-8 items-center">
          <div>
            <motion.p {...show(0)} whileHover={{ x: 4, color: "var(--red-hot)" }} className="text-red text-[11px] md:text-xs font-bold tracking-[0.28em] uppercase mb-6 inline-block cursor-default transition-colors">{data.site.roles.join(" • ")}</motion.p>
            <motion.h1 {...show(0.08)} className="font-display text-[clamp(3.8rem,10vw,8.2rem)] leading-[0.88] tracking-tight text-white cursor-default">
              <motion.span whileHover={{ x: 6 }} className="block transition-transform">S.<span className="text-red group-hover:drop-shadow-[0_0_24px_rgba(var(--red-rgb),0.35)] transition-all">VIKINESH</span></motion.span>
            </motion.h1>
            <motion.p {...show(0.16)} whileHover={{ x: 4 }} className="mt-6 text-lg md:text-2xl font-extrabold tracking-wide uppercase text-white/95 hover:text-white transition-colors cursor-default">
              {data.site.heroSubtitle}
            </motion.p>
            <motion.p {...show(0.24)} whileHover={{ x: 4, color: "rgba(255,255,255,0.82)" }} className="mt-5 max-w-xl text-white/62 text-base md:text-lg leading-relaxed transition-colors cursor-default">{data.site.tagline}</motion.p>
            <motion.div {...show(0.32)} className="mt-9 flex flex-wrap gap-4">
              <a href="#projects" onClick={(e) => { e.preventDefault(); document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" }); }}
                className="group/btn px-7 py-3.5 rounded-full glass glass-hover text-xs font-extrabold tracking-[0.14em] uppercase inline-flex items-center gap-2 hover:shadow-[0_0_24px_rgba(var(--red-rgb),0.12)]">
                {data.ui.heroPrimaryCta} <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
              </a>
              <button type="button" onClick={downloadResume}
                className="px-7 py-3.5 rounded-full glass glass-hover text-xs font-extrabold tracking-[0.14em] uppercase inline-flex items-center gap-2">
                {data.ui.heroResumeCta} <Download size={14} />
              </button>
              <a href="#contact" onClick={(e) => { e.preventDefault(); document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }); }}
                className="px-7 py-3.5 rounded-full bg-red text-white text-xs font-extrabold tracking-[0.14em] uppercase red-glow hover:bg-white hover:text-red hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(255,255,255,0.3)] transition-all duration-300">{data.ui.heroSecondaryCta}</a>
            </motion.div>
            {resumeNotice && <p role="status" className="mt-3 text-sm font-semibold text-red-hot">Resume will update Soon</p>}
            {resumeDownloadError && <p role="alert" className="mt-3 text-sm font-semibold text-red-hot">Could not download the resume. {resumeDownloadError}</p>}
            <motion.div {...show(0.4)} className="mt-5 flex flex-wrap gap-3" aria-label="Social profiles">
              {data.socialLinks.filter(link => link.label && link.url).map(({ label, url, iconSvg }) => {
                const name = label.toLowerCase();
                const Icon = name.includes("github") ? Github : name.includes("linkedin") ? Linkedin : name.includes("instagram") ? Instagram : Link2;
                return <a key={`${label}-${url}`} href={url} target="_blank" rel="noreferrer" aria-label={`Visit ${label}`} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/75 transition hover:-translate-y-0.5 hover:border-red/40 hover:bg-red/10 hover:text-white">
                  {iconSvg ? <img src={iconSvg} alt="" className="h-4 w-4 object-contain" /> : <Icon size={16} />}
                  <span>{label}</span>
                </a>;
              })}
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={ready ? { opacity: 1, scale: 1, y: 0 } : {}} transition={{ duration: 1, delay: 0.18, ease: [0.22, 1, 0.36, 1] as any }}
            className="relative flex justify-center lg:justify-end">
            <motion.div className="absolute w-[min(28rem,80vw)] aspect-square rounded-full bg-[radial-gradient(circle,rgba(var(--red-rgb),0.42),rgba(var(--red-rgb),0.08)_45%,transparent_72%)]"
              animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }} />
            <motion.div whileHover={{ rotate: -1, scale: 1.01 }} transition={{ type: "spring", stiffness: 180, damping: 18 }}
              className="relative w-[min(400px,78vw)] aspect-[0.82] rounded-[210px_210px_34px_34px] overflow-hidden border border-red/25 shadow-[0_20px_70px_rgba(0,0,0,0.45)]">
              <img src={resolveImageUrl(data.site.portrait)} alt={data.site.name} className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07060A]/80 via-transparent to-transparent" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[inherit]" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
