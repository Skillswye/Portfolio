import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { resume, RESUME_PDF } from '../data/resume.js'
import useDocumentTitle from './useDocumentTitle.js'
import './ResumePage.css'

function Entry({ title, role, place, sub, when, note, link, points }) {
  return (
    <article className="resume__entry">
      <div className="resume__entry-head">
        <h3 className="resume__entry-title">
          {link ? <Link to={link}>{title}</Link> : title}
          {role && <span className="resume__entry-role"> · {role}</span>}
        </h3>
        <span className="resume__entry-when mono">{place || when}</span>
      </div>
      {sub && (
        <div className="resume__entry-head resume__entry-head--sub">
          <p className="resume__entry-sub">{sub}</p>
          <span className="resume__entry-when mono">{when}</span>
        </div>
      )}
      {note && <p className="resume__entry-note">{note}</p>}
      {points && (
        <ul className="resume__points">
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
    </article>
  )
}

function Section({ label, children }) {
  return (
    <section className="resume__section reveal">
      <h2 className="resume__label mono">{label}</h2>
      {children}
    </section>
  )
}

export default function ResumePage() {
  useDocumentTitle('Resume — Ziye Zhao')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in-view')),
      { threshold: 0.05, rootMargin: '-40px' }
    )
    document.querySelectorAll('.resume .reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="resume">
      <header className="resume__header">
        <span className="eyebrow">Resume</span>
        <h1 className="resume__name display">{resume.name}</h1>
        <p className="resume__contact mono">
          <span>{resume.location}</span>
          <a href={`mailto:${resume.email}`}>{resume.emailLabel}</a>
          <a href={resume.linkedin} target="_blank" rel="noopener noreferrer">{resume.linkedinLabel}</a>
        </p>
        <a className="resume__download" href={RESUME_PDF} download="Ziye-Zhao-Resume.pdf">
          <span>Download PDF</span>
          <svg width="9" height="11" viewBox="0 0 9 11" fill="none" aria-hidden="true">
            <path d="M4.5 0 L4.5 9 M1 5.5 L4.5 9 L8 5.5 M0 10.5 L9 10.5" stroke="currentColor" strokeWidth="1" />
          </svg>
        </a>
      </header>

      <Section label="Education">
        {resume.education.map((e) => <Entry key={e.title} {...e} />)}
      </Section>

      <Section label="Projects">
        {resume.projects.map((e) => <Entry key={e.title} {...e} />)}
      </Section>

      <Section label="Work Experience">
        {resume.work.map((e) => <Entry key={e.title} {...e} />)}
      </Section>

      <Section label="Additional">
        <dl className="resume__additional">
          {resume.additional.map((a) => (
            <div key={a.label}>
              <dt className="mono">{a.label}</dt>
              <dd>
                {a.value}
                {a.italic && <em>{a.italic}</em>}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  )
}
