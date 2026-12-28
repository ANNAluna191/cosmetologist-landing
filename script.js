// Small enhancements: header shadow on scroll and an animated DNA helix in the hero
(function () {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 8) {
      header.style.boxShadow = '0 8px 24px rgba(82, 70, 58, 0.06)';
      header.style.background = 'rgba(247, 243, 238, 0.72)';
    } else {
      header.style.boxShadow = 'none';
      header.style.background = 'rgba(247, 243, 238, 0.55)';
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// DNA model: builds an animated double helix inside #dnaHelix (hero visual card)
(function buildDnaHelix() {
  const group = document.getElementById('dnaHelix');
  if (!group) return;

  const NS = 'http://www.w3.org/2000/svg';
  const cx = 230;
  const top = 78;
  const bottom = 548;
  const amp = 74;
  const turns = 2.3;
  const rungCount = 26;
  const samples = 90;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const make = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  };

  const rungsGroup = make('g', { 'stroke-linecap': 'round' });
  const strandB = make('path', {
    fill: 'none',
    stroke: 'url(#dnaStrandB)',
    'stroke-width': '5',
    'stroke-linecap': 'round',
    opacity: '.85',
  });
  const strandA = make('path', {
    fill: 'none',
    stroke: 'url(#dnaStrandA)',
    'stroke-width': '5.5',
    'stroke-linecap': 'round',
  });
  const nodesGroup = make('g', {});
  group.append(rungsGroup, strandB, strandA, nodesGroup);

  const rungs = [];
  for (let i = 0; i < rungCount; i++) {
    const line = make('line', { stroke: '#6F7F63', 'stroke-width': '2' });
    const nodeA = make('circle', { fill: '#6F7F63' });
    const nodeB = make('circle', { fill: '#B7A99A' });
    rungsGroup.appendChild(line);
    nodesGroup.append(nodeA, nodeB);
    rungs.push({ line, nodeA, nodeB });
  }

  const yAt = (t) => top + (bottom - top) * t;
  // Taper the helix toward the ends so it fades softly into the card.
  const taper = (t) => Math.pow(Math.sin(Math.PI * t), 0.6);

  const render = (phase) => {
    let dA = '';
    let dB = '';
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const ang = t * turns * Math.PI * 2 + phase;
      const a = amp * taper(t);
      const y = yAt(t).toFixed(2);
      dA += `${s ? 'L' : 'M'}${(cx + Math.sin(ang) * a).toFixed(2)} ${y}`;
      dB += `${s ? 'L' : 'M'}${(cx - Math.sin(ang) * a).toFixed(2)} ${y}`;
    }
    strandA.setAttribute('d', dA);
    strandB.setAttribute('d', dB);

    rungs.forEach(({ line, nodeA, nodeB }, i) => {
      const t = (i + 0.5) / rungCount;
      const ang = t * turns * Math.PI * 2 + phase;
      const a = amp * taper(t);
      const y = yAt(t);
      const xA = cx + Math.sin(ang) * a;
      const xB = cx - Math.sin(ang) * a;
      const depth = (Math.cos(ang) + 1) / 2; // 0 = back, 1 = front
      line.setAttribute('x1', xA.toFixed(2));
      line.setAttribute('x2', xB.toFixed(2));
      line.setAttribute('y1', y.toFixed(2));
      line.setAttribute('y2', y.toFixed(2));
      line.setAttribute('opacity', (0.12 + 0.3 * Math.abs(Math.sin(ang))).toFixed(3));
      nodeA.setAttribute('cx', xA.toFixed(2));
      nodeA.setAttribute('cy', y.toFixed(2));
      nodeA.setAttribute('r', (2.6 + 3 * depth).toFixed(2));
      nodeA.setAttribute('opacity', (0.45 + 0.55 * depth).toFixed(3));
      nodeB.setAttribute('cx', xB.toFixed(2));
      nodeB.setAttribute('cy', y.toFixed(2));
      nodeB.setAttribute('r', (2.6 + 3 * (1 - depth)).toFixed(2));
      nodeB.setAttribute('opacity', (0.45 + 0.55 * (1 - depth)).toFixed(3));
    });
  };

  render(0);
  if (prefersReducedMotion) return;

  let visible = true;
  let start = null;
  let rafId = null;

  const tick = (now) => {
    if (start === null) start = now;
    render(((now - start) / 1000) * 0.45);
    rafId = visible ? requestAnimationFrame(tick) : null;
  };

  const svg = group.ownerSVGElement;
  if ('IntersectionObserver' in window && svg) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && rafId === null) rafId = requestAnimationFrame(tick);
    }).observe(svg);
  } else {
    rafId = requestAnimationFrame(tick);
  }
})();
