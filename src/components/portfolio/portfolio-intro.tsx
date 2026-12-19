"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Monogram } from "./portfolio-chrome";

type Props = { artReady: boolean; finish: () => void };

export function PortfolioIntro({ artReady, finish }: Props) {
  const [fontsReady, setFontsReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) setFontsReady(true); });
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish();
      }
    };
    const timeout = window.setTimeout(finish, 3200);
    window.addEventListener("keydown", escape);
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", escape);
    };
  }, [finish]);

  useEffect(() => {
    if (!artReady || !fontsReady) return;
    // The mark draws during the first second, starting at the server render.
    const elapsed = scene.current?.getAnimations()[0]?.currentTime;
    const delay = Math.max(0, 1050 - (typeof elapsed === "number" ? elapsed : 0));
    const timer = window.setTimeout(() => setLeaving(true), delay);
    return () => window.clearTimeout(timer);
  }, [artReady, fontsReady]);

  function followPointer(e: PointerEvent<HTMLDivElement>) {
    const x = e.clientX / window.innerWidth - .5;
    const y = e.clientY / window.innerHeight - .5;
    e.currentTarget.style.setProperty("--turn-x", (-y * 38) + "deg");
    e.currentTarget.style.setProperty("--turn-y", (x * 46) + "deg");
  }

  return (
    <div className="opening" data-leaving={leaving} ref={scene}
      onPointerMove={followPointer}
      onTransitionEnd={e => {
        if (e.target === e.currentTarget && e.propertyName === "opacity" && leaving) finish();
      }}>
      <button className="opening-skip" type="button" onClick={finish}>Skip intro <ArrowRight size={16}/></button>
      <div className="opening-emblem" aria-hidden="true">
        <div className="opening-orbit">
          <svg viewBox="-190 -190 380 380" fill="none">
            {Array.from({ length: 40 }, (_, i) => (
              <ellipse key={i} rx={166 - i * .8} ry={83 + i * .8}
                transform={`rotate(${i * 4.5})`} strokeWidth=".75"
                stroke={i === 9 || i === 10 ? "var(--accent)" : "currentColor"}/>
            ))}
          </svg>
        </div>
        <Monogram />
      </div>
      <div className="opening-caption" role="status">
        <span>Kifayatullah Mohammad</span>
        <span>Loading portfolio</span>
        <div className="opening-line"><i /></div>
      </div>
    </div>
  );
}
