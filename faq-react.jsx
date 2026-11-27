import React, { useState } from 'react';
import OptionWheel from './OptionWheel.jsx';
import './faq-react.css';

const FAQ_ITEMS = [
  {
    question: 'Who can join?',
    answer: 'We welcome school students from Classes 5–12, college students, graduates, working adults, and job seekers. We can help you choose a starting point that suits your experience and goals.'
  },
  {
    question: 'What can I learn?',
    answer: 'Explore computer basics and office tools, Tally and accounting, programming, web design, cloud, and introductory AI. Browse the Courses page for the current course list and descriptions.'
  },
  {
    question: 'Is it hands-on?',
    answer: 'Yes. Lessons include time to practise on a computer, work through exercises, and ask questions as you go.'
  },
  {
    question: 'When are classes?',
    answer: 'Batch options include morning, afternoon, evening, and weekend sessions. Availability can vary, so get in touch to check the latest timings and find one that works for you.'
  },
  {
    question: 'Can I try a demo?',
    answer: 'Ask us about a free 30-minute demo. Fill in the booking form with your name and phone number, then tear the ticket stub to open a WhatsApp message you can review and send.'
  },
  {
    question: 'Where are you?',
    answer: 'Visit CSC Computer Education in Puliampatti. Use the admissions form or message us on WhatsApp and we’ll help with directions and your course questions.'
  }
];

const FAQ_QUESTIONS = FAQ_ITEMS.map(({ question }) => question);

export default function FaqSection() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedItem = FAQ_ITEMS[selectedIndex];

  return (
    <section className="faq-section" aria-labelledby="faq-heading">
      <div className="faq-section__heading">
        <span className="faq-section__eyebrow">A few helpful answers</span>
        <h2 id="faq-heading">Questions before you begin?</h2>
        <p>Choose a question to learn more about courses, class times, and getting started.</p>
      </div>
      <div className="faq-section__content">
        <div className="faq-section__wheel-wrap">
          <OptionWheel
            items={FAQ_QUESTIONS}
            defaultSelected={0}
            onChange={setSelectedIndex}
            textColor="#948a7e"
            activeColor="#3a302a"
            fontSize={3}
            spacing={1}
            curve={1}
            tilt={7.5}
            blur={0.5}
            fade={0.14}
            minOpacity={0.18}
            smoothing={200}
            inset={124}
            loop
            draggable
          />
          <p className="faq-section__wheel-hint">Scroll, drag, or use the arrow keys</p>
        </div>
        <article className="faq-section__answer" aria-live="polite" aria-atomic="true">
          <span className="faq-section__answer-index">{String(selectedIndex + 1).padStart(2, '0')} / {String(FAQ_ITEMS.length).padStart(2, '0')}</span>
          <h3>{selectedItem.question}</h3>
          <p>{selectedItem.answer}</p>
          <a href="#quick-booking" className="faq-section__cta">
            Still have a question? Talk to us
            <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
          </a>
        </article>
      </div>
    </section>
  );
}
