import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone, MessageCircle, Send, Copy, Check } from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import { Reveal } from "../components/Reveal";
import { usePortfolio } from "../lib/PortfolioContext";
import { apiPostMessage } from "../lib/adminStorage";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  message: z.string().min(10, "Tell me a bit more about your project"),
  bot: z.string().max(0).optional(),
});
type Form = z.infer<typeof schema>;

export default function Contact() {
  const { data } = usePortfolio();
  const h = data.headings.contact;
  const [copied, setCopied] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });

  const copy = async (val: string, key: string) => { await navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(""), 1400); };
  const onSubmit = async (form: Form) => {
    setStatus("loading");
    try {
      await apiPostMessage({ name: form.name, email: form.email, message: form.message, subject: "Portfolio contact" });
      setStatus("success"); reset();
    } catch { setStatus("error"); }
  };

  const rows = [
    { icon: MessageCircle, label: "WhatsApp", value: data.contact.phone, href: data.contact.whatsapp },
    { icon: Phone, label: "Call", value: data.contact.phone, href: `tel:${data.contact.phone.replace(/\s/g, "")}` },
    { icon: Mail, label: "Email", value: data.contact.email, href: `mailto:${data.contact.email}` },
  ];

  return (
    <section id="contact" className="px-4 py-20 md:py-28">
      <div className="section-shell">
        <SectionHeading eyebrow={h.eyebrow} title={h.title} />
        <div className="grid lg:grid-cols-2 gap-7">
          <Reveal>
            <div className="space-y-4">
              <div className="glass rounded-[22px] p-5 flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400"></span></span>
                <span className="text-xs font-bold tracking-[0.18em] text-green-400 uppercase">{data.ui.contactStatus}</span>
              </div>
              {rows.map((r, i) => (
                <motion.div key={r.label} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  whileHover={{ x: 4 }} className="glass rounded-[22px] p-5 flex items-center gap-4 border border-white/10 hover:border-[#FF1F3D]/25 transition-colors">
                  <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#FF4D5E] shrink-0 hover:bg-[#FF1F3D]/15 transition"><r.icon size={20} /></a>
                  <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex-1 min-w-0">
                    <div className="text-[10px] tracking-[0.22em] text-white/40 font-bold uppercase">{r.label}</div>
                    <div className="text-white font-semibold truncate">{r.value}</div>
                  </a>
                  <button onClick={() => copy(r.value, r.label)} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-[#FF1F3D]/40 transition" aria-label={`Copy ${r.label}`}>
                    {copied === r.label ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                  </button>
                </motion.div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <motion.form onSubmit={handleSubmit(onSubmit)} className="glass rounded-[28px] p-6 md:p-8 space-y-5 border border-white/10">
              <input className="hidden" tabIndex={-1} autoComplete="off" {...register("bot")} />
              <label className="block">
                <span className="text-[11px] font-bold tracking-[0.18em] text-white/55 uppercase">{data.ui.contactNameLabel}</span>
                <input {...register("name")} className="mt-2 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-[#FF1F3D]/60 focus:bg-white/[0.07] transition" />
                {errors.name && <span className="text-[#FF4D5E] text-xs mt-1 block">{errors.name.message}</span>}
              </label>
              <label className="block">
                <span className="text-[11px] font-bold tracking-[0.18em] text-white/55 uppercase">{data.ui.contactEmailLabel}</span>
                <input type="email" {...register("email")} className="mt-2 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-[#FF1F3D]/60 focus:bg-white/[0.07] transition" />
                {errors.email && <span className="text-[#FF4D5E] text-xs mt-1 block">{errors.email.message}</span>}
              </label>
              <label className="block">
                <span className="text-[11px] font-bold tracking-[0.18em] text-white/55 uppercase">{data.ui.contactMessageLabel}</span>
                <textarea rows={5} {...register("message")} placeholder={data.ui.contactMessagePlaceholder} className="mt-2 w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-[#FF1F3D]/60 focus:bg-white/[0.07] transition resize-y" />
                {errors.message && <span className="text-[#FF4D5E] text-xs mt-1 block">{errors.message.message}</span>}
              </label>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={status === "loading"} className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#FF1F3D] text-white text-xs font-extrabold tracking-[0.14em] uppercase red-glow hover:bg-white hover:text-[#FF1F3D] hover:shadow-[0_12px_30px_rgba(255,255,255,0.3)] transition-all duration-300 disabled:opacity-60 inline-flex items-center justify-center gap-2">
                {status === "loading" ? "SENDING..." : <>{data.ui.contactSubmit} <Send size={14} /></>}
              </motion.button>
              {status === "success" && <p className="text-green-400 text-sm">{data.ui.contactSuccess}</p>}
              {status === "error" && <p className="text-[#FF4D5E] text-sm">{data.ui.contactError}</p>}
            </motion.form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
