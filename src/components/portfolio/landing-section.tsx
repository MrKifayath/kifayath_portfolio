"use client";

import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { portfolioData } from "@/src/data/portfolio";
import { Sculpture } from "./sculpture";

type LandingProps = { onArtReady: () => void; motion: boolean | null; toggle: () => void; onNavigate: (index: number) => void };

export function LandingSection({ motion, toggle, onNavigate, onArtReady }: LandingProps) {
  const { identity, contact } = portfolioData;
  const [first, last] = identity.name.split(" ");

  return (
    <div className="panel-scroll" data-panel-scroll>
      <div className="hero">
        <div className="hero-copy">
          <p className="kicker"><i />Full-stack engineer</p>
          <h1 id="landing-title" tabIndex={-1} data-section-heading>
            <span><b>{first}</b></span>{" "}
            <span><b>{last}<em>.</em></b></span>
          </h1>
          <p className="hero-summary">
            I’ve spent 2+ years building payment systems with Next.js and NestJS. At CloseXPay, I built an invoicing platform used by 30+ merchants.
          </p>
          <div className="hero-actions">
            <button className="solid-action" onClick={() => onNavigate(2)}>
              View projects <ArrowRight />
            </button>
            <a className="resume-link" aria-label={contact.resumeLabel} download="Kifayatullah-Mohammad-Resume.pdf" href={contact.resumeHref}>
              <Download /> <span><span className="download-verb">Download </span>resume</span>
            </a>
            <a className="github-link" href={contact.github.href} target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.15c-3.23.7-3.91-1.36-3.91-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.39.97.1-.75.41-1.27.74-1.56-2.58-.29-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.2-3.11-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.19 1.19a11.12 11.12 0 0 1 5.8 0c2.21-1.5 3.19-1.19 3.19-1.19.63 1.6.23 2.78.11 3.07.75.81 1.2 1.84 1.2 3.11 0 4.45-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.15v3.21c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
              </svg>
              <span>GitHub</span><ArrowUpRight />
            </a>
          </div>
        </div>
        <Sculpture onReady={onArtReady} motion={motion} toggle={toggle} />
      </div>
    </div>
  );
}
