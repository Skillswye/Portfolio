import React from 'react'
import { Link } from 'react-router-dom'
import './About.css'

const EDUCATION = [
  {
    school: 'Savannah College of Art and Design',
    detail: 'M.A., Interactive Design and Game Development',
    when: 'Expected March 2027',
  },
  {
    school: 'Purdue University',
    detail: 'B.S., Game Development; Animation & VFX',
    when: '2019–2025',
  },
]

const SKILLS = ['Unreal Engine 5: Blueprint, C++, Niagara, Materials, Data Tables', 'Python', 'Adobe software']

export default function About() {
  return (
    <section id="about" className="about">
      <div className="about__divider">
        <span className="about__divider-line" />
        <span className="about__divider-mark mono">§ 06</span>
        <span className="about__divider-line" />
      </div>

      <div className="about__grid">
        <div className="about__col-left reveal">
          <span className="eyebrow">About</span>
          <h2 className="about__name display">
            Ziye Zhao
            <span className="about__name-alt">— <span className="about__name-cn">赵子烨</span></span>
          </h2>

          <div className="about__bio">
            <p>
              I’m Ziye Zhao, a systems and technical designer finishing an M.A. in Interactive
              Design and Game Development at SCAD. I build gameplay systems in Unreal Engine 5,
              mostly in Blueprint with C++ where it helps: ability systems, boss encounters,
              enemy AI and the numbers behind them.
            </p>
            <p>
              I’m looking for full-time systems, technical or gameplay design roles in the US,
              Canada or remote, starting March 2027.
            </p>
          </div>

          <div className="about__card about__card--wide">
            <span className="mono about__card-label">— Education —</span>
            <ul className="about__entries">
              {EDUCATION.map((e) => (
                <li key={e.school}>
                  <span className="about__entry-title">{e.school}</span>
                  <span className="about__entry-detail">{e.detail}</span>
                  <span className="mono about__entry-when">{e.when}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="about__card about__card--wide">
            <span className="mono about__card-label">— Publication —</span>
            <ul className="about__entries">
              <li>
                <span className="about__entry-detail">
                  Zhao, Z. (2024). <em>Application and Problems of AI in Game Development.</em>
                </span>
                <span className="mono about__entry-when">Sole author</span>
              </li>
            </ul>
          </div>
        </div>

        <aside className="about__col-right reveal">
          <div className="about__card">
            <span className="mono about__card-label">— Contact —</span>
            <ul className="about__contact">
              <li>
                <span className="mono about__contact-tag">Email</span>
                <a href="mailto:skillswye@gmail.com">Skillswye@gmail.com</a>
              </li>
              <li>
                <span className="mono about__contact-tag">LinkedIn</span>
                <a href="https://www.linkedin.com/in/ziye-zhao-3b98b2249" target="_blank" rel="noopener noreferrer">
                  Linkedin.com/in/ziye-zhao-3b98b2249
                </a>
              </li>
              <li>
                <span className="mono about__contact-tag">Resume</span>
                <span className="about__contact-pair">
                  <Link to="/resume">View online</Link>
                  <span aria-hidden="true" className="mono">/</span>
                  <a href="/Ziye-Zhao-Resume.pdf" download="Ziye-Zhao-Resume.pdf">Download PDF</a>
                </span>
              </li>
              <li>
                <span className="mono about__contact-tag">Based</span>
                <span>Savannah, GA. Open to relocation and remote.</span>
              </li>
            </ul>
          </div>

          <div className="about__card">
            <span className="mono about__card-label">— Skills —</span>
            <ul className="about__tools">
              {SKILLS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="about__card">
            <span className="mono about__card-label">— Languages —</span>
            <ul className="about__tools">
              <li>English</li>
              <li>Mandarin</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}
