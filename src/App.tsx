import { useEffect, useLayoutEffect, useState } from "react";
import Preloader from "./components/Preloader";
import Navbar from "./components/Navbar";
import Hero from "./sections/Hero";
import Stats from "./sections/Stats";
import Projects from "./sections/Projects";
import About from "./sections/About";
import Services from "./sections/Services";
import Skills from "./sections/Skills";
import Education from "./sections/Education";
import TechStack from "./sections/TechStack";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import AdminApp from "./admin/AdminApp";
import { usePortfolio } from "./lib/PortfolioContext";
import { ADMIN_TRIPLE_TAP_MS } from "./lib/defaultData";

function colorToRgb(color: string) {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? match[1].split("").map((digit) => digit + digit).join("") : match[1];
  return `${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}`;
}

function colorToHexNumber(color: string) {
  const rgb = colorToRgb(color);
  if (!rgb) return null;
  const [red, green, blue] = rgb.split(",").map(Number);
  return (red << 16) | (green << 8) | blue;
}

function applyTheme(theme: { accent: string; accentHot: string; bg: string; bg2: string }) {
  const r = document.documentElement;
  r.style.setProperty("--red", theme.accent);
  r.style.setProperty("--red-hot", theme.accentHot);
  const accentRgb = colorToRgb(theme.accent);
  const accentHotRgb = colorToRgb(theme.accentHot);
  if (accentRgb) r.style.setProperty("--red-rgb", accentRgb);
  if (accentHotRgb) r.style.setProperty("--red-hot-rgb", accentHotRgb);
  r.style.setProperty("--bg", theme.bg);
  r.style.setProperty("--bg-2", theme.bg2);
  const accentColor = colorToHexNumber(theme.accent);
  const backgroundColor = colorToHexNumber(theme.bg);
  if (accentColor !== null && backgroundColor !== null) {
    window.dispatchEvent(new CustomEvent("portfolio-theme-change", { detail: { accentColor, backgroundColor } }));
  }
}

export default function App() {
  const { data, admin } = usePortfolio();
  const [loaded, setLoaded] = useState(!data.settings.showPreloader);
  const [route, setRoute] = useState(window.location.hash === "#admin" ? "admin" : "public");

  useEffect(() => { const onHash = () => setRoute(window.location.hash === "#admin" ? "admin" : "public"); window.addEventListener("hashchange", onHash); return () => window.removeEventListener("hashchange", onHash); }, []);
  useLayoutEffect(() => { applyTheme(data.theme); }, [data.theme]);
  useEffect(() => { document.title = data.seo.title; const desc = document.querySelector('meta[name="description"]'); if (desc) desc.setAttribute("content", data.seo.description); const ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute("content", data.seo.ogTitle); const ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute("content", data.seo.ogDescription); }, [data.seo]);

  useEffect(() => {
    let taps = 0; let timer: number | null = null;
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("[data-admin-trigger]")) { taps = 0; return; }
      taps++; if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => { taps = 0; }, ADMIN_TRIPLE_TAP_MS);
      if (taps >= 3) { taps = 0; window.location.hash = "#admin"; }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = loaded || route === "admin" ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [loaded, route]);

  if (route === "admin") return <AdminApp />;

  const showPreloader = data.settings.showPreloader && !loaded;
  return (
    <div className="grain relative min-h-screen text-white overflow-x-clip" style={{ background: "transparent" }}>
      {showPreloader && <Preloader onDone={() => setLoaded(true)} />}
      <Navbar />
      <main className="relative z-10">
        {data.ui.sectionOrder.map((k) => {
          if (data.ui.sectionVisibility[k] === false) return null;
          if (k === "hero") return <Hero key={k} ready={loaded || !data.settings.showPreloader} />;
          if (k === "stats") return <Stats key={k} />;
          if (k === "projects") return <Projects key={k} />;
          if (k === "about") return <About key={k} />;
          if (k === "services") return <Services key={k} />;
          if (k === "skills") return <Skills key={k} />;
          if (k === "education") return <Education key={k} />;
          if (k === "tech") return <TechStack key={k} />;
          if (k === "contact") return <Contact key={k} />;
          return null;
        })}
      </main>
      <Footer />
    </div>
  );
}
