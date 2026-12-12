// Engineering Field Pass activities.
const STORAGE_KEY = 'mahammad-engineering-field-pass-v1';
const GATE_OUTPUTS = {
  OR: (a, b) => a || b,
  AND: (a, b) => a && b,
  XOR: (a, b) => a !== b
};

function evaluateGate(gate, a, b) {
  return gate === 'NOT' ? !a : Boolean(GATE_OUTPUTS[gate]?.(a, b));
}

const stamps = new Set(['circuit', 'classroom', 'robot']);
const workbench = document.querySelector('#semester-workbench');
const workbenchButtons = [...document.querySelectorAll('[data-workbench]')];
const stations = [...document.querySelectorAll('.field-stations .station')];
let activeStation = null;
let earned = loadProgress();
const completed = document.querySelector('#completed-pass');

function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter(stamp => stamps.has(stamp)) : []);
  } catch {
    return new Set();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...earned]));
  } catch {
    // The activities still work if storage is blocked or unavailable.
  }
}

function openStation(name, { focus = true } = {}) {
  if (!stamps.has(name)) return;
  activeStation = name;
  stations.forEach(station => { station.hidden = station.id !== `station-${name}`; });
  if (focus) {
    const heading = document.querySelector(`#${name === 'circuit' ? 'circuit' : name === 'classroom' ? 'classroom' : 'robot'}-title`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
  }
}

function returnToWorkbench(name = activeStation, { focus = true } = {}) {
  stations.forEach(station => { station.hidden = true; });
  activeStation = null;
  if (focus) {
    const button = workbenchButtons.find(item => item.dataset.workbench === name);
    (button || document.querySelector('#workbench-title'))?.focus({ preventScroll: true });
  }
}

function renderPass() {
  const labels = {
    circuit: 'Circuit Builder',
    classroom: 'Classroom Problem Solver',
    robot: 'Robot Calibrator'
  };
  for (const [name, title] of Object.entries(labels)) {
    const stamp = document.querySelector(`#stamp-${name}`);
    const active = earned.has(name);
    stamp.classList.toggle('earned', active);
    stamp.setAttribute('aria-label', `${title} stamp: ${active ? 'earned' : 'not yet earned'}`);
    stamp.querySelector('.stamp-icon').textContent = active ? '✓' : '○';
    document.querySelector(`#${name === 'circuit' ? 'logic' : name}-reveal`).hidden = !active;
    const button = workbenchButtons.find(item => item.dataset.workbench === name);
    button?.classList.toggle('object-complete', active);
    button?.setAttribute('aria-label', active ? `Reopen ${title} challenge and project photo` : `Open the ${title} challenge`);
    const status = document.querySelector(`[data-stamp-status="${name}"]`);
    if (status) status.textContent = active ? 'STAMP EARNED · View photo' : 'Challenge ready';
  }
  document.querySelector('#pass-progress').textContent = `${earned.size} of 3 stamps earned`;
  completed.hidden = earned.size !== 3;
}

function earnStamp(name) {
  if (earned.has(name)) return;
  earned.add(name);
  saveProgress();
  renderPass();
  const stamp = document.querySelector(`#stamp-${name}`);
  stamp.classList.remove('stamp-pop');
  requestAnimationFrame(() => stamp.classList.add('stamp-pop'));
}

workbenchButtons.forEach(button => button.addEventListener('click', () => openStation(button.dataset.workbench)));
document.querySelectorAll('[data-return]').forEach(button => button.addEventListener('click', () => returnToWorkbench(button.dataset.return)));

// Station 1: the OR gate mystery. Each input combination can be recorded once.
const inputSwitches = [...document.querySelectorAll('[data-input]')];
const circuitReadings = new Map();
const led = document.querySelector('#field-led');
const circuitState = document.querySelector('#circuit-state');
const logicFeedback = document.querySelector('#logic-feedback');
const readingsBody = document.querySelector('#truth-readings');
const gateGuessButtons = [...document.querySelectorAll('[data-gate-guess]')];

function inputOn(button) {
  return button.getAttribute('aria-pressed') === 'true';
}

function updateCircuit() {
  const [a, b] = inputSwitches.map(inputOn);
  const isOn = evaluateGate('OR', a, b);
  inputSwitches.forEach((button, index) => {
    const name = index === 0 ? 'A' : 'B';
    button.textContent = `${name} · ${Number(inputOn(button))}`;
    button.setAttribute('aria-label', `Switch ${name}, currently ${inputOn(button) ? 'on' : 'off'}`);
  });
  led.textContent = `LED ${isOn ? 'ON' : 'OFF'}`;
  led.classList.toggle('on', isOn);
  circuitState.textContent = `Inputs: A = ${Number(a)}, B = ${Number(b)} · LED ${isOn ? 'ON' : 'OFF'}`;
}

function renderReadings() {
  readingsBody.replaceChildren();
  if (circuitReadings.size === 0) {
    const row = document.createElement('tr');
    row.className = 'empty-reading';
    const cell = document.createElement('td');
    cell.colSpan = 3;
    cell.textContent = 'No readings yet';
    row.append(cell);
    readingsBody.append(row);
    return;
  }
  for (const reading of circuitReadings.values()) {
    const row = document.createElement('tr');
    for (const value of [Number(reading.a), Number(reading.b), reading.output ? 'ON' : 'OFF']) {
      const cell = document.createElement('td');
      cell.textContent = String(value);
      row.append(cell);
    }
    readingsBody.append(row);
  }
}

inputSwitches.forEach(button => button.addEventListener('click', () => {
  button.setAttribute('aria-pressed', String(!inputOn(button)));
  updateCircuit();
}));

document.querySelector('#record-reading').addEventListener('click', () => {
  const [a, b] = inputSwitches.map(inputOn);
  const key = `${Number(a)}${Number(b)}`;
  if (circuitReadings.has(key)) {
    logicFeedback.textContent = `You already recorded A = ${Number(a)}, B = ${Number(b)}. Try another combination.`;
    return;
  }
  circuitReadings.set(key, { a, b, output: evaluateGate('OR', a, b) });
  renderReadings();
  const allReadingsRecorded = circuitReadings.size === 4;
  gateGuessButtons.forEach(button => { button.disabled = !allReadingsRecorded; });
  logicFeedback.textContent = allReadingsRecorded
    ? 'All four readings recorded. Use them to identify the gate.'
    : 'Reading recorded. Try another input combination.';
});

function gateHint(guess) {
  if (guess === 'XOR') return 'Useful experiment: switch both inputs on. Compare that result with a test where only one input is on.';
  if (guess === 'AND') return 'Useful experiment: switch on just one input. Does that make the LED turn on?';
  return 'Compare your recorded readings for no inputs, one input, and both inputs.';
}

document.querySelectorAll('[data-gate-guess]').forEach(button => button.addEventListener('click', () => {
  if (earned.has('circuit')) return;
  if (circuitReadings.size < 4) {
    logicFeedback.textContent = 'Record all four input combinations before choosing a gate.';
    return;
  }
  if (button.dataset.gateGuess === 'OR') {
    logicFeedback.textContent = 'Correct! The hidden gate is OR.';
    document.querySelector('#gate-guesses').hidden = true;
    earnStamp('circuit');
  } else {
    logicFeedback.textContent = `${button.dataset.gateGuess} is not the gate. ${gateHint(button.dataset.gateGuess)}`;
  }
}));

// Station 2: choose one useful action for each step of the classroom plan.
const plan = new Map();
const classroomFeedback = document.querySelector('#classroom-feedback');
document.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', () => {
  if (earned.has('classroom')) return;
  const step = button.dataset.step;
  const previous = plan.get(step);
  if (previous === button.dataset.plan) {
    plan.delete(step);
    button.setAttribute('aria-pressed', 'false');
  } else {
    document.querySelectorAll(`[data-step="${step}"]`).forEach(card => card.setAttribute('aria-pressed', 'false'));
    plan.set(step, button.dataset.plan);
    button.setAttribute('aria-pressed', 'true');
  }
  classroomFeedback.textContent = 'Choose one action for each step to test your plan.';
  if (plan.size !== 2) return;
  if (plan.get('1') === 'laptops' && plan.get('2') === 'arrange') {
    classroomFeedback.textContent = 'That works: laptops let us show the material, and arranging the students helps everyone see and participate.';
    document.querySelectorAll('[data-plan]').forEach(card => { card.disabled = true; });
    earnStamp('classroom');
  } else if (plan.get('1') !== 'laptops') {
    classroomFeedback.textContent = 'Without opening the lesson on available laptops, students still cannot see the material. Try a way to share the lesson now.';
  } else {
    classroomFeedback.textContent = 'The material is on the laptops, but some students may not be able to see or participate. Try arranging the group.';
  }
}));

