"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Globe2, Menu, MoveRight, X } from "lucide-react";
import { portfolioData } from "@/src/data/portfolio";

const panels = ["Home", "Experience", "Projects", "Contact"];
const { controls, contact } = portfolioData;
type Props = { index: number; navigate: (index: number) => void };

export function Monogram() {
  return (
    <svg width="39" height="34" viewBox="0 0 42 36" fill="currentColor" aria-hidden="true">
      <path d="M4 2h9l-2 14L29 2h12L1 35zM15 24l7-6 14 16H24z"/>
    </svg>
  );
}

export function PortfolioChrome({ index, navigate }: Props) {
  const menu = useRef<HTMLDialogElement>(null);
  function go(i: number) {
    menu.current?.close();
    navigate(i);
  }

  const editing = <Link href="/video-editing" onClick={() => menu.current?.close()}>Video editing <ArrowUpRight /></Link>;
  const links = panels.map((name, i) =>
    <button key={name} onClick={() => go(i)} aria-current={index === i ? "page" : undefined}>{name}</button>
  );

  return (
    <header className="masthead">
      <div className="signature">
        <button aria-label={controls.returnToLanding} onClick={() => go(0)}>
          <Monogram />
        </button>
        <button className="availability" onClick={() => go(3)}><i/>Available for work</button>
      </div>
      <nav aria-label="Main navigation">{links.slice(0, 3)}{editing}</nav>
      <div className="mast-actions">
        <button className="talk" onClick={() => go(3)}>Let’s talk <ArrowUpRight /></button>
        <button className="menu-btn" aria-label="Open navigation menu" onClick={() => menu.current?.showModal()}><Menu /></button>
      </div>
      <dialog className="mobile-menu" ref={menu} aria-label="Navigation" onClick={e => {
        if (e.target === e.currentTarget) menu.current?.close();
      }}>
        <div>
          <button aria-label="Close navigation menu" onClick={() => menu.current?.close()}><X /></button>
          {links}{editing}
          <a href={contact.resumeHref} download><Download />{contact.resumeLabel}</a>
        </div>
      </dialog>
    </header>
  );
}

function BengaluruTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
    const update = () => setTime(clock.format(new Date()));
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);
  return <span className="city"><Globe2 /> Bengaluru, India <time>{time}</time></span>;
}

export function PanelControls({ index, navigate }: Props) {
  const last = panels.length - 1;
  return (
    <footer className="controls">
      <BengaluruTime />
      <button className="explore" onClick={() => navigate(index === last ? 0 : index + 1)}>
        {index === last ? <><ArrowLeft /> Back to start</> :
          <><span className="wheel"/><span>{index === 0 ? "Scroll to explore" : panels[index + 1]}</span><MoveRight /></>}
      </button>
      <nav aria-label="Section navigation">
        <div className="progress" aria-live="polite">
          <span className="sr-only">{panels[index]} panel </span>
          <strong key={index}>0{index + 1}</strong>
          <span className="progress-line"><i style={{transform: `translateX(${index * 100}%)`}}/></span>
          <span className="sr-only">of </span>0{panels.length}
        </div>
        <button aria-label={controls.previousSection} disabled={!index} onClick={() => navigate(index - 1)}><ArrowLeft /></button>
        <button aria-label={controls.nextSection} disabled={index === last} onClick={() => navigate(index + 1)}><ArrowRight /></button>
      </nav>
    </footer>
  );
}
