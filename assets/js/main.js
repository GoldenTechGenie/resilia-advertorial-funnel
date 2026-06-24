'use strict';

(() => {
  const track = (event, params = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });

    window.gtag?.('event', event, params);

    if (window.fbq) {
      const standard = { view_offer: 'ViewContent' }[event];
      if (standard) window.fbq('track', standard, params);
      else window.fbq('trackCustom', event, params);
    }
  };

  const initCompare = () => {
    document.querySelectorAll('.compare').forEach((compare) => {
      const slider = compare.querySelector('.compare__slider');
      if (!slider) return;

      const after = compare.querySelector('.compare__after');

      const update = () => {
        const value = Number(slider.value);
        after?.style.setProperty('--clip-width', `${100 - value}%`);
        slider.style.setProperty('--value', `${value}%`);
      };

      slider.addEventListener('input', update);
      update();

      let dragging = false;

      const moveTo = (clientX) => {
        const { left, width } = compare.getBoundingClientRect();
        slider.value = Math.max(0, Math.min(100, ((clientX - left) / width) * 100));
        update();
      };

      compare.addEventListener('touchstart', () => { dragging = true; }, { passive: true });
      compare.addEventListener('touchmove', (e) => {
        if (dragging) moveTo(e.touches[0].clientX);
      }, { passive: true });
      compare.addEventListener('touchend', () => { dragging = false; });
    });
  };

  const initAccordion = () => {
    document.querySelectorAll('details.accordion').forEach((details) => {
      const summary = details.querySelector('summary');
      if (!summary) return;

      summary.addEventListener('click', (e) => {
        e.preventDefault();
        details.open = !details.open;
        if (details.open) track('accordion_open', { section: summary.textContent.trim() });
      });
    });
  };

  const initStickyCta = () => {
    const bar = document.getElementById('sticky-cta');
    const anchor = document.getElementById('accordion-section');
    if (!bar || !anchor) return;

    let shown = false;
    const toggle = (show) => {
      if (show === shown) return;
      shown = show;
      bar.classList.toggle('is-visible', show);
      if (show) track('sticky_cta_shown');
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        ([entry]) => toggle(entry.boundingClientRect.bottom < 0),
        { threshold: 0 }
      );
      observer.observe(anchor);
    } else {
      const onScroll = () => toggle(anchor.getBoundingClientRect().bottom < 0);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  };

  const initCtas = () => {
    const offer = document.getElementById('offer');

    document.querySelectorAll('[data-cta]').forEach((cta) => {
      cta.addEventListener('click', () => {
        const { cta: id, event = 'cta_click', location = '' } = cta.dataset;
        track(event, { cta_id: id, cta_location: location });

        if (offer && 'scrollOffer' in cta.dataset) {
          offer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  };

  initCompare();
  initAccordion();
  initStickyCta();
  initCtas();
})();
