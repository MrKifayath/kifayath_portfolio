"use client";

import { Pause, Play, Rotate3D } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { makeKnot } from "@/src/lib/knot";

type SculptureProps = { motion: boolean | null; toggle: () => void; onReady: () => void };

export function Sculpture({ motion, toggle, onReady }: SculptureProps) {
  const surface = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const playing = useRef(motion);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    playing.current = motion;
    wake.current();
  }, [motion]);

  useEffect(() => {
    const canvas = surface.current!;
    const knot = makeKnot(canvas);
    if (!knot) {
      onReady(); // The SVG fallback is already rendered.
      return;
    }
    const renderer = knot;
    let inView = true;
    let introElapsed = 0;
    let frame = 0, last = 0, time = 0;
    let x = 0, y = 0, tx = 0, ty = 0, hoverX = 0, hoverY = 0;
    let dirty = true;
    let firstFrame = true;
    function schedule() {
      if (!frame && inView && !document.hidden) frame = requestAnimationFrame(render);
    }
    function redraw() { dirty = true; schedule(); }
    wake.current = redraw;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) redraw();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", redraw);

    const size = new ResizeObserver(([entry]) => {
      const width = Math.min(1440, Math.round(entry.contentRect.width * Math.max(1.5, devicePixelRatio)));
      if (width && width !== canvas.width) {
        canvas.width = canvas.height = width;
        redraw();
      }
    });
    size.observe(canvas);

    function render(now: number) {
      frame = 0;
      const animate = playing.current;
      if (!inView || document.hidden || (!animate && !dirty)) return;
      const dt = Math.min(.045, (now-last)/1000);
      last = now;
      if (animate && !canvas.hasAttribute("data-held")) {
        time += dt;
        introElapsed += dt;
      }
      const ease = !animate ? 1 : 1-Math.exp(-dt*9);
      x += (tx+hoverX-x)*ease;
      y += (ty+hoverY-y)*ease;
      // Settle the object in depth before the slower continuous rotation.
      const intro = animate ? Math.pow(1 - Math.min(introElapsed / 1.85, 1), 3) : 0;
      renderer.draw(time, x, y, intro);
      if (firstFrame) {
        firstFrame = false;
        setReady(true);
        onReady();
      }
      dirty = false;
      if (animate) schedule();
    }
    schedule();

    function press(e: PointerEvent) {
      if (!e.isPrimary || e.pointerType === "touch") return;
      introElapsed = 1.85;
      canvas.setPointerCapture(e.pointerId);
      canvas.dataset.held = "";
    }
    function move(e: PointerEvent) {
      if (canvas.hasPointerCapture(e.pointerId) && e.pointerType !== "touch") {
        tx += e.movementY * .008;
        ty -= e.movementX * .008;
        redraw();
      } else if (playing.current && e.pointerType === "mouse") {
        hoverX = (e.offsetY / canvas.clientHeight - .5)*.48;
        hoverY = (.5 - e.offsetX / canvas.clientWidth)*.48;
      }
    }
    function leave() { hoverX = hoverY = 0; }
    function release() { canvas.removeAttribute("data-held"); leave(); }
    canvas.addEventListener("pointerdown", press);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", release);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      wake.current = () => {};
      observer.disconnect();
      document.removeEventListener("visibilitychange", redraw);

      size.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", release);
      canvas.removeEventListener("pointerleave", leave);
      knot.dispose();
    };
  }, [onReady]);

  return (
    <div className="sculpture">
      <i/><i/><i/><i/>
      {!ready && <svg aria-hidden="true" className="wire" viewBox="-4 -4 8 8" fill="none" strokeWidth=".018">
        {Array.from({length: 168}, (_, i) => {
          const t = i*Math.PI/84;
          return <circle key={i} cx={(Math.sin(t)+2*Math.sin(t*2)).toFixed(4)}
            cy={(Math.cos(t)-2*Math.cos(t*2)).toFixed(4)} r=".8"
            stroke={i>40 && i<56 ? "var(--accent)" : "#b2b5ba"}/>;
        })}
      </svg>}
      <canvas aria-hidden="true" ref={surface} width={840} height={840} data-rotate={ready || undefined} />
      <div className="sculpture-tools">
        {ready && <span aria-hidden="true"><Rotate3D size={16} /> Drag to rotate</span>}
        <button className="motion-control" type="button" aria-label="Site motion"
          aria-pressed={!!motion} title={motion ? "Reduce motion" : "Enable motion"} onClick={toggle}>
          {motion ? <Pause size={13}/> : <Play size={13}/>}
          Motion {motion ? "on" : "off"}
        </button>
      </div>
    </div>
  );
}
