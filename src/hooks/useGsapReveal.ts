import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useGsapReveal() {
  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const allAnimated =
      ".reveal-up, .stagger-item, .hero-kicker, .hero-name-main, .hero-name-accent, .hero-subtitle, .hero-desc, .hero-actions .btn, .hero-visual, .section-head, .service-row";

    if (reduced) {
      gsap.set(allAnimated, { clearProps: "all" });
      return;
    }

    const ctx = gsap.context(() => {
      // --- HERO INTRO ---
      const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
      heroTl
        .from(".nav", { y: -40, autoAlpha: 0, duration: 1, ease: "power3.out" })
        .from(".hero-kicker", { autoAlpha: 0, y: 30, letterSpacing: "0.5em", duration: 0.9 }, "-=0.55")
        .from(".hero-name-main", { autoAlpha: 0, y: 90, skewY: 4, duration: 1.1 }, "-=0.55")
        .from(".hero-name-accent", { autoAlpha: 0, y: 90, skewY: 4, duration: 1.1 }, "-=0.85")
        .from(".hero-subtitle", { autoAlpha: 0, y: 28, duration: 0.7 }, "-=0.55")
        .from(".hero-desc", { autoAlpha: 0, y: 24, duration: 0.7 }, "-=0.45")
        .from(".hero-actions .btn", { autoAlpha: 0, y: 24, scale: 0.96, duration: 0.6, stagger: 0.14 }, "-=0.4")
        .from(".hero-visual", { autoAlpha: 0, scale: 0.88, rotate: 2, duration: 1.3, ease: "expo.out" }, 0.25)
        .from(".hero-ring-a", { autoAlpha: 0, scale: 0.7, duration: 1.2, ease: "expo.out" }, 0.45)
        .from(".hero-ring-b", { autoAlpha: 0, scale: 1.2, rotation: -30, duration: 1.2, ease: "expo.out" }, 0.55)
        .from(".hero-orb-a, .hero-orb-b", { autoAlpha: 0, scale: 0, duration: 0.8, stagger: 0.15, ease: "back.out(2)" }, 0.7);

      // --- AMBIENT LOOPS ---
      gsap.to(".hero-glow", { scale: 1.12, opacity: 0.9, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".hero-orb-a", { y: -18, x: 8, duration: 4.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".hero-orb-b", { y: 14, x: -6, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".hero-ring-b", { rotation: "+=360", duration: 60, ease: "none", repeat: -1 });
      gsap.to(".hero-frame", { y: -6, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // --- HERO PARALLAX ---
      gsap.to(".hero-copy", {
        y: -50, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
      });
      gsap.to(".hero-visual", {
        y: -80, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1.2 },
      });

      // --- SECTION HEADINGS ---
      gsap.utils.toArray<HTMLElement>(".section-head").forEach((head) => {
        const kicker = head.querySelector(".section-kicker");
        const title = head.querySelector(".section-title");
        const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 85%", once: true } });
        if (kicker) tl.from(kicker, { autoAlpha: 0, y: 20, letterSpacing: "0.45em", duration: 0.7, ease: "power3.out" });
        if (title) tl.from(title, { autoAlpha: 0, y: 50, skewY: 2, duration: 0.9, ease: "power4.out" }, kicker ? "-=0.45" : 0);
        tl.fromTo(head, { "--line-scale": 0 as any }, { "--line-scale": 1 as any, duration: 0.8, ease: "power2.out" }, "-=0.5");
      });

      // --- GENERIC REVEALS (skip section heads & service rows - handled separately) ---
      gsap.utils.toArray<HTMLElement>(".reveal-up").forEach((el) => {
        if (el.closest(".section-head")) return;
        gsap.from(el, {
          autoAlpha: 0, y: 42, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // --- STAGGER CONTAINERS (projects, skills, tech) ---
      gsap.utils.toArray<HTMLElement>(".reveal-stagger").forEach((container) => {
        // services rows get their own alternating animation; skip here
        if (container.classList.contains("services-list")) return;
        const items = container.querySelectorAll<HTMLElement>(".stagger-item");
        if (!items.length) return;
        gsap.from(items, {
          autoAlpha: 0, y: 50, scale: 0.97, duration: 0.8,
          stagger: { each: 0.1, from: "start" },
          ease: "power3.out",
          scrollTrigger: { trigger: container, start: "top 85%", once: true },
        });
      });

      // --- SERVICE ROWS: alternating slide ---
      gsap.utils.toArray<HTMLElement>(".service-row").forEach((row, i) => {
        gsap.from(row, {
          autoAlpha: 0, x: i % 2 === 0 ? -45 : 45, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 90%", once: true },
        });
      });

      // --- PROJECT IMAGE PARALLAX ---
      gsap.utils.toArray<HTMLElement>(".project-card").forEach((card) => {
        const img = card.querySelector("img");
        if (img) {
          gsap.fromTo(img, { scale: 1.15 }, {
            scale: 1, ease: "none",
            scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 1.5 },
          });
        }
      });

      // --- MAGNETIC BUTTONS ---
      const magnets = document.querySelectorAll<HTMLElement>(".btn-primary, .service-arrow, .back-top, .footer-social a");
      magnets.forEach((el) => {
        const onMove = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          gsap.to(el, { x: (e.clientX - (r.left + r.width / 2)) * 0.25, y: (e.clientY - (r.top + r.height / 2)) * 0.25, duration: 0.35, ease: "power2.out" });
        };
        const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        (el as any).__magCleanup = () => { el.removeEventListener("mousemove", onMove); el.removeEventListener("mouseleave", onLeave); };
      });

      // --- TILT CARDS ---
      const tiltCards = document.querySelectorAll<HTMLElement>(".project-card, .skill-card");
      tiltCards.forEach((card) => {
        const onMove = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, { rotateY: px * 7, rotateX: -py * 7, transformPerspective: 900, duration: 0.4, ease: "power2.out" });
        };
        const onLeave = () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
        card.addEventListener("mousemove", onMove);
        card.addEventListener("mouseleave", onLeave);
        (card as any).__tiltCleanup = () => { card.removeEventListener("mousemove", onMove); card.removeEventListener("mouseleave", onLeave); };
      });

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      [150, 600, 1200].forEach((t) => window.setTimeout(refresh, t));
    });

    // Failsafe: never leave content invisible
    const failsafe = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>(allAnimated).forEach((el) => {
        if (getComputedStyle(el).opacity === "0") gsap.set(el, { clearProps: "opacity,visibility,transform" });
      });
    }, 3500);

    return () => {
      window.clearTimeout(failsafe);
      document.querySelectorAll<HTMLElement>(".btn-primary, .service-arrow, .back-top, .footer-social a").forEach((el) => (el as any).__magCleanup?.());
      document.querySelectorAll<HTMLElement>(".project-card, .skill-card").forEach((el) => (el as any).__tiltCleanup?.());
      ctx.revert();
    };
  }, []);
}