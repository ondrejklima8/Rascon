'use strict';

// Each elevation is a complete static drawing. Animate its parts once, in reading order.
(() => {
  const strip = document.querySelector('.stats');
  if (!strip || !window.IntersectionObserver || !motionPreference.autoplay) return;

  const items = [...strip.children];
  const mobile = matchMedia('(max-width:720px)');
  const hover = matchMedia('(hover:hover) and (pointer:fine) and (min-width:721px)');
  const step = 540; // The dimension line crosses one bay in milliseconds.
  const finalFloor = 1320;
  const pinHits = [1190, 1400, 1610];
  const clamp = x => Math.max(0, Math.min(1, x));
  const stop = x => 1 - (1 - x) ** 3;
  const smooth = x => x * x * (3 - 2 * x);
  const opacity = (el, x) => { el.style.opacity = x; };
  const transform = (el, value) => el.setAttribute('transform', value);
  const move = (el, x, y) => transform(el, `translate(${x} ${y})`);
  const scale = (el, x, y, sx, sy) =>
    transform(el, `translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})`);

  // A single clock keeps the hoist, the last slab and the counter in sync.
  // Tracks stop writing as soon as their own last frame is reached.
  function timeline() {
    const tracks = [];
    function add(start, duration, paint) {
      tracks.push({start, duration, paint, last: -1});
    }
    function render(time) {
      let running = false;
      for (const track of tracks) {
        const u = clamp((time - track.start) / track.duration);
        if (u < 1) running = true;
        if (track.last === u) continue;
        track.last = u;
        track.paint(u);
      }
      return running;
    }
    return {add, render};
  }

  function trace(path, at, duration, add) {
    const length = path.getTotalLength() + 1;
    add(at, duration, u => {
      if (u === 1) {
        path.removeAttribute('stroke-dasharray');
        path.removeAttribute('stroke-dashoffset');
        path.removeAttribute('fill-opacity');
        return;
      }
      path.setAttribute('stroke-dasharray', length);
      path.setAttribute('stroke-dashoffset', length * (1 - u));
      if (path.hasAttribute('fill')) path.setAttribute('fill-opacity', smooth(clamp((u - .55) / .45)));
    });
  }

  function build(svg, add) {
    trace(svg.querySelector('.dimension'), 0, step, add);
    trace(svg.querySelector('.ground'), 70, step, add);
    const ruler = svg.querySelector('.ruler');
    add(0, step, u => { ruler.style.clipPath = `inset(0 ${100 * (1 - u)}% 0 0)`; });
    svg.querySelectorAll('.notch').forEach((tick, i) => {
      add(i * step, 120, u => {
        opacity(tick, stop(u));
        move(tick, 0, -4 * (1 - stop(u)));
      });
    });
    const guides = svg.querySelector('.guides');
    add(180, 490, u => opacity(guides, .52 * smooth(u)));
    for (const group of svg.querySelectorAll('[data-ink]')) {
      const [start, duration] = group.dataset.ink.split(' ').map(Number);
      add(start, 90, u => opacity(group, u));
      for (const path of group.querySelectorAll('path')) trace(path, start, duration, add);
    }
    svg.querySelectorAll('.sapling').forEach((tree, i) => {
      add(390 + 105 * i, 435, u => scale(tree, +tree.dataset.x, 98, 1, stop(u)));
    });
  }

  function sheen(svg, add, at, distance) {
    const glint = svg.querySelector('.glint');
    add(at, 560, u => {
      opacity(glint, .89 * Math.sin(Math.PI * u));
      move(glint, distance * u, 0);
    });
  }

  function storefront(svg, add, replay) {
    const awning = svg.querySelector('.awning');
    const light = svg.querySelector('.streetlight');
    const doorway = svg.querySelector('.doorway');
    const doors = [...svg.querySelectorAll('.door')];
    const at = replay ? 0 : 550;
    add(at, 465, u => {
      const extension = replay ? 1 - .34 * Math.sin(Math.PI * u) ** 2 : stop(u);
      scale(awning, 138, 44, 1, extension);
    });
    add(at + 335, 820, u => {
      const opening = .37 * Math.sin(Math.PI * u) ** 2;
      opacity(doorway, opening * 1.8);
      doors.forEach((door, i) => scale(door, i ? 159 : 115, 66, 1 - opening, 1));
    });
    add(at + 175, 1040, u => opacity(light, smooth(clamp(u * 5)) * smooth(clamp((1 - u) * 3))));
    sheen(svg, add, at + 375, 221);
  }

  function headquarters(svg, add, replay) {
    const sign = svg.querySelector('.fascia');
    if (!replay) add(580, 415, u => {
      opacity(sign, stop(u));
      move(sign, 0, -19 * (1 - stop(u)));
    });
    sheen(svg, add, replay ? 0 : 983, 142);
  }

  function construction(svg, add, replay) {
    const trolley = svg.querySelector('.trolley');
    const rope = svg.querySelector('.rope');
    const hook = svg.querySelector('.hook');
    const hoist = svg.querySelector('.hoist');
    const slab = svg.querySelector('.slab');
    if (!replay) {
      add(465, 145, u => opacity(trolley, u));
      add(515, 545, u => move(trolley, 47 * (1 - smooth(u)), 0));
      add(1010, 100, u => opacity(slab, u));
    } else {
      add(0, 500, u => move(trolley, 44 * smooth(u), 0));
      add(500, 640, u => move(trolley, 44 * (1 - smooth(u)), 0));
    }
    add(replay ? 0 : 515, replay ? 1170 : 585, u => {
      const angle = 4 * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u);
      transform(hoist, `rotate(${angle} 118 22)`);
    });
    const lower = u => {
      scale(rope, 118, 22, 1, 1 + u * 7 / 9);
      move(hook, 0, 7 * u);
    };
    const arrival = replay ? 1430 : finalFloor;
    add(arrival - 270, 270, u => {
      lower(smooth(u));
      if (!replay) move(slab, 0, -7 * (1 - smooth(u)));
    });
    add(arrival, 315, u => { if (u > 0) lower(1 - smooth(u)); });
  }

  function countries(svg, add, replay) {
    svg.querySelectorAll('.location').forEach((point, i) => {
      const [x, y] = point.dataset.point.split(' ').map(Number);
      const pin = point.querySelector('.pin');
      const ring = point.querySelector('.impact');
      const hit = replay ? 240 + 155 * i : pinHits[i];
      add(hit - 240, 240, u => {
        if (!replay) opacity(pin, stop(u));
        const lift = replay ? 5 * Math.sin(Math.PI * u) ** 2 : 15 * (1 - smooth(u));
        move(pin, 0, -lift);
      });
      add(hit, 265, u => {
        const radius = .14 + .86 * stop(u);
        scale(ring, x, y, radius, radius);
        opacity(ring, u === 0 ? 0 : .86 * (1 - u));
        if (u > 0) transform(pin, `rotate(${2.6 * Math.sin(u * Math.PI * 2) * (1 - u)} ${x} ${y})`);
      });
    });
  }

  // The actual stat stays readable and selectable. Changing digits are decorative.
  function figures(item, i, add) {
    const number = item.querySelector('.tally');
    const label = item.querySelector('span');
    const at = i === 3 ? pinHits[0] : 165;
    add(at, 305, u => {
      opacity(number, stop(u));
      number.style.transform = `translateY(${(1 - stop(u)) * .34}em)`;
    });
    add(at + 65, 275, u => opacity(label, smooth(u)));
    if (i < 2) return;
    const value = number.querySelector('strong');
    const digits = number.querySelector('b');
    const total = Number(value.textContent);
    add(at, (i === 2 ? finalFloor : pinHits[2]) - at, u => {
      const count = i === 2 ? Math.floor(total * (1 - (1 - u) ** 1.65))
        : pinHits.filter(hit => hit <= at + u * (pinHits[2] - at)).length;
      opacity(value, u === 1 ? 1 : 0);
      const text = u === 1 ? '' : String(count);
      if (digits.textContent !== text) digits.textContent = text;
    });
  }

  const details = [storefront, headquarters, construction, countries];
  const starts = new Map();
  const active = new Map();
  let frame = 0;
  function tick(now) {
    frame = 0;
    for (const [item, {sequence, start}] of active) {
      if (!sequence.render(now - start)) {
        active.delete(item);
        item.classList.remove('drawing-in');
      }
    }
    if (active.size) frame = requestAnimationFrame(tick);
  }
  function play(item, sequence, start) {
    active.set(item, {sequence, start});
    if (!frame) frame = requestAnimationFrame(tick);
  }

  const pending = new Map();
  items.forEach((item, i) => {
    const svg = item.querySelector('.elevation');
    const entry = timeline();
    if (motionPreference.gentle) {
      entry.add(0, 320, u => opacity(svg, u));
    } else {
      build(svg, entry.add);
      details[i](svg, entry.add, false);
      figures(item, i, entry.add);
    }
    pending.set(item, entry);
    item.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || !hover.matches || motionPreference.matches ||
          pending.has(item) || active.has(item)) return;
      const accent = timeline();
      details[i](svg, accent.add, true);
      play(item, accent, performance.now());
    });
  });

  // On phones wait until each row actually enters the viewport. The second row
  // follows the first even if both cross the threshold in a single frame.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .32) continue;
      const first = items.indexOf(entry.target);
      const previous = starts.get(items[first - 1]);
      const gap = motionPreference.gentle ? 85 : step;
      const start = Math.max(performance.now(), (previous ?? -Infinity) + gap);
      const row = items.slice(first, first + (mobile.matches ? 2 : 4));
      row.forEach((item, i) => {
        if (!pending.has(item)) return;
        const time = start + i * gap;
        starts.set(item, time);
        play(item, pending.get(item), time);
        pending.delete(item);
      });
      observer.unobserve(entry.target);
    }
  }, {threshold: .32});
  for (const [item, sequence] of pending) {
    item.classList.add('drawing-in');
    sequence.render(0);
  }
  observer.observe(items[0]);
  if (mobile.matches) observer.observe(items[2]);

  function finish() {
    observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    for (const sequence of pending.values()) sequence.render(Infinity);
    for (const {sequence} of active.values()) sequence.render(Infinity);
    items.forEach(item => item.classList.remove('drawing-in'));
    pending.clear();
    active.clear();
  }
  motionPreference.addEventListener('change', finish);
  mobile.addEventListener('change', finish);
})();
