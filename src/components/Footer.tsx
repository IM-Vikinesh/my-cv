import { ArrowUp, Github, Linkedin } from "lucide-react";
import { site } from "../data/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="brand footer-brand"><span className="brand-mark">S.</span><span className="brand-name">VIKI<span>NESH</span></span></div>
          <p className="footer-copy">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        </div>
        <div className="footer-links">
          <a href="#projects">Projects</a><a href="#about">About</a><a href="#services">Services</a><a href="#contact">Contact</a>
        </div>
        <div className="footer-social">
          <a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>
          <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>
          <button className="back-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><ArrowUp size={18} /></button>
        </div>
      </div>
    </footer>
  );
}
