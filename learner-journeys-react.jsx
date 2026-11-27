import React, { useEffect, useRef, useState } from 'react';
import './learner-journeys-react.css';

const journeys = [
  {
    name: 'Kavya',
    learner: 'College student',
    course: 'Diploma in MS-Office (DMO)',
    description: 'A complete office suite path from computer fundamentals to professional documents, data sheets, and executive presentations.',
    icon: 'desktop_windows',
    theme: 'school'
  },
  {
    name: 'Arun',
    learner: 'Engineering student',
    course: 'Honours Diploma in Full Stack Developer (HDFD)',
    description: 'A comprehensive journey covering C, C++, Java, Python, React JS, databases, and Django / Spring Boot frameworks.',
    icon: 'code',
    theme: 'college'
  },
  {
    name: 'Meena',
    learner: 'Commerce graduate',
    course: 'TallyPrime - Certified Computer Accountant (CCA)',
    description: 'A practical, industry-focused path mastering GST, E-Way billing, inventory, TDS/TCS, and payroll in TallyPrime.',
    icon: 'table_chart',
    theme: 'career'
  },
  {
    name: 'Nila',
    learner: 'Data aspirant',
    course: 'Advanced Diploma in Artificial Intelligence & Data Science (ADAD)',
    description: 'A hands-on journey from Python data wrangling (NumPy, Pandas) to machine learning and deep neural networks with TensorFlow.',
    icon: 'smart_toy',
    theme: 'technology'
  },
  {
    name: 'Karthik',
    learner: 'Tech enthusiast',
    course: 'Diploma in Cybersecurity & Ethical Hacking (DCE)',
    description: 'A specialized track learning penetration testing, Kali Linux, network security analysis, and defensive cyber controls.',
    icon: 'security',
    theme: 'design'
  }
];

function BounceCards({ items }) {
  const stageRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const measure = () => setStageWidth(stage.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const count = items.length;
  const middle = (count - 1) / 2;
  const reach = Math.max(1, middle);
  const cardWidth = Math.min(290, Math.max(210, stageWidth * 0.72));
  const cardHeight = Math.min(380, Math.max(330, cardWidth * 1.28));
  const spread = count > 1
    ? Math.max(0, Math.min(205, (stageWidth - cardWidth) / (count - 1)))
    : 0;
  const activeIndex = hoveredIndex >= 0 ? hoveredIndex : selectedIndex;
  const pushDistance = Math.min(150, stageWidth * 0.17);
  const shownIndex = selectedIndex >= 0 ? selectedIndex : 0;

  const selectJourney = (index) => {
    setHoveredIndex(-1);
    setSelectedIndex(index);
  };

  return (
    <div className="bounce-cards">
      <div
        ref={stageRef}
        className="bounce-cards__stage"
        role="group"
        aria-label="Illustrative learner journeys"
        onPointerLeave={() => setHoveredIndex(-1)}
      >
        {items.map((item, index) => {
          const offset = index - middle;
          const isActive = index === activeIndex;
          const isSelected = index === selectedIndex;
          const baseX = offset * spread;
          const x = isSelected
            ? 0
            : baseX + (activeIndex >= 0 && !isActive ? Math.sign(index - activeIndex) * pushDistance : 0);
          const y = isActive ? -10 : 14 * (offset / reach) ** 2;
          const rotation = isActive ? 0 : (offset / reach) * 11;
          const scale = ready ? (isActive ? 1.035 : 1) : 0;

          return (
            <button
              key={item.name}
              type="button"
              className={`bounce-cards__card learner-journey learner-journey--${item.theme}`}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                zIndex: isActive ? count + 1 : index + 1,
                transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg) scale(${scale})`,
                transitionDelay: ready ? `${index * 0.055}s` : '0s'
              }}
              aria-label={`${item.name}, illustrative ${item.learner.toLowerCase()} course example: ${item.course}`}
              aria-pressed={isSelected}
              onPointerEnter={() => setHoveredIndex(index)}
              onFocus={() => selectJourney(index)}
              onClick={() => selectJourney(index)}
            >
              <span className="learner-journey__art" aria-hidden="true">
                <span className="learner-journey__art-orbit" />
                <span className="material-symbols-outlined learner-journey__icon">{item.icon}</span>
                <span className="learner-journey__art-label">A learning path</span>
              </span>
              <span className="learner-journey__body">
                <span className="learner-journey__name">{item.name}</span>
                <span className="learner-journey__learner">{item.learner} · illustrative profile</span>
                <span className="learner-journey__course">{item.course}</span>
                <span className="learner-journey__description">{item.description}</span>
                <span className="learner-journey__tag">Fictional example · not a real review</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="bounce-cards__controls">
        <button
          type="button"
          className="bounce-cards__control"
          aria-label="Show previous learner journey"
          onClick={() => selectJourney((shownIndex - 1 + count) % count)}
        >
          <span aria-hidden="true" className="material-symbols-outlined">arrow_back</span>
        </button>
        <span className="bounce-cards__count" aria-live="polite">
          {selectedIndex < 0 ? `Explore ${count} examples` : `${selectedIndex + 1} of ${count}`}
        </span>
        <button
          type="button"
          className="bounce-cards__control"
          aria-label="Show next learner journey"
          onClick={() => selectJourney((shownIndex + 1) % count)}
        >
          <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
      <p className="bounce-cards__hint">Hover, tap a card, or use the arrows to bring a course example forward.</p>
    </div>
  );
}

export default function LearnerJourneys() {
  return (
    <section className="learner-journeys" aria-labelledby="learner-journeys-heading">
      <div className="learner-journeys__heading">
        <span className="learner-journeys__eyebrow">A few possible paths</span>
        <h2 id="learner-journeys-heading">Learning that fits your next step</h2>
        <p>
          Explore five illustrative course journeys at CSC Computer Education in Puliampatti.
          These fictional profiles are examples, not student testimonials or Google reviews.
        </p>
      </div>
      <BounceCards items={journeys} />
      <a
        className="learner-journeys__google-link"
        href="https://share.google/7F9ecDJD9d9qcSbzz"
        target="_blank"
        rel="noreferrer"
      >
        Visit our Google listing
        <span aria-hidden="true" className="material-symbols-outlined">north_east</span>
      </a>
    </section>
  );
}
