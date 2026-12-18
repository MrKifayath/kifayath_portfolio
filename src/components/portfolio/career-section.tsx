"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Cog, Layers, MoveRight } from "lucide-react";
import { portfolioData } from "@/src/data/portfolio";
import { ProjectDetailsDialog } from "./project-details-dialog";

const { career } = portfolioData;
const thumbnails: Record<string, string> = {
  "closexpay-gateway": "/images/gateway/closexpay.png",
  "invoicing-platform": "/images/invoicing/invoices%20ss.png",
  "finmatrix-dashboard": "/images/finmatrix/finmtarix.png",
  "rupeeflow-site": "/images/rupeeflow/Screenshot%202026-11-07%20214512.png",
};
const skills: Record<string, string[]> = {
  "closexpay-role": ["Next.js", "NestJS", "PostgreSQL", "Redis", "AWS EC2", "S3", "IAM", "RDS"],
  freelance: ["Next.js"],
  "engineering-technique": ["SolidWorks", "3DEXPERIENCE", "Software debugging"],
};

type Entry = { id: string; title: string; subtitle: string; content: ReactNode; open?: () => void };
type IndexProps = {
  heading: string;
  section: string;
  entries: Entry[];
  label: string;
  children?: ReactNode;
};

function IndexPanel({ heading, section, entries, label, children }: IndexProps) {
  const [selected, setSelected] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);

  const pending = useRef<number | undefined>(undefined);

  function cancelPreview() {
    window.clearTimeout(pending.current);
    pending.current = undefined;
  }
  useEffect(() => {
    const desktop = matchMedia("(min-width: 761px)");
    function restorePreview() {
      cancelPreview();
      if (desktop.matches) setSelected(current => Math.max(0, current));
    }
    desktop.addEventListener("change", restorePreview);
    return () => {
      cancelPreview();
      desktop.removeEventListener("change", restorePreview);
    };
  }, []);

  function preview(i: number) {
    if (selected === i || pending.current !== undefined ||
        !matchMedia("(min-width: 761px) and (any-hover: hover)").matches) return;
    pending.current = window.setTimeout(() => {
      pending.current = undefined;
      if (!document.querySelector("dialog[open]") && !scroll.current?.closest("[inert]")) setSelected(i);
    }, 75);
  }

  function choose(i: number) {
    cancelPreview();
    const mobile = matchMedia("(max-width: 760px)").matches;
    if (!mobile && entries[i].open) {
      setSelected(i);
      entries[i].open?.();
      return;
    }
    if (mobile && selected === i && section === "selected-work") {
      setSelected(-1);
      return;
    }
    setSelected(i);
    requestAnimationFrame(() => {
      const box = scroll.current;
      const row = box?.querySelector<HTMLElement>("[aria-expanded=true]");
      if (!box || !row) return;
      const top = mobile ? row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 10 : 0;
      box.scrollTo({ top, behavior: box.closest("[data-motion=full]") ? "smooth" : "instant" });
    });
  }

  return (
    <div className="panel-scroll" ref={scroll} data-panel-scroll>
      <div className="index-panel">
        <h2 data-section-heading id={section + "-title"} tabIndex={-1}>{heading}<em>.</em></h2>
        <div className="entries" role="list" aria-label={label}>
          {entries.map(({id, title, subtitle, content}, i) => (
            <div className="entry" role="listitem" key={id}>
              <button className="entry-button" onClick={() => choose(i)}
                onPointerMove={e => { if (e.pointerType === "mouse") preview(i); }}
                onPointerLeave={cancelPreview}
                onFocus={e => {
                  if (e.currentTarget.matches(":focus-visible") && matchMedia("(min-width: 761px)").matches) {
                    cancelPreview();
                    setSelected(i);
                  }
                }}
                aria-expanded={selected === i} aria-controls={id}>
                <small>0{i+1}</small>
                <span>{title}<span>{subtitle}</span></span>
                {selected === i ? <ArrowDownRight /> : <MoveRight />}
              </button>
              <article className="entry-detail" id={id} aria-label={title} inert={selected !== i}>
                {content}
              </article>
            </div>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}

export function CareerExperienceSection() {
  const entries = career.experiences.map(item => ({
    id: item.id,
    title: item.title,
    subtitle: item.date || "Independent projects",
    content: <>
      <p className="kicker"><i/>{item.location || "Freelance"}</p>
      <h3>{item.organization || "RupeeFlow"}</h3>
      {item.summary && <p className="role-note">{item.summary}</p>}
      <ul className="job-bullets">
        {item.details.map(detail => <li key={detail}>{detail}</li>)}
      </ul>
      {skills[item.id] && <ul className="tech" aria-label="Skills used">
        {skills[item.id].map(skill => <li key={skill}>{skill}</li>)}
      </ul>}
      {item.links.map(link => <a className="outlink" key={link.href} href={link.href}
        target="_blank" rel="noreferrer">{link.label}<ArrowUpRight /></a>)}
    </>,
  }));
  return <IndexPanel section="career-experience" heading="Experience" entries={entries} label={career.timelineLabel} />;
}

type Project = typeof career.projects[number];

export function SelectedWorkSection() {
  const [modal, setModal] = useState<Project | null>(null);
  const entries = career.projects.map(project => {
    const thumbnail = thumbnails[project.id];
    const soon = project.id === "shift";
    return {
      id: project.id,
      title: project.title,
      open: soon ? undefined : () => setModal(project),
      subtitle: project.descriptor,
      content: <>
        {thumbnail ?
          <button className={"screen " + project.id} onClick={() => setModal(project)}
            aria-label={"View details for " + project.title}>
            <img loading="lazy" decoding="async" src={thumbnail} alt={project.title + " screenshot preview"} />
          </button> :
          <div className="concept">{soon ? <Layers/> : <Cog/>}{soon ? "Shift" : "SAE BAJA"}</div>
        }
        <p className="project-summary">
          {soon && project.context + " "}{project.built} {project.outcome}
        </p>
        <div className="project-links">
          {soon ? <span>Coming soon</span> :
            <button className="solid-action" onClick={() => setModal(project)}>View details <ArrowUpRight /></button>}
          {project.links.map(link => <a className="outlink" key={link.href} href={link.href}
            target="_blank" rel="noreferrer">{link.label}<ArrowUpRight /></a>)}
        </div>
      </>,
    };
  });
  return (
    <IndexPanel section="selected-work" heading="Selected projects" entries={entries} label="Projects">
      {modal && <ProjectDetailsDialog project={modal} onClose={() => setModal(null)} />}
    </IndexPanel>
  );
}
