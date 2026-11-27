import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { GooeyNavEffect } from './gooey-nav-react.jsx';
import PathwaysSection from './pathways-react.jsx';
import BookingTicket from './booking-ticket-react.jsx';
import FaqSection from './faq-react.jsx';
import LearnerJourneys from './learner-journeys-react.jsx';
import CourseCertificate from './CourseCertificate.jsx';
import LabPanorama from './lab-panorama.jsx';
import { CourseCatalog, CourseDetail } from './course-pages-react.jsx';

const gooeyNavRoot = document.getElementById('gooey-nav-react-root');
const pathwaysRoot = document.getElementById('pathways-react-root');
const bookingTicketRoot = document.getElementById('booking-ticket-react-root');
const faqRoot = document.getElementById('faq-react-root');
const learnerJourneysRoot = document.getElementById('learner-journeys-react-root');
const labPanoramaRoot = document.getElementById('lab-panorama-react-root');
const courseCatalogRoot = document.getElementById('course-catalog-react-root');
const courseCatalogCertificateRoot = document.getElementById('course-catalog-certificate-react-root');
const courseDetailRoot = document.getElementById('course-detail-react-root');

flushSync(() => {
  if (gooeyNavRoot) createRoot(gooeyNavRoot).render(<GooeyNavEffect />);
  if (pathwaysRoot) createRoot(pathwaysRoot).render(<PathwaysSection />);
  if (bookingTicketRoot) createRoot(bookingTicketRoot).render(<BookingTicket />);
  if (faqRoot) createRoot(faqRoot).render(<FaqSection />);
  if (learnerJourneysRoot) createRoot(learnerJourneysRoot).render(<LearnerJourneys />);
  if (labPanoramaRoot) createRoot(labPanoramaRoot).render(<LabPanorama />);
  if (courseCatalogRoot) createRoot(courseCatalogRoot).render(<CourseCatalog />);
  if (courseCatalogCertificateRoot) createRoot(courseCatalogCertificateRoot).render(<CourseCertificate variant="preview" />);
  if (courseDetailRoot) createRoot(courseDetailRoot).render(<CourseDetail />);
});
