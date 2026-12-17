// Cinematic composition: a bounded focal sequence and explicit motion control.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.motion-toggle');
  const svg = document.querySelector('.hero-signature svg');
  const backTop = document.querySelector('.back-to-top');
  let paused = false;
  const motionListeners = [];
  function updateMotion() {
    root.dataset.motion = paused || reduced.matches ? 'paused' : document.hidden ? 'suspended' : 'playing';
    motion.setAttribute('aria-pressed', String(paused || reduced.matches));
    const key = reduced.matches ? 'reducedMotion' : paused ? 'resumeMotion' : 'pauseMotion';
    const spanish = {pauseMotion:'Pausar movimiento',resumeMotion:'Activar movimiento',reducedMotion:'Movimiento reducido'};
    motion.textContent = root.lang === 'es' ? spanish[key] : window.GV_COPY[root.lang][key];
    motion.disabled = reduced.matches;
    if (root.dataset.motion === 'playing' && !document.querySelector('.hero').classList.contains('motion-outside')) svg?.unpauseAnimations?.();
    else svg?.pauseAnimations?.();
    motionListeners.forEach(sync => sync());
  }
  motion.addEventListener('click', () => { paused = !paused; updateMotion(); });
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener('change', updateMotion);
  window.addEventListener('gv-language', updateMotion);
  updateMotion();


  // Cordillera. Static height field drawn once, independently of scroll and pointer events.
  const canvas = document.querySelector('.andes canvas');
  const ctx = canvas.getContext('2d');
  function landscape() {
    const light = root.dataset.theme === 'light';
    const style = getComputedStyle(root);
    const ink = name => style.getPropertyValue('--gv-' + name).trim();
    const sky = ink('bg');
    let seed = 31;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const noise = Array.from({length: 2048}, () => random() - .5);
    function sample(x) {
      const i = Math.floor(x), f = x - i;
      return noise[i & 2047] * (1 - f) + noise[(i + 1) & 2047] * f;
    }
    ctx.setTransform(canvas.width / 1200,0,0,canvas.height / 740,0,0);
    ctx.clearRect(0,0,1200,740);
    const stroke = ctx.createLinearGradient(300,380,1130,200);
    const colors = light ? ['purple-deep','cyan-deep','purple-deep','cyan-deep'] :
      ['purple','cyan-soft','purple-soft','cyan'];
    colors.forEach((color,i) => stroke.addColorStop([0,.4,.76,1][i],ink(color)));
    ctx.fillStyle = ink('text');
    for (let i=0;i<690;i++) {
      ctx.globalAlpha = random() * .76;
      const x = random()*1200, y = random()*540, r = random()**4 * 1.3 + .4;
      ctx.fillRect(x,y,r,r);
      if (i%36 === 0) {
        ctx.fillRect(x-4,y,9,1);
        ctx.fillRect(x,y-4,1,9);
      }
    }
    // Ridge profiles are illustrations, not geographic elevation data.
    function ridge(points, rows, offset, intensity) {
      const profile = [];
      for (let x = 0, n = 1; x <= 1200; x+=2) {
        if (x > points[n][0]) n++;
        const [a,b] = points[n-1], [c,d] = points[n];
        profile.push(b + (d-b) * (x-a) / (c-a));
      }
      for(let i=0; i<rows; i++) {
        const depth = i/rows;
        ctx.beginPath();
        for(let j=0; j<profile.length; j++) {
          const x = j*2;
          const u = x + offset + i*(1.1 + 2.5*sample(x/180 + offset));
          const fold = 62*sample(u/85) + 28*sample(u/32) + 13*sample(u/13) + 6*sample(u/4);
          const y = profile[j]*(1-depth) + depth*(725 + 88*sample(u/215)) +
            (fold + 30*sample(u/74 + depth*2))*(1-depth)**2;
          ctx.lineTo(x,y);
        }
        ctx.strokeStyle = stroke;
        ctx.globalAlpha = intensity * (.92 - .66*depth) * (i%7 ? .78 : 1);
        ctx.lineWidth = i === 0 ? 2.2 : 1.1;
        ctx.lineTo(1200,780);
        ctx.lineTo(0,780);
        ctx.closePath();
        ctx.fillStyle = sky;
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha = 1;
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.stroke();
      }
    }
    ridge([[0,510],[390,318],[465,350],[590,245],[830,320],[1010,214],[1200,280]],58,893,.38);
    ridge([[0,520],[330,405],[493,348],[543,305],[586,310],[684,210],[730,168],[792,228],[835,230],[970,368],[1200,282]],96,635,1);
    ridge([[0,598],[380,448],[553,392],[705,489],[937,342],[1020,365],[1200,240]],66,82,.9);
    ridge([[0,650],[235,542],[388,562],[584,507],[735,560],[945,495],[1200,375]],40,213,.8);
    ctx.globalAlpha = 1;
    canvas.parentElement.classList.add('drawn');
  }
  if (ctx) {
    landscape();
    window.addEventListener('gv-theme', landscape);
  }

  const tabs = [...document.querySelectorAll('.service-tab')];
  const panels = [...document.querySelectorAll('.service-row')];
  function selectService(name, focus = false) {
    document.querySelector('.service-explorer').dataset.active = name;
    tabs.forEach(tab => {
      const selected = tab.dataset.service === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panels.forEach(panel => {
      const selected = panel.id === `panel-${name}`;
      panel.hidden = !selected;
      if (selected && root.dataset.motion === 'playing') panel.animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}], {duration:280,easing:'cubic-bezier(0.19, 1, 0.22, 1)'});
    });

  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectService(tab.dataset.service));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target !== undefined) { event.preventDefault(); selectService(tabs[target].dataset.service, true); }
    });
  });
  selectService('software');
  const frame = document.querySelector('.service-panels');
  // Pause moving artwork outside the viewport; no RAF loop or GPU-heavy runtime.
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('motion-outside', !entry.isIntersecting);
      if (entry.target.matches('.hero')) updateMotion();
      if (entry.target.matches('.steps li') && entry.isIntersecting) entry.target.classList.add('is-active');
    });
  }, {threshold:.08});
  document.querySelectorAll('.hero,.connections,.steps li').forEach(el => observer.observe(el));
  if (frame) observer.observe(frame);
  const links = [...document.querySelectorAll('#navigation a')];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => links.forEach(link => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }));
  }, {rootMargin:'-15% 0px -60% 0px'});
  links.forEach(link => { const target=document.querySelector(link.hash); if(target)sectionObserver.observe(target); });
  let scheduled = false;
  function progress() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const scrollable = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--page-progress', String(scrollable > 0 ? window.scrollY / scrollable : 0));
      backTop.hidden = window.innerWidth >= 1400 && window.scrollY < window.innerHeight * .45;

      scheduled = false;
    });
  }
  window.addEventListener('scroll', progress, {passive:true});
  window.addEventListener('resize', progress);
  progress();
  backTop.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('.gv-topbar .gv-brand').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:reduced.matches ? 'instant' : 'smooth'});
  });
  function translatedControls() {
    backTop.setAttribute('aria-label', root.lang === 'es' ? 'Volver arriba' : window.GV_COPY[root.lang].backTop);
    // One SVG icon vocabulary for actions, including translated labels.
    document.querySelectorAll('a,button').forEach(control => {
      const last = control.lastChild;
      const glyph = last?.textContent?.trim().slice(-1);
      if (!['↗','→'].includes(glyph)) return;
      if (last.nodeType === Node.TEXT_NODE) last.textContent = last.textContent.replace(/[↗→]\s*$/, '').trimEnd();
      else if (last instanceof HTMLElement && last.getAttribute('aria-hidden') === 'true') last.textContent = '';
      else return;
      const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
      icon.setAttribute('class','ui-icon'); icon.setAttribute('viewBox','0 0 24 24'); icon.setAttribute('aria-hidden','true');
      icon.innerHTML = `<path d="${glyph === '↗' ? 'M6 18 18 6M6 6h12v12' : 'M4 12h16m-6-6 6 6-6 6'}"/>`;
      control.appendChild(icon);
    });
  }
  translatedControls();
  window.addEventListener('gv-language', translatedControls);
  function themeIcon() {
    const light = root.dataset.theme === 'light';
    document.querySelector('#theme svg').innerHTML = light ? '<path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
  }
  themeIcon(); window.addEventListener('gv-theme', themeIcon);
  const precise = matchMedia('(hover:hover) and (pointer:fine)');
  let pointerFrame = false;
  document.addEventListener('pointermove', event => {
    if (!precise.matches || reduced.matches || root.dataset.motion !== 'playing' || pointerFrame) return;
    const card = event.target.closest('.spotlight-card');
    const hero = event.target.closest('.hero');
    if (!card && !hero) return;
    pointerFrame = true;
    requestAnimationFrame(() => {
      const target = card || hero, rect = target.getBoundingClientRect();
      const x = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
      const y = Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
      target.style.setProperty('--mx',`${x*100}%`); target.style.setProperty('--my',`${y*100}%`);
      if (card?.matches('.service-aside')) { card.style.setProperty('--scene-rx',`${(y-.5)*-5}deg`); card.style.setProperty('--scene-ry',`${(x-.5)*7}deg`); }
      if (hero) { hero.style.setProperty('--hero-x',`${(x-.5)*8}px`); hero.style.setProperty('--hero-y',`${(y-.5)*6}px`); }
      pointerFrame = false;
    });
  },{passive:true});
  document.addEventListener('pointerout', event => {
    const target = event.target.closest('.service-aside,.hero');
    if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;
    ['--scene-rx','--scene-ry','--hero-x','--hero-y'].forEach(key=>target.style.removeProperty(key));
  });
  const questions = [...document.querySelectorAll('.faq details')];
  document.addEventListener('click', event => {
    const selected = event.target.closest('.faq summary')?.closest('details');
    questions.forEach(question => { if (question !== selected) question.open = false; });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') questions.forEach(question => { question.open = false; });
  });
  // Each project gets its own family of contours, drawn once at page load.
  const ns = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.work-no').forEach((label, index) => {
    label.setAttribute('aria-hidden','true');
    const mark = document.createElementNS(ns, 'svg');
    mark.setAttribute('viewBox', '0 0 100 80');
    mark.setAttribute('fill','none');
    for (let i=0; i<14; i++) {
      const shape = document.createElementNS(ns, 'path');
      const paths = ['M5 20 50 2 95 20 50 38Z','M10 65Q35 4 90 15Q65 76 10 65Z',
        'M50 7a33 33 0 1 1 -1 0Z','M3 23C45 -42 55 90 97 23'];
      const transforms = ['translate(0 '+(i*3)+')','rotate('+(i*12)+' 50 40)',
        'translate('+(i*3.4)+' '+(i*1.6)+') scale('+(1-i*.05)+')','translate(0 '+(i*2.6)+')'];
      shape.setAttribute('d', paths[index]);
      shape.setAttribute('transform', transforms[index]);
      shape.style.stroke = 'color-mix(in srgb, var(--gv-cyan) '+(100-i*7)+'%, var(--gv-purple))';
      mark.append(shape);
    }
    label.append(mark);
  });

  // Fictional CRM walkthrough: two possible next tasks, held in the DOM only.
  const demo = document.querySelector('#demo-crm');
  demo.querySelector('fieldset').hidden = false;
  function revealDemo() {
    if (location.hash !== '#demo-crm') return;
    demo.open = true;
    demo.querySelector('summary').focus({preventScroll:true});
    demo.querySelector('summary').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', revealDemo);
  document.querySelector('.crm-shortcut').addEventListener('click', revealDemo);
  revealDemo();
  const [call, sample, reset] = demo.querySelectorAll('button');
  const actions = [reset, call, sample];
  actions.forEach((button, choice) => {
    button.addEventListener('click', () => {
      demo.querySelectorAll('[data-outcome]').forEach(panel => {
        panel.hidden = Number(panel.dataset.outcome) !== choice;
      });
      for (const action of [call, sample]) action.setAttribute('aria-pressed', String(action === button));
      if (button === reset) call.focus({preventScroll:true});
      reset.disabled = button === reset;
    });
  });

  // Local-only workload calculation. Never add an estimate to a visitor's message.
  const workload = document.querySelector('.workload');
  const times = workload.querySelector('#times');
  const minutes = workload.querySelector('#minutes');
  function calculate() {
    const total = times.valueAsNumber * minutes.valueAsNumber;
    for (const input of [times, minutes]) {
      input.labels[0].querySelector('b').textContent = input.value;
    }
    const parts = [];
    if (total >= 60) parts.push(Math.floor(total / 60) + ' h');
    if (total % 60) parts.push(total % 60 + ' min');
    workload.querySelector('output').value = parts.join(' ');
  }
  workload.addEventListener('input', calculate);
  calculate();
  workload.hidden = false;

  const operation = document.querySelector('.operation-network');
  const entries = [...operation.querySelectorAll('[data-entry]')];
  function selectEntry(name) {
    operation.dataset.entry = name;
    entries.forEach(entry => entry.setAttribute('aria-pressed',String(entry.dataset.entry === name)));
    operation.querySelectorAll('[data-op-description]').forEach(description => { description.hidden = description.dataset.opDescription !== name; });
  }
  entries.forEach((entry, index) => {
    entry.addEventListener('click', () => selectEntry(entry.dataset.entry));
    entry.addEventListener('keydown', event => {
      let next;
      if (['ArrowDown','ArrowRight'].includes(event.key)) next=(index+1)%entries.length;
      if (['ArrowUp','ArrowLeft'].includes(event.key)) next=(index-1+entries.length)%entries.length;
      if (next !== undefined) { event.preventDefault(); entries[next].focus(); selectEntry(entries[next].dataset.entry); }
    });
  });

  // Keep the two tours independent. A manual choice is stable until explicitly resumed.
  const slideMs = 5000;
  function tour(zone, items, key, current, select, labels) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'gv-icon-btn tour-toggle';
    toggle.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="1"/><path d="M15 13h3v14h-3zm7 0h3v14h-3z"/><path d="M15 12v16l13-8z"/></svg>';
    zone.prepend(toggle);
    zone.classList.add('has-tour');
    const circle = toggle.querySelector('circle');
    const descriptions = zone.querySelector('.op-scenarios');
    let visible = false;
    let manual = false;
    let readingLink = false;
    let timer;
    let ring;

    function sync() {
      const copy = root.lang === 'es' ? labels.es : window.GV_COPY[root.lang][labels.key];
      toggle.title = copy[manual ? 1 : 0];
      toggle.setAttribute('aria-label', toggle.title);
      toggle.dataset.state = manual ? 'paused' : 'playing';
      toggle.hidden = reduced.matches || paused;
      const running = visible && !manual && !readingLink && root.dataset.motion === 'playing';
      descriptions?.setAttribute('aria-live', running ? 'off' : 'polite');
      if (!running) {
        clearTimeout(timer);
        timer = undefined;
        ring?.cancel();
        return;
      }
      if (timer !== undefined) return;
      ring?.cancel();
      ring = circle.animate([{strokeDashoffset:1},{strokeDashoffset:0}], slideMs);
      timer = setTimeout(() => {
        timer = undefined;
        const index = items.findIndex(item => item.dataset[key] === current());
        select(items[(index + 1) % items.length].dataset[key]);
        sync();
      }, slideMs);
    }
    function hold(event) {
      if (toggle.contains(event.target) || manual) return;
      manual = true;
      sync();
    }
    zone.querySelectorAll('a').forEach(link => {
      link.addEventListener('pointerenter', () => { readingLink = true; sync(); });
      link.addEventListener('pointerleave', () => { readingLink = false; sync(); });
    });
    zone.addEventListener('focusin', hold);
    zone.addEventListener('click', hold, true);
    toggle.addEventListener('click', () => { manual = !manual; sync(); });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .4;
      sync();
    }, {threshold:.4});
    watch.observe(zone);
    motionListeners.push(sync);
    sync();
  }
  const explorer = document.querySelector('.service-explorer');
  tour(explorer, tabs, 'service', () => explorer.dataset.active, selectService, {
    key:'serviceTour', es:['Pausar recorrido de servicios','Reanudar recorrido de servicios']
  });
  tour(operation, entries, 'entry', () => operation.dataset.entry, selectEntry, {
    key:'exampleTour', es:['Pausar ejemplos de automatización','Reanudar ejemplos de automatización']
  });
})();
