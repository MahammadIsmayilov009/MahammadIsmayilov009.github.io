const completed = new Set();
const inputButtons = [...document.querySelectorAll('[data-input]')];
const led = document.querySelector('#led');
const circuitState = document.querySelector('#circuit-state');
const logicFeedback = document.querySelector('#logic-feedback');
const progress = document.querySelector('#progress');
const score = document.querySelector('#score');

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

function updateCircuit() {
  if (inputButtons.length !== 2 || !led || !circuitState) return;
  const [a, b] = inputButtons.map(isInputOn);
  const output = a || b;

  inputButtons.forEach((button, index) => {
    const name = index === 0 ? 'A' : 'B';
    const value = isInputOn(button);
    button.textContent = `${name} · ${Number(value)}`;
    button.setAttribute('aria-label', `Switch ${name}, currently ${value ? 'on' : 'off'}`);
  });

  led.textContent = `LED ${output ? 'on' : 'off'} · ${Number(output)}`;
  led.classList.toggle('on', output);
  circuitState.textContent = `Inputs: A = ${Number(a)}, B = ${Number(b)} · Output: ${Number(output)} (LED ${output ? 'on' : 'off'})`;
}

function completeChallenge(id) {
  const challenge = challenges[id];
  if (!challenge) return;
  completed.add(id);
  challenge.feedback.textContent = `Correct! ${challenge.reward}`;
  updateProgress();
}

for (const button of inputButtons) {
  button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(!isInputOn(button)));
    updateCircuit();
  });
}

document.querySelector('#check')?.addEventListener('click', () => {
  const activeCount = inputButtons.filter(isInputOn).length;
  if (activeCount === 1) {
    completeChallenge('logic');
  } else {
    logicFeedback.textContent = activeCount === 0
      ? 'The LED is off. Turn on either A or B, then check again.'
      : 'The LED is on, but both inputs are on. Turn one switch off so exactly one is on.';
  }
});

for (const button of document.querySelectorAll('[data-choice]')) {
  button.addEventListener('click', () => {
    const station = button.closest('.station');
    const challenge = challenges[station?.id];
    if (!challenge) return;

    if (button.dataset.choice === challenge.answer) {
      completeChallenge(station.id);
      station.querySelectorAll('[data-choice]').forEach(choice => { choice.disabled = true; });
    } else {
      challenge.feedback.textContent = challenge.hint;
    }
  });
}

document.querySelector('#reset')?.addEventListener('click', () => {
  completed.clear();
  inputButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
  document.querySelectorAll('[data-choice]').forEach(button => { button.disabled = false; });
  document.querySelectorAll('.feedback').forEach(feedback => { feedback.textContent = ''; });
  updateCircuit();
  updateProgress();
});

updateCircuit();
updateProgress();