// Station 3: test the chosen threshold against known tape and floor samples.
const threshold = document.querySelector('#threshold');
const thresholdValue = document.querySelector('#threshold-value');
const robotFeedback = document.querySelector('#robot-feedback');
const sensorRows = [...document.querySelectorAll('#sensor-track li')];
let runToken = 0;

threshold.addEventListener('input', () => {
  thresholdValue.value = threshold.value;
  thresholdValue.textContent = threshold.value;
});

const runTestButton = document.querySelector('#run-test');
runTestButton.addEventListener('click', async () => {
  if (earned.has('robot')) return;
  const token = ++runToken;
  const cut = Number(threshold.value);
  runTestButton.disabled = true;
  robotFeedback.textContent = 'Testing sensor readings…';
  sensorRows.forEach(row => {
    row.classList.remove('reading-now', 'correct-reading', 'wrong-reading');
    row.querySelector('.reading-result').textContent = 'Waiting';
  });
  const outcomes = [];
  for (const row of sensorRows) {
    if (token !== runToken) return;
    row.classList.add('reading-now');
    await new Promise(resolve => window.setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360));
    if (token !== runToken) return;
    row.classList.remove('reading-now');
    const reading = Number(row.dataset.reading);
    const actual = row.querySelector('.reading-name').textContent.toLowerCase();
    const predicted = reading <= cut ? 'tape' : 'floor';
    const correct = predicted === actual;
    outcomes.push({ reading, actual, predicted, correct });
    row.classList.add(correct ? 'correct-reading' : 'wrong-reading');
    row.querySelector('.reading-result').textContent = `Detected ${predicted} · ${correct ? 'correct' : 'wrong'}`;
    robotFeedback.textContent = `Reading ${reading}: expected ${actual}, detected ${predicted}.`;
  }
  const failed = outcomes.filter(outcome => !outcome.correct);
  if (failed.length === 0) {
    robotFeedback.textContent = `All four readings were classified correctly with threshold ${cut}. Calibration complete!`;
    earnStamp('robot');
  } else {
    const first = failed[0];
    robotFeedback.textContent = `Reading ${first.reading} should be ${first.actual}, but threshold ${cut} classified it as ${first.predicted}. Adjust the slider and try again.`;
    runTestButton.disabled = false;
  }
});

