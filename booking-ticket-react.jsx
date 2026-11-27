import React, { useEffect, useMemo, useState } from 'react';
import TearTicket from './TearTicket.jsx';
import './booking-ticket-react.css';

const WHATSAPP_NUMBER = '919042473352';

function useCompactTicket() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 640px)');
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return compact;
}

export default function BookingTicket() {
  const compact = useCompactTicket();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [learner, setLearner] = useState('');
  const [time, setTime] = useState('');
  const [course, setCourse] = useState('');
  const requestDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date());
  }, []);
  const readyToTear = Boolean(name.trim() && phone.trim());

  const openWhatsAppMessage = () => {
    if (!readyToTear) return;

    const message = [
      'Hi, I’d like help choosing a course and asking about a free 30-minute demo at CSC Computer Education, Puliampatti.',
      `Name: ${name.trim()}`,
      `Phone or WhatsApp: ${phone.trim()}`,
      `Request date: ${requestDate}`,
      learner ? `Who will be learning: ${learner}` : '',
      time ? `Preferred time: ${time}` : '',
      course.trim() ? `Interested in: ${course.trim()}` : ''
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  };

  return (
    <div className="booking-ticket-shell">
      <TearTicket
        className="demo-booking-ticket"
        orientation={compact ? 'vertical' : 'horizontal'}
        onTear={openWhatsAppMessage}
        width={compact ? 360 : 620}
        height={compact ? 540 : 420}
        stubSize={compact ? 136 : 160}
        radius={20}
        holes={12}
        holeSize={6}
        notch={5}
        tearAngle={30}
        stretch={30}
        resistance={0.45}
        rotate={0}
        tilt
        tiltMax={4}
        tiltReach={220}
        parallax={5}
        perspective={1000}
        background="#f7eddf"
        color="#382b24"
        border
        borderColor="#c6a889"
        borderWidth={1}
        stubBackground="#8d4e2d"
        disabled={!readyToTear}
        ariaLabel="Tear off this stub to open your WhatsApp demo request"
        stub={
          <div className="demo-ticket-stub">
            <strong>{readyToTear ? 'Tear to open WhatsApp' : 'Add your details first'}</strong>
            <span className="demo-ticket-stub__copy">
              {readyToTear
                ? 'Your message will open for review.'
                : 'Enter your name and phone number to unlock this stub.'}
            </span>
            <span className="demo-ticket-stub__action">Tear here</span>
          </div>
        }
      >
        <div className="demo-ticket-content">
          <form className="demo-ticket-form" onSubmit={event => event.preventDefault()}>
            <div className="demo-ticket-fields">
              <label className="demo-ticket-field">
                <span>Your name <b>*</b></span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Karthik S."
                  required
                  value={name}
                  onChange={event => setName(event.target.value)}
                />
              </label>
              <label className="demo-ticket-field">
                <span>Phone or WhatsApp number <b>*</b></span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  required
                  value={phone}
                  onChange={event => setPhone(event.target.value)}
                />
              </label>
              <label className="demo-ticket-field">
                <span>Who will be learning?</span>
                <select name="learner" value={learner} onChange={event => setLearner(event.target.value)}>
                  <option value="">Choose one (optional)</option>
                  <option>College student or graduate</option>
                  <option>School student (Class 5–12)</option>
                  <option>Working adult</option>
                </select>
              </label>
              <label className="demo-ticket-field">
                <span>What time usually works?</span>
                <select name="time" value={time} onChange={event => setTime(event.target.value)}>
                  <option value="">No preference (optional)</option>
                  <option>Morning (7:00 AM – 11:30 AM)</option>
                  <option>Afternoon (2:00 PM – 6:30 PM)</option>
                  <option>Evening (7:00 PM – 8:30 PM)</option>
                  <option>Weekend (Sat &amp; Sun)</option>
                </select>
              </label>
              <label className="demo-ticket-field demo-ticket-field--course">
                <span>What would you like to learn?</span>
                <input
                  type="text"
                  name="course"
                  placeholder="e.g. Excel, web development, or Python"
                  value={course}
                  onChange={event => setCourse(event.target.value)}
                />
              </label>
            </div>
          </form>
        </div>
      </TearTicket>
    </div>
  );
}
