const completed = new Set();
const inputButtons = [...document.querySelectorAll('[data-input]')];
const led = document.querySelector('#led');
const circuitState = document.querySelector('#circuit-state');
const gateLabel = document.querySelector('#gate-label');
const logicFeedback = document.querySelector('#logic-feedback');
const readingsBody = document.querySelector('#truth-readings');
const progress = document.querySelector('#progress');
const score = document.querySelector('#score');

const gates = ['OR', 'AND', 'XOR'];
const outputs = {
  OR: (a, b) => a || b,
  AND: (a, b) => a && b,
  XOR: (a, b) => a !== b
};
let currentGate = 'OR';
let readings = new Map();
let logicSolved = false;

const challenges = {
  logic: {
    feedback: logicFeedback,
    reward: 'I built and explained the OR gate for Team 36.'
  },
  ai: {
    answer: 'laptops',
    hint: 'Think of something each team member could bring and use at their desk.',
    feedback: document.querySelector('#ai-feedback'),
    reward: 'I managed the teaching materials for our AI lesson.'
  },
  robot: {
    answer: 'color',
    hint: 'Which sensor can detect the difference between the tape and the floor?',
    feedback: document.querySelector('#robot-feedback'),
    reward: 'I recorded the EV3 tests and explained how we calibrated its color sensor.'
  }
};

function isInputOn(button) {
  return button.getAttribute('aria-pressed') === 'true';
}

function updateProgress() {
  if (!progress || !score) return;
  progress.value = completed.size;
  score.textContent = `${completed.size}/3 completed`;
}

function currentInputs() {
  return inputButtons.map(isInputOn);
}

function updateCircuit() {
  if (inputButtons.length !== 2 || !led || !circuitState) return;
  const [a, b] = currentInputs();
  const output = Boolean(outputs[currentGate](a, b));

  inputButtons.forEach((button, index) => {
    const name = index === 0 ? 'A' : 'B';
    const value = isInputOn(button);
    button.textContent = `${name} · ${Number(value)}`;
    button.setAttribute('aria-label', `Switch ${name}, currently ${value ? 'on' : 'off'}`);
  });
  led.textContent = `LED ${output ? 'ON' : 'OFF'} · ${Number(output)}`;
  led.classList.toggle('on', output);
  circuitState.textContent = `Inputs: A = ${Number(a)}, B = ${Number(b)} · Output: ${Number(output)} (LED ${output ? 'ON' : 'OFF'})`;
}

function renderReadings() {
  if (!readingsBody) return;
  readingsBody.replaceChildren();
  if (readings.size === 0) {
    const row = document.createElement('tr');
    row.className = 'empty-reading';
    const cell = document.createElement('td');
    cell.colSpan = 3;
    cell.textContent = 'No readings yet';
    row.append(cell);
    readingsBody.append(row);
    return;
  }

  for (const reading of readings.values()) {
    const row = document.createElement('tr');
    [reading.a, reading.b, reading.output].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = String(Number(value));
      row.append(cell);
    });
    readingsBody.append(row);
  }
}

function recordReading() {
  const [a, b] = currentInputs();
  const key = `${Number(a)}${Number(b)}`;
  if (readings.has(key)) {
    logicFeedback.textContent = `You already recorded A = ${Number(a)}, B = ${Number(b)}. Try a different switch combination.`;
    return;
  }
  readings.set(key, { a, b, output: Boolean(outputs[currentGate](a, b)) });
  renderReadings();
  logicFeedback.textContent = `Reading recorded: A = ${Number(a)}, B = ${Number(b)}.`;
}

function nextGateHint() {
  const hasBothOn = readings.has('11');
  const hasOneOn = readings.has('01') || readings.has('10');
  if (!hasBothOn) return 'Useful next test: turn both A and B on. This can help separate XOR from OR and AND.';
  if (!hasOneOn) return 'Useful next test: turn on exactly one input. This can help separate AND from OR and XOR.';
  return 'Compare your recorded 0, 1, and 2 active-input readings. OR, AND, and XOR respond differently.';
}

function solveLogic() {
  if (logicSolved) return;
  logicSolved = true;
  completed.add('logic');
  logicFeedback.textContent = 'Correct! I built and explained the OR gate for Team 36. In our demonstration, either button could light the LED.';
  document.querySelector('#logic-reveal').hidden = false;
  document.querySelector('#play-again').hidden = false;
  document.querySelector('#gate-guesses').hidden = true;
  updateProgress();
}

function guessGate(guess) {
  if (logicSolved) return;
  if (guess === currentGate) {
    solveLogic();
    return;
  }
  logicFeedback.textContent = `${guess} is not this round’s gate. ${nextGateHint()}`;
}

function startAnotherRound() {
  const otherGates = gates.filter(gate => gate !== currentGate);
  currentGate = otherGates[Math.floor(Math.random() * otherGates.length)];
  readings = new Map();
  gateLabel.textContent = '?';
  gateLabel.setAttribute('aria-label', 'Mystery gate');
  logicFeedback.textContent = `New round ready. The gate is different. ${nextGateHint()}`;
  document.querySelector('#logic-reveal').hidden = true;
  document.querySelector('#play-again').hidden = true;
  document.querySelector('#gate-guesses').hidden = false;
  renderReadings();
  updateCircuit();
}

for (const button of inputButtons) {
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(!isInputOn(button)));
    updateCircuit();
  });
}

document.querySelector('#record-reading')?.addEventListener('click', recordReading);

document.querySelectorAll('[data-gate-guess]').forEach(button => {
  button.addEventListener('click', () => guessGate(button.dataset.gateGuess));
});

document.querySelector('#play-again')?.addEventListener('click', startAnotherRound);

for (const button of document.querySelectorAll('[data-choice]')) {
  button.addEventListener('click', () => {
    const station = button.closest('.station');
    const challenge = challenges[station?.id];
    if (!challenge) return;
    if (button.dataset.choice === challenge.answer) {
      completed.add(station.id);
      challenge.feedback.textContent = `Correct! ${challenge.reward}`;
      updateProgress();
      station.querySelectorAll('[data-choice]').forEach(choice => { choice.disabled = true; });
    } else {
      challenge.feedback.textContent = challenge.hint;
    }
  });
}

document.querySelector('#reset')?.addEventListener('click', () => {
  completed.clear();
  logicSolved = false;
  currentGate = 'OR';
  readings = new Map();
  inputButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
  document.querySelectorAll('[data-choice]').forEach(button => { button.disabled = false; });
  document.querySelectorAll('.feedback').forEach(feedback => { feedback.textContent = ''; });
  document.querySelector('#logic-reveal').hidden = true;
  document.querySelector('#play-again').hidden = true;
  document.querySelector('#gate-guesses').hidden = false;
  gateLabel.textContent = '?';
  gateLabel.setAttribute('aria-label', 'Mystery gate');
  renderReadings();
  updateCircuit();
  updateProgress();
});

renderReadings();
updateCircuit();
updateProgress();
