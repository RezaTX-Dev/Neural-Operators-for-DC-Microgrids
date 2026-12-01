(() => {
  'use strict';
  const motionButton = document.getElementById('motion-toggle');
  const motionStatus = document.getElementById('motion-status');
  const media = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const key = 'dc-microgrids-motion-paused';
  let storedPause = null;
  try { const value = localStorage.getItem(key); if (value === 'true') storedPause = true; else if (value === 'false') storedPause = false; } catch (_) { /* Storage is optional. */ }

  function setMotion(paused, save = false) {
    const systemPause = Boolean(media.matches);
    const actual = systemPause || Boolean(paused);
    document.body.classList.toggle('motion-paused', actual);
    document.querySelectorAll('svg').forEach((svg) => {
      if (typeof svg.pauseAnimations === 'function' && typeof svg.unpauseAnimations === 'function') {
        if (actual) svg.pauseAnimations(); else svg.unpauseAnimations();
      }
    });
    if (motionButton) {
      motionButton.setAttribute('aria-pressed', String(actual));
      motionButton.disabled = systemPause;
      motionButton.textContent = systemPause ? 'System motion off' : actual ? 'Resume motion' : 'Pause motion';
      motionButton.setAttribute('aria-label', systemPause ? 'Animation is paused because reduced motion is enabled in system settings' : actual ? 'Resume decorative motion' : 'Pause decorative motion');
    }
    if (motionStatus) motionStatus.textContent = systemPause ? 'Reduced motion is enabled; animation is paused.' : actual ? 'Decorative motion paused.' : 'Decorative motion active.';
    if (save && !systemPause) { storedPause = Boolean(paused); try { localStorage.setItem(key, String(storedPause)); } catch (_) { /* Current-page control still works. */ } }
  }
  setMotion(media.matches || storedPause === true);
  motionButton?.addEventListener('click', () => { if (!media.matches) setMotion(!document.body.classList.contains('motion-paused'), true); });
  if (media.addEventListener) media.addEventListener('change', (event) => setMotion(event.matches || storedPause === true));
  else if (media.addListener) media.addListener((event) => setMotion(event.matches || storedPause === true));

  const scenarios = {
    S1: { label:'S1 / SMALL', count:'5', voltage:'48 V', topology:'Ring', ratio:'2', samples:'6,000' },
    S2: { label:'S2 / MEDIUM', count:'10', voltage:'48 V', topology:'Ring', ratio:'5', samples:'6,000' },
    S3: { label:'S3 / LARGE', count:'20', voltage:'380 V', topology:'Mesh', ratio:'10', samples:'6,000' },
    S4: { label:'S4 / DC DATA CENTER', count:'50', voltage:'380 V', topology:'Mesh', ratio:'10', samples:'6,000' },
    S5: { label:'S5 / DC CHARGING HUB', count:'100', voltage:'800 V', topology:'Radial', ratio:'20', samples:'6,000' }
  };
  const setText = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = value; };
  document.querySelectorAll('[data-scenario]').forEach((button) => button.addEventListener('click', () => {
    const item = scenarios[button.dataset.scenario]; if (!item) return;
    document.querySelectorAll('[data-scenario]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    setText('scenario-code', item.label); setText('scenario-converters', item.count); setText('scenario-voltage', item.voltage); setText('scenario-topology', item.topology); setText('scenario-ratio', item.ratio); setText('scenario-samples', item.samples);
    const visual = document.getElementById('scenario-visual'); if (visual) visual.dataset.count = item.count;
  }));

  const capabilities = {
    C1:{title:'C1 / VOLTAGE-REGULATION RATE',ratio:'1.5×',value:'0.94',baseline:'0.62',description:'Aggregate Table 10 reports rate exponents 0.94 for the droop-aware neural operator and 0.62 for the Fourier neural operator.',width:'30%'},
    C2:{title:'C2 / CURRENT-SHARING ACCURACY',ratio:'4.4×',value:'0.0142',baseline:'0.0624',description:'Table 10 lists maximum deviation 0.0142 for the droop-aware operator and 0.0624 for the Fourier neural operator.',width:'88%'},
    C3:{title:'C3 / DROOP-COEFFICIENT GENERALIZATION',ratio:'5.1×',value:'0.0524',baseline:'0.2684',description:'At new-to-training droop ratio 2.0, Table 10 lists error 0.0524 for the droop-aware operator and 0.2684 for the Fourier neural operator.',width:'100%'},
    C4:{title:'C4 / TOPOLOGY GENERALIZATION',ratio:'1.8×',value:'2.14',baseline:'3.94',description:'At κ = 10, Table 10 lists normalized error 2.14 for the droop-aware operator and 3.94 for the Fourier neural operator.',width:'36%'},
    C5:{title:'C5 / CONVERTER-EFFICIENCY FIDELITY',ratio:'3.4×',value:'0.0184',baseline:'0.0624',description:'Table 10 lists efficiency error 0.0184 for the droop-aware operator and 0.0624 for the Fourier neural operator.',width:'68%'},
    C6:{title:'C6 / LOAD-STEP RESPONSE',ratio:'3.5×',value:'0.0842',baseline:'0.2946',description:'At load step 1.0 p.u., Table 10 lists response error 0.0842 for the droop-aware operator and 0.2946 for the Fourier neural operator.',width:'70%'},
    C7:{title:'C7 / STEADY-STATE LATENCY',ratio:'2.0×',value:'4.24 ms',baseline:'8.42 ms',description:'On S5, Table 10 lists 4.24 ms for the droop-aware operator and 8.42 ms for the Fourier neural operator; hardware is not specified in the manuscript.',width:'40%'},
    C8:{title:'C8 / SAMPLE EFFICIENCY',ratio:'4.6×',value:'3,100',baseline:'14,400',description:'At target error ε = 0.01, Table 10 lists 3,100 samples for the droop-aware operator and 14,400 for the Fourier neural operator.',width:'92%'}
  };
  document.querySelectorAll('[data-cap]').forEach((button) => button.addEventListener('click', () => {
    const item = capabilities[button.dataset.cap]; if (!item) return;
    document.querySelectorAll('[data-cap]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    setText('cap-title', item.title); setText('cap-ratio', item.ratio); setText('cap-description', item.description);
    setText('cap-comparator', `Reported comparison: ${item.value} (droop-aware NO) vs ${item.baseline} (FNO), ratio ${item.ratio}.`);
    const bar = document.getElementById('ratio-bar'); if (bar) bar.style.setProperty('--ratio', item.width);
  }));

  if ('IntersectionObserver' in window) {
    const activeLinks = Array.from(document.querySelectorAll('.side-index a'));
    const sections = activeLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      activeLinks.forEach((link) => { const active = link.hash === `#${entry.target.id}`; if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current'); });
    }), { rootMargin:'-22% 0px -68% 0px' });
    sections.forEach((section) => observer.observe(section));
  }
})();
