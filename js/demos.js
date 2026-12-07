// Small browser simulations shared by the project pages.
const demo = document.querySelector('[data-demo]');

if (demo) {
  const number = id => Number(document.getElementById(id).value);

  function showLogic() {
    const reading = demo.querySelector('#reading');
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
    const inputs = gate === 'NOT' ? `A = ${Number(a)}` : `A = ${Number(a)}, B = ${Number(b)}`;
    reading.textContent = `${inputs} → LED ${result ? 'ON' : 'OFF'} · Output ${Number(result)}`;
    reading.classList.toggle('on', result);
  }

  function showSensor() {
    const reading = demo.querySelector('#reading');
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

  function setupAlgorithm() {
    const commands = [];
    const sequence = demo.querySelector('#algorithm-sequence');
    const result = demo.querySelector('#algorithm-result');
    const character = demo.querySelector('#algorithm-character');
    const cells = [...demo.querySelectorAll('.algorithm-cell')];
    const commandButtons = [...demo.querySelectorAll('[data-command]')];
    const runButton = demo.querySelector('#algorithm-run');
    const undoButton = demo.querySelector('#algorithm-undo');
    const resetButton = demo.querySelector('#algorithm-reset');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const directionGlyphs = ['➜', '⬇', '⬅', '⬆'];
    const commandLabels = {
      forward: 'Move forward',
      left: 'Turn left',
      right: 'Turn right'
    };
    const start = { x: 0, y: 4, direction: 0 };
    const target = { x: 3, y: 2 };
    let position = { ...start };
    let busy = false;
    let runId = 0;

    function updateBoard() {
      cells.forEach(cell => {
        const [x, y] = cell.dataset.cell.split(',').map(Number);
        const isCurrent = x === position.x && y === position.y;
        cell.classList.toggle('current', isCurrent);
      });
      character.textContent = directionGlyphs[position.direction];
      character.setAttribute('aria-label', `Character facing ${['right', 'down', 'left', 'up'][position.direction]}`);
    }

    function renderSequence() {
      sequence.replaceChildren();
      if (commands.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'sequence-empty';
        empty.textContent = 'No instructions yet. Add a command to begin.';
        sequence.append(empty);
      } else {
        commands.forEach((command, index) => {
          const item = document.createElement('li');
          item.textContent = `${index + 1}. ${commandLabels[command]}`;
          item.dataset.step = String(index + 1);
          sequence.append(item);
        });
      }
      undoButton.disabled = busy || commands.length === 0;
      runButton.disabled = busy || commands.length === 0;
    }

    function setBusy(value) {
      busy = value;
      commandButtons.forEach(button => { button.disabled = value; });
      resetButton.disabled = value;
      renderSequence();
    }

    function waitForStep() {
      return new Promise(resolve => window.setTimeout(resolve, reducedMotion.matches ? 0 : 360));
    }

    commandButtons.forEach(button => button.addEventListener('click', () => {
      if (busy) return;
      commands.push(button.dataset.command);
      result.textContent = `${commands.length} instruction${commands.length === 1 ? '' : 's'} in your program.`;
      renderSequence();
    }));

    undoButton.addEventListener('click', () => {
      if (busy || commands.length === 0) return;
      commands.pop();
      position = { ...start };
      updateBoard();
      result.textContent = commands.length ? 'Last instruction removed.' : 'Last instruction removed. Add a command to begin.';
      renderSequence();
    });

    resetButton.addEventListener('click', () => {
      if (busy) return;
      runId += 1;
      commands.length = 0;
      position = { ...start };
      cells.forEach(cell => cell.classList.remove('visited', 'error-cell'));
      updateBoard();
      result.textContent = 'Program reset. Add instructions, then run your program.';
      renderSequence();
    });

    runButton.addEventListener('click', async () => {
      if (busy || commands.length === 0) return;
      const thisRun = ++runId;
      position = { ...start };
      cells.forEach(cell => cell.classList.remove('visited', 'error-cell'));
      updateBoard();
      setBusy(true);
      result.textContent = 'Running your program…';

      for (let index = 0; index < commands.length; index += 1) {
        await waitForStep();
        if (thisRun !== runId) return;
        const command = commands[index];
        if (command === 'left') position.direction = (position.direction + 3) % 4;
        else if (command === 'right') position.direction = (position.direction + 1) % 4;
        else {
          const delta = [
            { x: 1, y: 0 },
            { x: 0, y: 1 },
            { x: -1, y: 0 },
            { x: 0, y: -1 }
          ][position.direction];
          const next = { x: position.x + delta.x, y: position.y + delta.y };
          if (next.x < 0 || next.x > 4 || next.y < 0 || next.y > 4) {
            const currentCell = demo.querySelector(`[data-cell="${position.x},${position.y}"]`);
            currentCell.classList.add('error-cell');
            result.textContent = `Step ${index + 1} needs fixing: Move forward would take the character outside the grid. Undo or reset your program.`;
            setBusy(false);
            return;
          }
          position.x = next.x;
          position.y = next.y;
        }
        updateBoard();
        demo.querySelector(`[data-cell="${position.x},${position.y}"]`).classList.add('visited');

        if (position.x === target.x && position.y === target.y) {
          result.textContent = `Success! The character reached the target at step ${index + 1}.`;
          setBusy(false);
          return;
        }
      }

      result.textContent = 'Program finished, but the character did not reach the target. Try another sequence.';
      setBusy(false);
    });

    updateBoard();
    renderSequence();
  }

  if (demo.dataset.demo === 'logic') {
    demo.addEventListener('input', showLogic);
    demo.addEventListener('change', showLogic);
    showLogic();
  } else if (demo.dataset.demo === 'robot') {
    demo.addEventListener('input', showSensor);
    demo.addEventListener('change', showSensor);
    showSensor();
  } else if (demo.dataset.demo === 'algorithm') {
    setupAlgorithm();
  }
}
