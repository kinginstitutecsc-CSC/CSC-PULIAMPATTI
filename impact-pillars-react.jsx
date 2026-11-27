import React, { useState } from 'react';
import './impact-pillars-react.css';

const pillars = [
  {
    id: 'access',
    number: '01',
    icon: 'devices',
    title: 'Dedicated 1:1 Access',
    lead: 'Never share a keyboard or wait for a vacant terminal.',
    description: 'Every hour scheduled is an unbroken hour of active muscle memory and hands-on execution.',
    tagline: 'Full terminal autonomy',
    details: ['Focused scheduled time', 'Hands-on execution', 'Build muscle memory']
  },
  {
    id: 'mentorship',
    number: '02',
    icon: 'translate',
    title: 'Bilingual Mentorship',
    lead: '',
    description: 'Complex algorithmic thinking, accounting taxonomy, and cloud workflows decoded in clear, patient Tamil and English.',
    emphasis: 'Understanding first; syntax follows.',
    tagline: 'Tamil & English instruction',
    details: ['Patient explanations', 'Tamil and English', 'Understanding before syntax']
  },
  {
    id: 'recognition',
    number: '03',
    icon: 'verified_user',
    title: 'Recognized Standing',
    lead: 'Authenticated credentials',
    description: 'eligible for district employment exchanges, national public sector recruitment, and private enterprise verification across India.',
    tagline: 'National registry approved',
    details: ['District employment exchanges', 'National public-sector recruitment', 'Private enterprise verification']
  }
];

function updateCardTilt(event) {
  if (event.pointerType === 'touch') return;

  const bounds = event.currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  const tilt = 5;

  event.currentTarget.style.setProperty('--impact-spot-x', `${x * 100}%`);
  event.currentTarget.style.setProperty('--impact-spot-y', `${y * 100}%`);
  event.currentTarget.style.setProperty('--impact-rotate-x', `${(0.5 - y) * tilt}deg`);
  event.currentTarget.style.setProperty('--impact-rotate-y', `${(x - 0.5) * tilt}deg`);
}

function resetCardTilt(event) {
  event.currentTarget.style.removeProperty('--impact-spot-x');
  event.currentTarget.style.removeProperty('--impact-spot-y');
  event.currentTarget.style.removeProperty('--impact-rotate-x');
  event.currentTarget.style.removeProperty('--impact-rotate-y');
}

function ImpactPillarCard({ pillar }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = `impact-pillar-details-${pillar.id}`;

  return (
    <article
      className={`impact-pillar-card group${expanded ? ' is-expanded' : ''}`}
      onPointerMove={updateCardTilt}
      onPointerLeave={resetCardTilt}
    >
      <div className="impact-pillar-card__content">
        <div className="impact-pillar-card__topline">
          <span className="impact-pillar-card__number">{pillar.number}</span>
          <span className="material-symbols-outlined impact-pillar-card__icon" aria-hidden="true">
            {pillar.icon}
          </span>
        </div>
        <h3 className="impact-pillar__heading">{pillar.title}</h3>
        <p className="impact-pillar-card__description">
          {pillar.lead && <strong className="impact-pillar__lead">{pillar.lead} </strong>}
          {pillar.description}{' '}
          {pillar.emphasis && <strong className="impact-pillar__lead">{pillar.emphasis}</strong>}
        </p>
        <div
          className={`impact-pillar-card__details${expanded ? ' is-open' : ''}`}
          id={detailsId}
          aria-hidden={!expanded}
        >
          <ul className="impact-pillar-card__detail-list">
            {pillar.details.map(detail => <li key={detail}>{detail}</li>)}
          </ul>
        </div>
      </div>

      <div className="impact-pillar-card__footer">
        <span className="impact-pillar-card__tagline">{pillar.tagline}</span>
        <button
          className="impact-pillar-card__toggle"
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded(value => !value)}
        >
          <span>{expanded ? 'Show less' : 'Explore'}</span>
          <span className="material-symbols-outlined" aria-hidden="true">
            {expanded ? 'expand_less' : 'add'}
          </span>
        </button>
      </div>
    </article>
  );
}

export default function ImpactPillars() {
  return (
    <div className="impact-pillars-grid grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8" aria-label="What makes CSC different">
      {pillars.map(pillar => <ImpactPillarCard key={pillar.id} pillar={pillar} />)}
    </div>
  );
}
