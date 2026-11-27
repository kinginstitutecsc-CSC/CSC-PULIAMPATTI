import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { GooeyNavEffect } from './gooey-nav-react.jsx';
import PathwaysSection from './pathways-react.jsx';
import BookingTicket from './booking-ticket-react.jsx';
import FaqSection from './faq-react.jsx';
import LearnerJourneys from './learner-journeys-react.jsx';
import LabPanorama from './lab-panorama.jsx';

const gooeyNavRoot = document.getElementById('gooey-nav-react-root');
const pathwaysRoot = document.getElementById('pathways-react-root');
const bookingTicketRoot = document.getElementById('booking-ticket-react-root');
const faqRoot = document.getElementById('faq-react-root');
const learnerJourneysRoot = document.getElementById('learner-journeys-react-root');
const labPanoramaRoot = document.getElementById('lab-panorama-react-root');

flushSync(() => {
  if (gooeyNavRoot) createRoot(gooeyNavRoot).render(<GooeyNavEffect />);
  if (pathwaysRoot) createRoot(pathwaysRoot).render(<PathwaysSection />);
  if (bookingTicketRoot) createRoot(bookingTicketRoot).render(<BookingTicket />);
  if (faqRoot) createRoot(faqRoot).render(<FaqSection />);
  if (learnerJourneysRoot) createRoot(learnerJourneysRoot).render(<LearnerJourneys />);
  if (labPanoramaRoot) createRoot(labPanoramaRoot).render(<LabPanorama />);
});
