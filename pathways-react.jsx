import React from 'react';
import Folder from './Folder.jsx';
import './pathways-react.css';
import { careerCourses, courseTracks } from './courses-data.js';

const courseIllustrations = {
  data: accent => `<g fill="#fff" opacity=".94"><rect x="204" y="146" width="48" height="65" rx="9"/><rect x="275" y="108" width="48" height="103" rx="9"/><rect x="346" y="76" width="48" height="135" rx="9"/></g><path d="m209 121 63-35 48 15 83-55" fill="none" stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" stroke-width="10"/><g fill="${accent}"><circle cx="209" cy="121" r="9"/><circle cx="272" cy="86" r="9"/><circle cx="320" cy="101" r="9"/><circle cx="403" cy="46" r="9"/></g>`,
  development: accent => `<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="18"><path d="m274 91-67 49 67 49"/><path d="m366 91 67 49-67 49"/><path d="m342 72-44 136"/></g><circle cx="320" cy="140" r="112" fill="none" stroke="${accent}" stroke-opacity=".65" stroke-width="8"/>`,
  office: accent => `<g fill="#fff" opacity=".94"><path d="M250 56h108l52 52v115H250z"/><path d="M358 56v54h52" fill="${accent}"/></g><path d="M278 129h100m-100 27h100m-100 27h58" fill="none" stroke="${accent}" stroke-linecap="round" stroke-width="9"/><circle cx="390" cy="190" r="30" fill="${accent}"/>`,
  cloud: accent => `<path d="M254 178h136a42 42 0 0 0 0-84 64 64 0 0 0-121-11 49 49 0 0 0-15 95z" fill="#fff" opacity=".94"/><path d="M320 121v74m-27-27 27 27 27-27" fill="none" stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" stroke-width="11"/><circle cx="320" cy="139" r="99" fill="none" stroke="${accent}" stroke-opacity=".45" stroke-width="7"/>`,
  security: accent => `<g fill="#fff" opacity=".94"><path d="M320 64l80 32v64c0 64-80 96-80 96s-80-32-80-96V96z"/></g><path d="M320 120v48m-16-24h32" fill="none" stroke="${accent}" stroke-linecap="round" stroke-width="8"/>`
};

const createCourseArtwork = (course, index) => {
  const hue = (index * 137.508) % 360;
  const start = `hsl(${hue.toFixed(1)}, 86%, 55%)`;
  const end = `hsl(${((hue + 48) % 360).toFixed(1)}, 88%, 40%)`;
  const accent = `hsl(${((hue + 170) % 360).toFixed(1)}, 96%, 72%)`;
  const categoryIllustration = courseIllustrations[course.category] ?? courseIllustrations.office;
  const bubbleX = 38 + ((index * 43) % 120);
  const bubbleY = 35 + ((index * 31) % 75);
  const bubbleSize = 18 + ((index * 11) % 32);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><defs><linearGradient id="background" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect width="640" height="280" rx="28" fill="url(#background)"/><circle cx="${bubbleX}" cy="${bubbleY}" r="${bubbleSize}" fill="${accent}" opacity=".72"/><circle cx="${590 - bubbleX / 3}" cy="${230 - bubbleY / 4}" r="${bubbleSize / 1.5}" fill="#fff" opacity=".2"/><path d="M0 224c120-68 222 37 344-7s197-8 296-57v120H0z" fill="#fff" opacity=".12"/>${categoryIllustration(accent)}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const courseArtwork = new Map(careerCourses.map((course, index) => [course.id, createCourseArtwork(course, index)]));

const pathwayColors = {
  'technology-data': '#375b4d',
  'office-business': '#75523f'
};

const pathways = courseTracks.map(track => ({
  ...track,
  color: pathwayColors[track.id],
  items: careerCourses
    .filter(course => course.track === track.id)
    .map(course => ({
      title: course.title,
      description: course.description,
      thumbnail: courseArtwork.get(course.id),
      alt: `Illustration for ${course.title}`
    }))
}));

function PathwayCard({ pathway }) {
  return (
    <article className="pathway-card">
      <div className="pathway-folder-wrap">
        <Folder
          color={pathway.color}
          items={pathway.items}
          label={pathway.folderLabel}
          layout="stack"
          mode="flap"
          paperColor="#fffdf8"
          size={1.04}
          theme="light"
          variant="solid"
        />
        <p className="pathway-folder-hint">
          <span aria-hidden="true" className="material-symbols-outlined">touch_app</span>
          Open folder to preview courses
        </p>
      </div>
      <div className="pathway-card-copy">
        <h3>{pathway.title}</h3>
        <p className="pathway-description">{pathway.description}</p>
        <p className="pathway-course-count">{pathway.items.length} courses · {pathway.audience}</p>
        <a
          className="pathways-cta-link pathways-cta-link--browse mt-4"
          href={`./courses.html?track=${encodeURIComponent(pathway.id)}#course-catalog-react-root`}
        >
          Browse {pathway.label}
          <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span>
        </a>
      </div>
    </article>
  );
}

export default function PathwaysSection() {
  return (
    <>
      <div className="pathways-card-grid">
        {pathways.map((pathway) => <PathwayCard key={pathway.label} pathway={pathway} />)}
      </div>
      <div className="pathways-cta">
        <a
          className="pathways-cta-link pathways-cta-link--all"
          href="./courses.html#course-catalog-react-root"
        >
          Explore all courses
          <svg
            aria-hidden="true"
            className="pathways-cta-arrow"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </a>
      </div>
    </>
  );
}
