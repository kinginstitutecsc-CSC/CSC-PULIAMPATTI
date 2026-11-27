import React from 'react';

function resetCertificate(event) {
  event.currentTarget.style.removeProperty('--certificate-spot-x');
  event.currentTarget.style.removeProperty('--certificate-spot-y');
  event.currentTarget.style.removeProperty('--certificate-rotate-x');
  event.currentTarget.style.removeProperty('--certificate-rotate-y');
}

function tiltCertificate(event, variant) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  const tilt = variant === 'full' ? 7 : 4;

  event.currentTarget.style.setProperty('--certificate-spot-x', `${x * 100}%`);
  event.currentTarget.style.setProperty('--certificate-spot-y', `${y * 100}%`);
  event.currentTarget.style.setProperty('--certificate-rotate-x', `${(0.5 - y) * tilt}deg`);
  event.currentTarget.style.setProperty('--certificate-rotate-y', `${(x - 0.5) * tilt}deg`);
}

export default function CourseCertificate({
  course = { title: 'Your selected course', duration: 'Course length varies' },
  variant = 'full'
}) {
  return (
    <figure
      className={`course-certificate course-certificate--${variant}`}
      role="img"
      aria-label={`Certificate preview for ${course.title}`}
      onPointerMove={event => tiltCertificate(event, variant)}
      onPointerLeave={resetCertificate}
    >
      <div className="course-certificate__paper">
        <div className="course-certificate__header">
          <span className="course-certificate__brand-mark" aria-hidden="true">CSC</span>
          <div className="course-certificate__school">
            <strong>CSC COMPUTER EDUCATION</strong>
            <span>Puliampatti Branch</span>
          </div>
          <span className="course-certificate__seal" aria-hidden="true">CSC</span>
        </div>

        <div className="course-certificate__ornament" aria-hidden="true"><span>✦</span></div>
        <p className="course-certificate__eyebrow">COURSE COMPLETION</p>
        <h3 className="course-certificate__title">Certificate of Completion</h3>
        <p className="course-certificate__presented">This certificate is prepared for</p>
        <p className="course-certificate__recipient">LEARNER NAME</p>
        <p className="course-certificate__copy">upon successful completion of</p>
        <p className="course-certificate__course">{course.title}</p>

        <div className="course-certificate__footer">
          <span className="course-certificate__duration">{course.duration}</span>
          <span className="course-certificate__signature">
            <span className="course-certificate__signature-line" aria-hidden="true" />
            Authorized signature
          </span>
        </div>
      </div>
      <figcaption className="course-certificate__caption">
        {variant === 'preview'
          ? 'Preview only — we’ll provide your physical certificate after you finish your course.'
          : 'Physical certificate preview'}
      </figcaption>
    </figure>
  );
}
