const completed = new Set();
const inputs = [...document.querySelectorAll('[data-input]')];
const led = document.querySelector('#led');
const progress = document.querySelector('#progress');
const score = document.querySelector('#score');

const challenges = {
  logic: { reward: 'I built and explained the OR gate for Team 36.' },
  ai: {
    answer: 'laptops',
    hint: 'Think about what the team could carry into the classroom.',
    reward: 'I managed the materials for our AI lesson in Lankaran.'
  },
  robot: {
    answer: 'color',
    hint: 'The sensor had to distinguish the tape from the floor.',
    reward: 'I filmed the EV3 tests and explained how we calibrated its color sensor.'
  }
};

function updateProgress() {
  progress.value = completed.size;
  score.textContent = completed.size + ' / 3 unlocked';
}

function showResult(id, success, hint) {
  const feedback = document.querySelector('#' + id + ' .feedback');
  if (success) completed.add(id);
  feedback.textContent = success ? 'Unlocked! ' + challenges[id].reward : hint;
  updateProgress();
}

function activeInputs() {
  return inputs.filter(button => button.getAttribute('aria-pressed') === 'true').length;
}

function updateCircuit() {
  const on = activeInputs() > 0;
  led.textContent = on ? 'LED on · 1' : 'LED off · 0';
  led.classList.toggle('on', on);
  for (const button of inputs) {
    const active = button.getAttribute('aria-pressed') === 'true';
    button.textContent = button.dataset.input + (active ? ' · 1' : ' · 0');
  }
}

for (const button of inputs) {
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!active));
    updateCircuit();
  });
}

document.querySelector('#check').addEventListener('click', () => {
  const count = activeInputs();
  const hint = count === 0 ? 'Both switches are off. Turn one on.' : 'The LED is on. Try leaving just one switch on.';
  showResult('logic', count === 1, hint);
});

for (const button of document.querySelectorAll('[data-choice]')) {
  button.addEventListener('click', () => {
    const station = button.closest('.station');
    const challenge = challenges[station.id];
    const correct = button.dataset.choice === challenge.answer;
    showResult(station.id, correct, challenge.hint);
    if (correct) {
      for (const choice of station.querySelectorAll('button')) choice.disabled = true;
    }
  });
}

document.querySelector('#reset').addEventListener('click', () => {
  completed.clear();
  for (const button of inputs) button.setAttribute('aria-pressed', 'false');
  for (const button of document.querySelectorAll('[data-choice]')) button.disabled = false;
  for (const feedback of document.querySelectorAll('.feedback')) feedback.textContent = '';
  updateCircuit();
  updateProgress();
});
