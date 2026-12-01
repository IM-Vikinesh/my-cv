import { useEffect, useRef } from "react";
import * as THREE from "three";
// @ts-expect-error - vanta has no types
import NET from "vanta/dist/vanta.net.min";

export default function BackgroundScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const effect = NET({
      el,
      THREE,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      color: 0xf20b5a,
      backgroundColor: 0x0e0000,
      points: 13.0,
      maxDistance: 29.0,
      spacing: 16.0,
      showDots: true,
      backgroundAlpha: 1.0,
    });
    return () => { effect?.destroy?.(); };
  }, []);

  return <div ref={ref} className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true" />;
}
