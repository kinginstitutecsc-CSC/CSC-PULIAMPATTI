import React, { useEffect, useState } from 'react';
import { courseCategories, courseTracks, courses } from './courses-data.js';
import CourseCertificate from './CourseCertificate.jsx';
import './course-pages-react.css';

const courseFilters = courseCategories;

function CourseCard({ course }) {
  return (
    <article className="interactive-card group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-300 hover:shadow-md">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {course.code && (
              <span className="rounded-md bg-blue-100 px-2 py-0.5 font-bold uppercase text-blue-800">{course.code}</span>
            )}
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">{course.duration}</span>
          </div>
        </div>
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{course.title}</h3>
        <p className="text-sm leading-relaxed text-slate-600">{course.description}</p>
        {course.audience && (
          <p className="text-xs text-slate-500"><strong className="text-slate-700">Audience:</strong> {course.audience}</p>
        )}
      </div>
      <a
        className="mt-6 block w-full rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-600"
        href={`course-detail.html?course=${encodeURIComponent(course.id)}`}
      >
        Explore curriculum <span className="card-action-arrow" aria-hidden="true">→</span>
      </a>
    </article>
  );
}

export function CourseCatalog() {
  const [selectedFilter, setSelectedFilter] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTrack = params.get('track');
    if (courseTracks.some(track => track.id === requestedTrack)) return `track:${requestedTrack}`;
    const requestedCategory = params.get('category') || params.get('audience');
    return courseCategories.some(category => category.id === requestedCategory) ? `category:${requestedCategory}` : 'all';
  });
  const filteredCourses = courses.filter(course => {
    if (selectedFilter === 'all') return true;
    const [filterType, filterId] = selectedFilter.split(':');
    if (filterType === 'track') return course.track === filterId;
    return filterType === 'category' && course.category === filterId;
  });
  const visibleGroups = courseCategories
    .filter(category => category.id !== 'all' && (selectedFilter === 'all' || filteredCourses.some(course => course.category === category.id)))
    .map(category => ({
      ...category,
      courses: filteredCourses.filter(course => course.category === category.id)
    }))
    .filter(category => category.courses.length > 0);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" aria-label="Filter courses by learning path or subject">
        <span className="w-full pt-1 text-xs font-bold uppercase tracking-wide text-slate-500">Learning paths</span>
        <button
          type="button"
          aria-pressed={selectedFilter === 'all'}
          className={`filter-btn cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm ${selectedFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
          onClick={() => setSelectedFilter('all')}
        >
          All courses ({courses.length})
        </button>
        {courseTracks.map(track => {
          const count = courses.filter(course => course.track === track.id).length;
          const selected = selectedFilter === `track:${track.id}`;
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={selected}
              className={`filter-btn cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm ${selected ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              onClick={() => setSelectedFilter(`track:${track.id}`)}
            >
              {track.label} ({count})
            </button>
          );
        })}
        <span className="w-full pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Browse by subject</span>
        {courseFilters.map(category => {
          if (category.id === 'all') return null;
          const count = courses.filter(course => course.category === category.id).length;
          const selected = selectedFilter === `category:${category.id}`;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              className={`filter-btn cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm ${selected ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              onClick={() => setSelectedFilter(`category:${category.id}`)}
            >
              {category.label} ({count})
            </button>
          );
        })}
      </div>
      {visibleGroups.map(category => (
        <section key={category.id} className="space-y-4" aria-labelledby={`category-${category.id}`}>
          <h2 id={`category-${category.id}`} className="text-xl font-extrabold text-slate-900">
            {category.label} <span className="text-sm font-semibold text-slate-500">({category.courses.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
            {category.courses.map(course => <CourseCard key={course.id} course={course} />)}
          </div>
        </section>
      ))}
    </>
  );
}

function formatOutcome(outcome, highlights = []) {
  if (!highlights || highlights.length === 0) return outcome;
  const matches = highlights
    .map(text => ({ text, start: outcome.indexOf(text) }))
    .filter(match => match.start !== -1)
    .sort((first, second) => first.start - second.start);
  const content = [];
  let cursor = 0;

  matches.forEach(({ text, start }) => {
    if (start < cursor) return;
    if (start > cursor) content.push(outcome.slice(cursor, start));
    content.push(
      <u key={text} className="font-semibold decoration-blue-600 decoration-2 underline-offset-4">
        {text}
      </u>
    );
    cursor = start + text.length;
  });

  content.push(outcome.slice(cursor));
  return content;
}

function CourseDetailContent({ course }) {
  const courseUrl = `contact.html?course=${encodeURIComponent(course.title)}`;

  useEffect(() => {
    document.title = `${course.title} (${course.duration}) | CSC Computer Education, Puliampatti`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && course.description) {
      metaDesc.setAttribute('content', course.description);
    }
    const navigationBookingLink = document.getElementById('nav-book-btn');
    if (!navigationBookingLink) return undefined;
    navigationBookingLink.href = courseUrl;
    return () => {
      navigationBookingLink.href = 'index.html#quick-booking';
    };
  }, [course.description, course.duration, course.title, courseUrl]);

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-8">
        <div className="space-y-3">
          <a href="courses.html" className="inline-flex items-center text-xs font-semibold text-blue-600 hover:underline">← Back to all courses</a>
          <div className="flex flex-wrap items-center gap-2">
            {course.code && (
              <span className="rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-800">{course.code}</span>
            )}
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{course.duration}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{course.title}</h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">{course.description}</p>
        </div>

        {course.overview && (
          <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="course-overview-heading">
            <h2 id="course-overview-heading" className="text-lg font-extrabold text-slate-900">Course Overview</h2>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">{course.overview}</p>
          </section>
        )}

        {course.objective && (
          <section className="space-y-3" aria-labelledby="course-objective-heading">
            <h2 id="course-objective-heading" className="text-xl font-extrabold text-slate-900">Learning Objective</h2>
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700 sm:text-base">
              {formatOutcome(course.objective, course.outcomeHighlights)}
            </div>
          </section>
        )}

        {course.sections?.length > 0 && (
          <section className="space-y-4" aria-labelledby="course-outcomes-heading">
            <h2 id="course-outcomes-heading" className="text-xl font-extrabold text-slate-900">Learning Outcomes by Section</h2>
            <div className="space-y-4">
              {course.sections.map((section, idx) => (
                <article key={section.title || idx} className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-base font-bold text-slate-900">{section.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {formatOutcome(section.outcome, section.outcomeHighlights)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {course.projects?.length > 0 && (
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="course-projects-heading">
            <h2 id="course-projects-heading" className="text-lg font-extrabold text-slate-900">Projects &amp; Practical Work</h2>
            <ul className="grid grid-cols-1 gap-3 text-sm text-slate-700 sm:grid-cols-2">
              {course.projects.map(project => (
                <li key={project} className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50 p-3">
                  <span className="font-bold text-blue-600" aria-hidden="true">✓</span>{project}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-col gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">After the course</span>
            <h2 className="text-lg font-bold">Course completion certificate</h2>
            <p className="text-xs text-slate-300 sm:text-sm">Students who complete the course receive an authenticated ISO 9001:2015 recognized course completion certificate from CSC Computer Education.</p>
          </div>
          <span className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-mono text-blue-200">ISO Certified</span>
        </div>
        <CourseCertificate course={course} variant="full" />
      </div>

      <aside className="lg:col-span-4">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-md lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <span className="text-xs text-slate-500">Course code</span>
            <span className="font-bold font-mono text-xs text-slate-800">{course.code || course.id.toUpperCase()}</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <span className="text-xs text-slate-500">Learning hours</span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{course.duration}</span>
          </div>
          {course.audience && (
            <div className="border-b border-slate-100 pb-3">
              <span className="block text-xs text-slate-500 mb-1">Target Audience</span>
              <p className="text-xs font-medium text-slate-800">{course.audience}</p>
            </div>
          )}
          {course.prerequisites && (
            <div className="border-b border-slate-100 pb-3">
              <span className="block text-xs text-slate-500 mb-1">Prerequisites</span>
              <p className="text-xs text-slate-700">{course.prerequisites}</p>
            </div>
          )}
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li className="flex gap-2"><span className="font-bold text-blue-600">✓</span> 1:1 Dedicated PC in the lab</li>
            <li className="flex gap-2"><span className="font-bold text-blue-600">✓</span> Bilingual Tamil &amp; English instruction</li>
            <li className="flex gap-2"><span className="font-bold text-blue-600">✓</span> Flexible college and shift-friendly timings</li>
          </ul>
          <div className="space-y-2.5 pt-2">
            <a href={courseUrl} className="block w-full rounded-xl bg-blue-600 px-4 py-3.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">Enquire about this course</a>
            <a href="batches-fees.html" className="block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-center text-xs font-semibold text-slate-800 transition hover:bg-slate-50">See class times</a>
          </div>
        </div>
      </aside>
    </main>
  );
}

export function CourseDetail() {
  const requestedCourse = new URLSearchParams(window.location.search).get('course');
  const course = courses.find(item => item.id === requestedCourse);

  if (!course) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900">Course not found</h1>
        <p className="mt-3 text-sm text-slate-600">Choose a course from the catalog to see its learning hours, learning outcomes, and curriculum.</p>
        <a href="courses.html" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Browse all courses</a>
      </main>
    );
  }

  return <CourseDetailContent course={course} />;
}
