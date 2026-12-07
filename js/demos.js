// Small browser simulations shared by the three project pages.
const demo = document.querySelector('[data-demo]');

if (demo) {
  const reading = demo.querySelector('#reading');
  const number = id => Number(document.getElementById(id).value);

  function showLogic() {
    const gate = document.querySelector('#operation').value;
    const a = document.querySelector('#a').checked;
    const bInput = document.querySelector('#b');
    const b = bInput.checked;
    bInput.disabled = gate === 'NOT';

    const result = {
      OR: a || b,
      AND: a && b,
      XOR: a !== b,
      NOT: !a
    }[gate];
    const inputs = gate === 'NOT'
      ? `A = ${Number(a)}`
      : `A = ${Number(a)}, B = ${Number(b)}`;
    const state = result ? 'ON' : 'OFF';
    reading.textContent = `${inputs} → LED ${state} · Output ${Number(result)}`;
    reading.classList.toggle('on', result);
  }

  function showClassifier() {
    const dark = number('dark');
    const bright = number('bright');
    const sample = number('sample');
    const darkDistance = Math.abs(sample - dark);
    const brightDistance = Math.abs(sample - bright);

    let prediction;
    if (darkDistance === brightDistance) prediction = 'Equal distance: no closer group';
    else if (darkDistance < brightDistance) prediction = 'Closer to the dark example';
    else prediction = 'Closer to the bright example';

    reading.textContent = `Sample ${sample} · Distance to dark ${darkDistance} · Distance to bright ${brightDistance} → ${prediction}`;
    reading.classList.remove('on');
  }

  function showSensor() {
    const tape = number('tape');
    const floor = number('floor');
    const sensor = number('sensor');
    const midpoint = (tape + floor) / 2;

    if (tape === floor) {
      reading.textContent = `Tape ${tape} · Floor ${floor} · Threshold ${midpoint} · Calibration error: tape and floor readings must differ.`;
      reading.classList.remove('on');
      return;
    }

    const tapeDistance = Math.abs(sensor - tape);
    const floorDistance = Math.abs(sensor - floor);
    let result;
    if (sensor === midpoint) result = 'Exactly on the threshold';
    else if (tapeDistance === floorDistance) result = 'Equal distance from tape and floor';
    else result = tapeDistance < floorDistance ? 'Closer to tape' : 'Closer to floor';

    reading.textContent = `Tape ${tape} · Floor ${floor} · Sensor ${sensor} · Midpoint threshold ${midpoint} · Distance to tape ${tapeDistance} · Distance to floor ${floorDistance} → ${result}`;
    reading.classList.toggle('on', result === 'Closer to tape');
  }

  const render = {
    logic: showLogic,
    ai: showClassifier,
    robot: showSensor
  }[demo.dataset.demo];

  if (render && reading) {
    demo.addEventListener('input', render);
    demo.addEventListener('change', render);
    render();
  }
}
