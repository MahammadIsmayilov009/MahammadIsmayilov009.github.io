(() => {
  const scene = document.querySelector('#street-scene');
  const character = document.querySelector('#street-character');
  const panel = document.querySelector('#place-panel');
  const content = document.querySelector('#place-content');
  const status = document.querySelector('#street-status');
  const buttons = [...document.querySelectorAll('[data-place]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activePlace = null;
  let travelTimer = 0;
  let lapToken = 0;

  // Keep the replaceable classroom photo path in one easy-to-find constant.
  const CLASSROOM_PHOTO = 'assets/class.webp';
  const stories = {
    ada: { title: 'ADA University', html: `<div class="place-layout"><div><p>I’m Mahammad Ismayilov, an Electrical Engineering student at ADA University in Baku. In SITE 1101, I worked with my team on logic gates, a school outreach lesson, and a tape-following robot.</p></div><img class="place-photo profile-photo" src="assets/profile.webp" alt="Portrait of Mahammad Ismayilov"></div>` },
    judo: {
      title: 'Judo Club',
      heading: 'My judo background',
      html: `<div class="place-layout">
        <p>I started training at six and practiced judo for five years. I competed in Baku and at national championships. These days, I run and go to the gym.</p>
        <div class="judo-illustration" role="img" aria-label="Illustrated green tatami training area with a red border on a wooden dojo floor">
          <div class="tatami-floor"></div>
        </div>
      </div>`
    },
    robotics: { title: 'Robotics Lab', html: `<p>Watch the EV3 robot follow a rectangular black tape route. The blue sensor at the front is the part that reads the tape.</p><span class="simulation-label">Animation · simulation</span><div class="robot-sim"><svg viewBox="0 0 600 300" role="img" aria-label="Top-down EV3 robot simulation following one lap around a rectangular black tape route"><defs><pattern id="robot-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#d2dbe0" stroke-width="1"/></pattern></defs><rect class="sim-floor" width="600" height="300"/><rect class="sim-grid" width="600" height="300"/><path class="tape" d="M125 70 H475 V230 H125 Z"/><path class="tape-inner" d="M125 70 H475 V230 H125 Z"/><g id="robot-unit" class="robot-unit"><rect class="robot-wheels" x="-28" y="-17" width="56" height="34" rx="8"/><rect class="robot-shell" x="-22" y="-22" width="44" height="44" rx="7"/><rect class="robot-brick" x="-12" y="-13" width="24" height="25" rx="4"/><text x="0" y="4" text-anchor="middle" fill="white" font-size="10" font-weight="800">EV3</text><path class="sensor-beam" d="M0 -21 V-35"/><rect class="sensor-front" x="-9" y="-39" width="18" height="9" rx="3"/><animateMotion id="lap-motion" dur="10s" begin="indefinite" fill="freeze" rotate="auto" path="M125 70 H475 V230 H125 Z"/></g><text x="125" y="53" fill="#253746" font-size="12" font-weight="700">START · front sensor points forward</text></svg><div class="sim-legend"><span>■ Black tape route</span><span>▰ Blue front sensor</span></div><div class="robot-sim-actions"><button class="replay-lap" type="button" id="replay-lap">Replay lap</button><p id="lap-status" role="status" aria-live="polite">Ready for one lap.</p></div></div><h3>My part in the lab</h3><div class="place-layout"><div><p>I recorded our robot tests and explained how we calibrated the color sensor to distinguish the tape from the floor. The complex route gave inconsistent results, so our team focused on the rectangle.</p><a class="place-link" href="robot.html">See the real project and team video →</a></div><img class="place-photo" src="assets/robot.webp" alt="Our LEGO Mindstorms EV3 robot used in tape-following tests"></div>` },
    logic: { title: 'Logic Gates Lab', html: `<p>Can you light the lamp?</p><div class="logic-demo" aria-label="Try two switches connected to a lamp"><div class="switches"><button class="logic-switch" type="button" data-switch="A" aria-pressed="false" aria-label="Switch A, OFF">A<small>OFF</small></button><button class="logic-switch" type="button" data-switch="B" aria-pressed="false" aria-label="Switch B, OFF">B<small>OFF</small></button></div><div class="lamp" id="lamp" role="img" aria-label="Lamp is off"><span class="lamp-bulb"></span><span id="lamp-label">LAMP OFF</span></div><p class="lamp-state" id="lamp-state" role="status" aria-live="polite">The lamp is off. Try either switch.</p></div><p id="or-explanation" hidden>You just used an OR gate. The lamp turns on when A, B, or both are on. It turns off when both are off.</p><div id="logic-contribution" hidden><div class="place-layout"><div><p>I built and explained the OR gate for Team 36. In our demonstration, I showed how each input button controls the LED.</p><a class="place-link" href="logic.html">Explore the Logic Gates project →</a></div><img class="place-photo" src="assets/logic.webp" alt="Breadboard OR gate I built and explained for Team 36"></div></div>` },
    school: { title: 'Rashid Dadashov School', html: `<div class="school-story"><img class="place-photo classroom-photo" src="${CLASSROOM_PHOTO}" alt="Our team teaching an Hour of AI lesson in a classroom in Sutamurdov, Lankaran"><p class="place-caption">Our Hour of AI lesson in Sutamurdov, Lankaran</p><p>We taught a one-hour AI lesson at Rashid Dadashov School. I managed the teaching materials. The classroom had no projector, so we used our own laptops to show the lesson.</p><a class="place-link" href="https://www.youtube.com/watch?v=x-3-xO95mcQ" target="_blank" rel="noopener">Watch our school visit ↗</a></div>` }
  };

  function openPlace(place, sourceButton) {
    const story = stories[place];
    if (!story) return;
    window.clearTimeout(travelTimer);
    activePlace = place;
    const building = document.querySelector(`.street-building[data-place="${place}"]`);
    const sceneBox = scene.getBoundingClientRect();
    const buildingBox = building.getBoundingClientRect();
    const characterBox = character.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((buildingBox.left + buildingBox.width / 2 - sceneBox.left) / sceneBox.width) * 100));
    character.style.setProperty('--character-x', `${x}%`);
    character.classList.add('walking');
    status.textContent = `Mahammad is walking to ${story.title}.`;
    panel.hidden = true;
    content.innerHTML = `<h2 id="place-title" tabindex="-1">${story.heading || story.title}</h2>${story.html}`;
    const travelDuration = reducedMotion ? 0 : Math.max(350, Math.min(950, Math.abs(buildingBox.left - characterBox.left) * 1.3));
    travelTimer = window.setTimeout(() => {
      character.classList.remove('walking');
      status.textContent = `Mahammad is at ${story.title}.`;
      panel.hidden = false;
      panel.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      document.querySelector('#place-title')?.focus({ preventScroll: true });
      if (place === 'robotics') startLap();
      if (place === 'logic') setupLogic();
    }, travelDuration);
  }

  function setupLogic() {
    const switches = [...content.querySelectorAll('[data-switch]')];
    const lamp = content.querySelector('#lamp');
    const label = content.querySelector('#lamp-label');
    const state = content.querySelector('#lamp-state');
    const explanation = content.querySelector('#or-explanation');
    const contribution = content.querySelector('#logic-contribution');
    let triedOn = false;
    switches.forEach(button => button.addEventListener('click', () => {
      const next = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(next));
      button.querySelector('small').textContent = next ? 'ON' : 'OFF';
      button.setAttribute('aria-label', `Switch ${button.dataset.switch}, ${next ? 'ON' : 'OFF'}`);
      const [a, b] = switches.map(item => item.getAttribute('aria-pressed') === 'true');
      const on = a || b;
      lamp.classList.toggle('on', on);
      label.textContent = `LAMP ${on ? 'ON' : 'OFF'}`;
      lamp.setAttribute('aria-label', `Lamp is ${on ? 'on' : 'off'}`);
      triedOn ||= on;
      state.textContent = on ? `The lamp is on. ${a && b ? 'Both switches are on.' : `Switch ${a ? 'A' : 'B'} lights it.`} Try the other switch too.` : 'The lamp is off. Switch A or B can turn it on.';
      if (triedOn) { explanation.hidden = false; contribution.hidden = false; }
    }));
  }

  function startLap() {
    const motion = content.querySelector('#lap-motion');
    const statusEl = content.querySelector('#lap-status');
    const robot = content.querySelector('#robot-unit');
    if (!motion || !statusEl || !robot) return;
    const token = ++lapToken;
    // Replacing the animation node reliably restarts SVG motion in all browsers.
    const fresh = motion.cloneNode(true);
    motion.replaceWith(fresh);
    fresh.addEventListener('beginEvent', () => { statusEl.textContent = 'Robot is following the tape…'; }, { once: true });
    fresh.addEventListener('endEvent', () => { if (token === lapToken) statusEl.textContent = 'One lap complete.'; }, { once: true });
    if (reducedMotion) { statusEl.textContent = 'Simulation ready. Press Replay lap to move the robot.'; return; }
    fresh.beginElement();
    statusEl.textContent = 'Robot is following the tape…';
    window.setTimeout(() => { if (token === lapToken && activePlace === 'robotics') statusEl.textContent = 'One lap complete.'; }, 10100);
  }

  buttons.forEach(button => button.addEventListener('click', () => openPlace(button.dataset.place, button)));
  document.querySelector('#back-to-street').addEventListener('click', () => {
    window.clearTimeout(travelTimer);
    ++lapToken;
    panel.hidden = true;
    activePlace = null;
    character.classList.remove('walking');
    status.textContent = 'Mahammad is outside. Choose any place.';
    const building = document.querySelector(`.street-building[data-place="${character.dataset.place || 'ada'}"]`);
    // Stay beside the location just visited; visitors can choose any other door next.
    const x = { ada: 12, judo: 31, robotics: 50, logic: 69, school: 88 }[lastPlace] || 12;
    character.style.setProperty('--character-x', `${x}%`);
    document.querySelector(`.street-building[data-place="${lastPlace || 'ada'}"]`)?.focus({ preventScroll: true });
  });
  let lastPlace = null;
  const originalOpen = openPlace;
  // Remember the selected stop for a natural return to the same building.
  buttons.forEach(button => button.addEventListener('click', () => { lastPlace = button.dataset.place; }, { capture: true }));
  content.addEventListener('click', event => { if (event.target.closest('#replay-lap')) startLap(); });
})();