document.querySelector('#reset-pass').addEventListener('click', () => {
  runToken += 1;
  earned = new Set();
  circuitReadings.clear();
  plan.clear();
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
  inputSwitches.forEach(button => button.setAttribute('aria-pressed', 'false'));
  updateCircuit();
  renderReadings();
  logicFeedback.textContent = '';
  document.querySelector('#gate-guesses').hidden = false;
  gateGuessButtons.forEach(button => { button.disabled = true; });
  document.querySelectorAll('[data-plan]').forEach(card => {
    card.disabled = false;
    card.setAttribute('aria-pressed', 'false');
  });
  classroomFeedback.textContent = 'Simulation inspired by our school visit.';
  threshold.value = '50';
  thresholdValue.value = '50';
  thresholdValue.textContent = '50';
  sensorRows.forEach(row => {
    row.classList.remove('reading-now', 'correct-reading', 'wrong-reading');
    row.querySelector('.reading-result').textContent = 'Not tested';
  });
  robotFeedback.textContent = 'Simulation inspired by my EV3 sensor calibration work.';
  document.querySelector('#run-test').disabled = false;
  document.querySelectorAll('.stamp').forEach(stamp => stamp.classList.remove('stamp-pop'));
  returnToWorkbench(activeStation || 'circuit', { focus: false });
  renderPass();
  document.querySelector('#workbench-title').focus({ preventScroll: true });
});

document.querySelector('#print-pass').addEventListener('click', () => window.print());

updateCircuit();
renderReadings();
renderPass();
