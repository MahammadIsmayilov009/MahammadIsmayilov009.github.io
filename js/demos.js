const demo = document.querySelector('[data-demo]');
const reading = demo.querySelector('output');
const value = id => Number(document.getElementById(id).value);

function showLogic() {
  const gate = document.querySelector('#operation').value;
  const a = document.querySelector('#a').checked;
  const b = document.querySelector('#b').checked;
  document.querySelector('#b').disabled = gate === 'NOT';
  const results = { OR: a || b, AND: a && b, XOR: a !== b, NOT: !a };
  const inputs = gate === 'NOT' ? 'A = ' + Number(a) : 'A = ' + Number(a) + ', B = ' + Number(b);
  reading.textContent = inputs + ' → LED ' + (results[gate] ? 'ON · 1' : 'OFF · 0');
  reading.classList.toggle('on', results[gate]);
}
function showClassifier() {
  const dark = value('dark'), bright = value('bright'), sample = value('sample');
  const darkDistance = Math.abs(sample - dark), brightDistance = Math.abs(sample - bright);
  let prediction = 'Equal distance from both groups';
  if (darkDistance < brightDistance) prediction = 'Dark group';
  if (brightDistance < darkDistance) prediction = 'Bright group';
  reading.textContent = `Examples: ${dark} and ${bright} · Sample: ${sample} → ${prediction}`;
}
function showSensor() {
  const tape = value('tape'), floor = value('floor'), sensor = value('sensor');
  const midpoint = (tape + floor) / 2;
  let surface = 'At the boundary';
  if (tape === floor) surface = 'Choose different tape and floor readings';
  else if (sensor !== midpoint) surface = Math.abs(sensor - tape) < Math.abs(sensor - floor) ? 'Tape' : 'Floor';
  reading.textContent = `Tape ${tape} · Floor ${floor} · Threshold ${midpoint} · Sensor ${sensor} → ${surface}`;
}
const refresh = { logic: showLogic, ai: showClassifier, robot: showSensor }[demo.dataset.demo];
demo.addEventListener('input', refresh);
refresh();
