(function () {
  'use strict';

  const viewport = document.querySelector('#workshop-viewport');
  const marker = document.querySelector('#robot-marker');
  const toast = document.querySelector('#map-toast');
  const offTape = document.querySelector('#off-tape-message');
  const positionReadout = document.querySelector('#position-readout');
  const autopilotButton = document.querySelector('#autopilot');
  const visited = new Set();
  const route = [
    { x: 126, y: 436, name: 'start bay' },
    { x: 126, y: 352 }, { x: 151, y: 328, stop: 'judo', name: 'judo mat' },
    { x: 255, y: 328 }, { x: 280, y: 302 }, { x: 280, y: 205, stop: 'circuit', name: 'circuit desk' },
    { x: 306, y: 180 }, { x: 456, y: 180 }, { x: 481, y: 155 },
    { x: 481, y: 111, stop: 'classroom', name: 'Lankaran classroom' },
    { x: 507, y: 86 }, { x: 649, y: 86 }, { x: 675, y: 112 },
    { x: 675, y: 238, stop: 'robotics', name: 'robotics lab' },
    { x: 649, y: 264 }, { x: 544, y: 264 }, { x: 518, y: 290 }, { x: 518, y: 375 },
    { x: 544, y: 401 }, { x: 651, y: 401, name: 'return lane' }
  ];
  const stops = {
    judo: { x: 151, y: 328, dialog: '#stop-judo', routeIndex: 2 },
    circuit: { x: 280, y: 205, dialog: '#stop-circuit', routeIndex: 5 },
    classroom: { x: 481, y: 111, dialog: '#stop-classroom', routeIndex: 8 },
    robotics: { x: 675, y: 238, dialog: '#stop-robotics', routeIndex: 13 }
  };
  const directionAngle = { up: -90, right: 0, down: 90, left: 180 };
  const pressed = new Set();
  const speed = 3.2;
  let position = { x: 126, y: 436 };
  let facing = 'up';
  let frame = 0;
  let offTapeJokeShown = false;
  let autopilot = false;
  let autopilotIndex = 0;
  let toastTimer;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function renderRobot() {
    marker.setAttribute('transform', `translate(${position.x} ${position.y}) rotate(${directionAngle[facing]})`);
    positionReadout.textContent = `Position: ${nearestRoutePoint().name || 'workshop route'}`;
  }

  function distanceToSegment(point, start, end) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const projection = lengthSquared ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared)) : 0;
    const x = start.x + projection * dx;
    const y = start.y + projection * dy;
    return Math.hypot(point.x - x, point.y - y);
  }

  function nearestRoutePoint() {
    let nearest = route[0];
    let best = Infinity;
    route.forEach(point => {
      const distance = Math.hypot(position.x - point.x, position.y - point.y);
      if (distance < best) { best = distance; nearest = point; }
    });
    return nearest;
  }

  function onTape(x = position.x, y = position.y) {
    const point = { x, y };
    for (let i = 1; i < route.length; i += 1) {
      if (distanceToSegment(point, route[i - 1], route[i]) < 22) return true;
    }
    return false;
  }

  function updateStopsAndVisit() {
    for (const [name, stop] of Object.entries(stops)) {
      const close = Math.hypot(position.x - stop.x, position.y - stop.y) < 25;
      if (close && !visited.has(name)) arrive(name);
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 3600);
  }

  function arrive(name) {
    visited.add(name);
    const markerStop = document.querySelector(`[data-stop="${name}"]`);
    markerStop?.classList.add('visited');
    document.querySelector(`[data-visited="${name}"]`)?.classList.add('visited');
    const dialog = document.querySelector(stops[name].dialog);
    dialog.hidden = false;
    dialog.classList.add('arrive');
    dialog.querySelector('[data-close]')?.focus();
    if (name === 'judo') {
      marker.classList.add('bow');
      window.setTimeout(() => marker.classList.remove('bow'), reducedMotion.matches ? 0 : 850);
    }
    if (visited.size === 4) document.querySelector('#ending-card').hidden = false;
    showToast(`${name === 'judo' ? 'Judo mat' : name === 'circuit' ? 'Circuit desk' : name === 'classroom' ? 'Lankaran classroom' : 'Robotics lab'} visited.`);
    pauseAutopilot();
  }

  function closeStop(dialog) {
    dialog.hidden = true;
    dialog.classList.remove('arrive');
    if (autopilot) runAutopilot();
    else viewport.focus({ preventScroll: true });
  }

  document.querySelectorAll('.stop-dialog [data-close]').forEach(button => {
    button.addEventListener('click', () => closeStop(button.closest('.stop-dialog')));
  });

  document.querySelectorAll('[data-drive]').forEach(button => {
    const dir = button.dataset.drive;
    button.addEventListener('pointerdown', event => { event.preventDefault(); pressed.add(dir); button.setPointerCapture?.(event.pointerId); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave'].forEach(type => button.addEventListener(type, () => pressed.delete(dir)));
  });

  function keyboardDirection(key) {
    const normalized = key.toLowerCase();
    return ({ arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' })[normalized];
  }

  document.addEventListener('keydown', event => {
    const direction = keyboardDirection(event.key);
    if (!direction || event.repeat) return;
    if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    pressed.add(direction);
    if (autopilot) pauseAutopilot();
  });
  document.addEventListener('keyup', event => {
    const direction = keyboardDirection(event.key);
    if (direction) pressed.delete(direction);
  });
  window.addEventListener('blur', () => pressed.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) pressed.clear(); });

  function updatePosition() {
    if (pressed.size === 0) return;
    let dx = 0;
    let dy = 0;
    if (pressed.has('left')) dx -= 1;
    if (pressed.has('right')) dx += 1;
    if (pressed.has('up')) dy -= 1;
    if (pressed.has('down')) dy += 1;
    const magnitude = Math.hypot(dx, dy) || 1;
    dx = (dx / magnitude) * speed;
    dy = (dy / magnitude) * speed;
    position.x = Math.max(20, Math.min(780, position.x + dx));
    position.y = Math.max(20, Math.min(500, position.y + dy));
    if (Math.abs(dx) > Math.abs(dy)) facing = dx > 0 ? 'right' : 'left';
    else if (dy !== 0) facing = dy > 0 ? 'down' : 'up';
    renderRobot();
    updateStopsAndVisit();
    if (!onTape() && !offTapeJokeShown) {
      offTapeJokeShown = true;
      offTape.hidden = false;
    }
  }

  function animate() {
    updatePosition();
    frame = requestAnimationFrame(animate);
  }

  document.querySelector('#back-to-tape').addEventListener('click', () => {
    const nearest = nearestRoutePoint();
    position = { x: nearest.x, y: nearest.y };
    offTape.hidden = true;
    renderRobot();
    viewport.focus({ preventScroll: true });
  });

  function pauseAutopilot() {
    autopilot = false;
    autopilotButton.textContent = 'Autopilot';
    pressed.clear();
  }

  function driveToward(target, next) {
    const dx = target.x - position.x;
    const dy = target.y - position.y;
    const distance = Math.hypot(dx, dy);
    if (distance < (reducedMotion.matches ? 8 : 13)) {
      position = { x: target.x, y: target.y };
      renderRobot();
      if (target.stop) {
        autopilotIndex = Math.max(autopilotIndex, route.indexOf(target));
        arrive(target.stop);
        return;
      }
      next();
      return;
    }
    position.x += (dx / distance) * (reducedMotion.matches ? 9 : 3.2);
    position.y += (dy / distance) * (reducedMotion.matches ? 9 : 3.2);
    facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    renderRobot();
    requestAnimationFrame(() => driveToward(target, next));
  }

  function runAutopilot() {
    if (!autopilot) return;
    let nextIndex = -1;
    for (let i = 0; i < route.length; i += 1) {
      if (route[i].stop && !visited.has(route[i].stop)) { nextIndex = i; break; }
    }
    if (nextIndex === -1) { pauseAutopilot(); return; }
    const target = route[nextIndex];
    driveToward(target, () => {
      if (autopilot) runAutopilot();
    });
  }

  autopilotButton.addEventListener('click', () => {
    if (autopilot) { pauseAutopilot(); showToast('Manual steering is back.'); return; }
    autopilot = true;
    autopilotButton.textContent = 'Take control';
    showToast('Autopilot is following the tape. You can take control any time.');
    runAutopilot();
  });

  document.querySelector('#mini-switch-a').addEventListener('click', event => updateMiniSwitch(event.currentTarget, 'A'));
  document.querySelector('#mini-switch-b').addEventListener('click', event => updateMiniSwitch(event.currentTarget, 'B'));
  const miniSwitches = { A: false, B: false };
  function updateMiniSwitch(button, name) {
    miniSwitches[name] = !miniSwitches[name];
    button.setAttribute('aria-pressed', String(miniSwitches[name]));
    button.textContent = `Switch ${name} · ${miniSwitches[name] ? 'ON' : 'OFF'}`;
    const output = miniSwitches.A || miniSwitches.B;
    document.querySelector('#mini-led').textContent = `LED ${output ? 'ON' : 'OFF'}`;
    document.querySelector('#mini-led').classList.toggle('on', output);
  }

  document.querySelector('#open-laptop').addEventListener('click', event => {
    document.querySelector('#laptop-reveal').hidden = false;
    document.querySelector('#screen-status').textContent = 'The laptop screen is on. The lesson materials are ready.';
    event.currentTarget.disabled = true;
  });

  const lapRobot = document.querySelector('#lap-robot');
  const lapStatus = document.querySelector('#lap-status');
  let lapRunning = false;
  document.querySelector('#run-lap').addEventListener('click', async event => {
    if (lapRunning) return;
    lapRunning = true;
    event.currentTarget.disabled = true;
    lapRobot.classList.add('lap-running');
    lapStatus.textContent = 'Robot is following the rectangular tape…';
    await new Promise(resolve => window.setTimeout(resolve, reducedMotion.matches ? 0 : 2100));
    lapRobot.classList.remove('lap-running');
    lapStatus.textContent = 'Lap complete! The robot returned to its starting point.';
    event.currentTarget.disabled = false;
    lapRunning = false;
  });

  document.querySelector('#drive-again').addEventListener('click', () => {
    visited.clear();
    document.querySelectorAll('[data-stop]').forEach(stop => stop.classList.remove('visited'));
    document.querySelectorAll('[data-visited]').forEach(item => item.classList.remove('visited'));
    document.querySelectorAll('.stop-dialog').forEach(dialog => { dialog.hidden = true; dialog.classList.remove('arrive'); });
    document.querySelector('#ending-card').hidden = true;
    offTape.hidden = true;
    offTapeJokeShown = false;
    autopilotIndex = 0;
    position = { x: 126, y: 436 };
    facing = 'up';
    renderRobot();
    viewport.focus({ preventScroll: true });
  });

  renderRobot();
  animate();
})();
