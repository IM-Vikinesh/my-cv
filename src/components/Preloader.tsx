import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePortfolio } from "../lib/PortfolioContext";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const { data } = usePortfolio();
  const [count, setCount] = useState(0);
  const [leave, setLeave] = useState(false);

  useEffect(() => {
    let c = 0;
    const id = window.setInterval(() => {
      c = Math.min(100, c + Math.floor(Math.random() * 5) + 3);
      setCount(c);
      if (c >= 100) {
        window.clearInterval(id);
        setTimeout(() => { setLeave(true); setTimeout(onDone, 450); }, 250);
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [onDone]);

  return (
    <AnimatePresence>
      {!leave && (
        <motion.div className="fixed inset-0 z-[200] bg-[#07060A] flex items-center justify-center"
          exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          <div className="section-shell">
            <div className="font-display text-[clamp(4.5rem,14vw,10rem)] leading-none text-white/90 tabular-nums">{count}</div>
            <div className="mt-10 max-w-3xl">
              <p className="text-[11px] md:text-sm tracking-[0.28em] text-white/65 uppercase font-semibold">
                {data.ui.preloaderLine}
              </p>
              <div className="mt-5 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#FF1F3D] transition-[width] duration-150" style={{ width: `${count}%` }} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
