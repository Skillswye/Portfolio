import React from 'react'
import './ProjectInfo.css'

/**
 * The facts box under a project's title: a row of labelled fields (wraps on
 * narrow screens) and a short list of what was built. Content comes from the
 * project's `info` in projects.js:
 *   { fields: [{ label, value }], listLabel, list: [string] }
 */
export default function ProjectInfo({ info }) {
  if (!info) return null
  return (
    <section id="overview" className="project-info reveal" aria-label="Project facts">
      <dl className="project-info__fields">
        {info.fields.map((f) => (
          <div className="project-info__field" key={f.label}>
            <dt className="mono project-info__label">{f.label}</dt>
            <dd className="project-info__value">{f.value}</dd>
          </div>
        ))}
      </dl>
      {info.list?.length > 0 && (
        <div className="project-info__built">
          <h3 className="mono project-info__label">{info.listLabel || 'What I built'}</h3>
          <ul className="project-info__list">
            {info.list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
