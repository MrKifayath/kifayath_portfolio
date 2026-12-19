"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { portfolioData } from "@/src/data/portfolio";
import { CareerExperienceSection, SelectedWorkSection } from "./career-section";
import { ContactSection } from "./contact-section";
import { LandingSection } from "./landing-section";
import { PanelControls, PortfolioChrome } from "./portfolio-chrome";
import { PortfolioIntro } from "./portfolio-intro";
import { useMotionPreference } from "./use-motion-preference";

const { panels, controls } = portfolioData;
const last = panels.length - 1;
let introduced = false;

function isInteractive(target: EventTarget | null) {
  return target instanceof Element && target.closest("input, textarea, select, [contenteditable=true], dialog");
}

export function PortfolioExperience() {
  const [index, setIndex] = useState(0);
  const [outgoing, setOutgoing] = useState(-1);
  const { motion, toggle } = useMotionPreference();
  const [opening, setOpening] = useState(process.env.NODE_ENV === "production");
  const [artReady, setArtReady] = useState(false);
  const onArtReady = useCallback(() => setArtReady(true), []);
  const enter = useCallback(() => {
    introduced = true;
    setOpening(false);
  }, []);

  useLayoutEffect(() => {
    if (introduced || motion === false || window.location.hash) enter();
  }, [motion, enter]);
  const current = useRef(0);
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);

  const navigate = useCallback((i: number) => {
    const next = Math.min(last, Math.max(0, i));
    if (window.location.hash && window.location.hash !== "#" + panels[next].id) {
      history.replaceState(history.state, "", location.pathname + location.search + (next ? "#" + panels[next].id : ""));
    }
    if (current.current !== next) setOutgoing(current.current);
    current.current = next;
    setIndex(next);
    const stage = viewport.current;
    if (!stage) return;
    stage.removeAttribute("data-dragging");
    stage.style.removeProperty("--drag");
  }, []);

  useEffect(() => {
    if (opening) return;
    const container = root.current!;
    const stage = viewport.current!;
    function readHash() {
      const i = panels.findIndex(panel => panel.id === window.location.hash.slice(1));
      if (i !== -1) navigate(i);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    let lastWheel = -Infinity;
    let lastSwitch = -Infinity;
    let accumulated = 0;
    let locked = false;

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || document.querySelector("dialog[open]") ||
          (event.target instanceof Element && event.target.closest("input, textarea, select"))) return;

      const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
      const delta = (vertical ? event.deltaY : event.deltaX) *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (!delta) return;
      const now = performance.now();
      const fresh = now - lastWheel > 145;
      lastWheel = now;
      if (fresh) {
        accumulated = 0;
        locked = false;
      }
      // Consume a gesture's momentum before it can move the new panel.
      if (now - lastSwitch < 520 || locked) {
        event.preventDefault();
        return;
      }

      const scroller = event.target instanceof Element && event.target.closest("[data-panel-scroll]");
      if (vertical && scroller && scroller.scrollHeight > scroller.clientHeight + 1) {
        const room = delta > 0 ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop : scroller.scrollTop;
        if (room > 1) {
          accumulated = 0;
          return;
        }
        // Require a fresh wheel gesture after reaching a vertical edge.
        if (!fresh && !accumulated) return;
      }
      event.preventDefault();
      if (delta * accumulated < 0) accumulated = 0;
      accumulated += delta;
      if (Math.abs(accumulated) < 32) return;
      const next = current.current + Math.sign(accumulated);
      if (next >= 0 && next <= last) {
        navigate(next);
        lastSwitch = now;
        locked = true;
      }
      accumulated = 0;
    }

    function key(event: KeyboardEvent) {
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
          isInteractive(event.target) || document.querySelector("dialog[open]")) return;
      const destinations: Record<string, number> = {
        ArrowLeft: current.current - 1, PageUp: current.current - 1,
        ArrowRight: current.current + 1, PageDown: current.current + 1,
        Home: 0, End: last,
      };
      const next = destinations[event.key];
      if (typeof next !== "number") return;
      event.preventDefault();
      navigate(next);
      requestAnimationFrame(() => {
        stage.querySelector<HTMLElement>("[data-active=true] [data-section-heading]")?.focus({ preventScroll: true });
      });
    }

    let drag: { x: number; y: number; id: number; horizontal: boolean } | null = null;
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.pointerType === "mouse" || isInteractive(e.target)) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, horizontal: false };
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.horizontal) {
        const dy = e.clientY - drag.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        stage.setPointerCapture(e.pointerId);
        stage.dataset.dragging = "true";
        drag.horizontal = true;
      }
      const edge = (!current.current && dx > 0) || (current.current === last && dx < 0);
      stage.style.setProperty("--drag", `${dx * (edge ? .14 : 1)}px`);
    }
    function end(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return;
      if (drag.horizontal) {
        const dx = e.clientX - drag.x;
        const step = e.type === "pointerup" && Math.abs(dx) > Math.min(stage.clientWidth * .15, 64) ? -Math.sign(dx) : 0;
        navigate(current.current + step);
      }
      drag = null;
    }

    container.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    stage.addEventListener("pointerdown", start);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("hashchange", readHash);
      container.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      stage.removeEventListener("pointerdown", start);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", end);
      stage.removeEventListener("pointercancel", end);
    };
  }, [navigate, opening]);

  const contents = [
    <LandingSection key="home" motion={!opening && motion} onArtReady={onArtReady} toggle={toggle} onNavigate={navigate} />,
    <CareerExperienceSection key="experience" />,
    <SelectedWorkSection key="work" />,
    <ContactSection key="contact" />,
  ];

  return (
    <main className="portfolio-root" ref={root} data-motion={opening || motion === null ? "auto" : motion ? "full" : "quiet"}>
      {opening && <PortfolioIntro artReady={artReady} finish={enter} />}
      <div className="portfolio-body" inert={opening && motion !== null}>
        <PortfolioChrome index={index} navigate={navigate} />
        <div className="portfolio-viewport" id="portfolio-viewport" ref={viewport}
          role="region" aria-label={controls.portfolioContent}>
          <div className="portfolio-track">
            {panels.map((panel, i) => (
              <section key={panel.id} id={panel.id} className="portfolio-section" data-active={i === index}
                data-side={Math.sign(i - index)} data-neighbor={Math.abs(i - index) === 1}
                data-outgoing={i === outgoing} inert={i !== index} aria-labelledby={panel.id + "-title"}>
                {contents[i]}
              </section>
            ))}
          </div>
        </div>
        <PanelControls index={index} navigate={navigate} />
      </div>
    </main>
  );
}
