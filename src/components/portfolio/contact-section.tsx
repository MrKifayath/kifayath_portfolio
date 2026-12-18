"use client";

import { ArrowUpRight, Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import { portfolioData } from "@/src/data/portfolio";
import { ContactForm } from "./contact-form";

export function ContactSection() {
  const { contact } = portfolioData;
  const [status, setStatus] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setStatus(contact.copiedEmail);
    } catch {
      setStatus(contact.copyFailed);
    }
  }

  return (
    <div className="panel-scroll" data-panel-scroll>
      <div className="contact-content">
        <div className="contact-details">
          <p className="kicker"><i/>Contact</p>
          <h2 data-section-heading id="contact-title" tabIndex={-1}>Let’s build<br/>something<em>.</em></h2>
          <p>{contact.intro}</p>
          <div className="email-row">
            <a href={"mailto:" + contact.email}>{contact.email}</a>
            <button onClick={copyEmail} aria-label={contact.copyEmail} title={contact.copyEmail}>
              {status === contact.copiedEmail ? <Check /> : <Copy />}
            </button>
            <span role="status">{status}</span>
          </div>
          <nav aria-label={contact.socialProfilesLabel}>
            {[contact.linkedIn, contact.github].map(link =>
              <a className="outlink" href={link.href} key={link.label} rel="noreferrer" target="_blank">
                {link.label}<ArrowUpRight />
              </a>
            )}
            <a className="outlink" download="Kifayatullah-Mohammad-Resume.pdf" href={contact.resumeHref}>
              {contact.resumeLabel}<Download />
            </a>
          </nav>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
