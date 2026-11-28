(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const track = (eventName, params) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  };

  document.addEventListener('click', (event) => {
    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const pagePath = window.location.pathname;

    if (href.includes('wa.me')) {
      track('whatsapp_lead', {
        event_category: 'lead',
        event_label: (link.textContent || '').trim().slice(0, 80) || 'WhatsApp',
        page_path: pagePath
      });
    } else if (href.startsWith('tel:')) {
      track('phone_call_lead', {
        event_category: 'lead',
        event_label: href.replace('tel:', ''),
        page_path: pagePath
      });
    }
  }, { passive: true });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form || form.tagName !== 'FORM') return;
    track('admission_inquiry', {
      event_category: 'lead',
      event_label: form.id || 'demo_booking_form',
      page_path: window.location.pathname
    });
  }, { passive: true });
})();
