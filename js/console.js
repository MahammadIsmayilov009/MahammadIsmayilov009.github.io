const destinations = {
  home: 'index.html',
  about: 'about.html',
  projects: 'projects.html',
  street: 'my-street.html',
  follow: 'follow-the-line.html',
  logic: 'logic.html',
  ai: 'ai.html',
  robot: 'robot.html',
  pass: 'about.html#field-pass'
};

const launchButton = document.querySelector('.terminal-launch');
const consolePanel = document.createElement('dialog');
consolePanel.className = 'navigation-console';
consolePanel.setAttribute('aria-labelledby', 'console-title');
consolePanel.innerHTML = `
  <button type="button" class="close" aria-label="Close navigation console">×</button>
  <h2 id="console-title">Navigation console</h2>
  <p>Type a destination, or use “go” or “cd” before it.</p>
  <form>
    <label class="visually-hidden" for="console-command">Destination</label>
    <input id="console-command" name="destination" placeholder="go logic" autocomplete="off" spellcheck="false">
    <button type="submit">Go</button>
  </form>
  <nav class="routes" aria-label="Console shortcuts"></nav>
  <p class="console-response" role="status" aria-live="polite"></p>`;
document.body.append(consolePanel);

const command = consolePanel.querySelector('#console-command');
const response = consolePanel.querySelector('.console-response');
const closeButton = consolePanel.querySelector('.close');
let returnFocusTo = null;

for (const [name, path] of Object.entries(destinations)) {
  const link = document.createElement('a');
  link.textContent = name === 'pass' ? 'Engineering Field Pass' : name;
  link.href = path;
  consolePanel.querySelector('.routes').append(link);
}

function openConsole() {
  if (consolePanel.open) return;
  returnFocusTo = document.activeElement;
  response.textContent = '';
  command.value = '';
  consolePanel.showModal();
  command.focus();
}

function closeConsole() {
  if (consolePanel.open) consolePanel.close();
}

launchButton?.addEventListener('click', openConsole);
closeButton.addEventListener('click', closeConsole);
consolePanel.addEventListener('close', () => {
  if (returnFocusTo instanceof HTMLElement && returnFocusTo.isConnected) {
    returnFocusTo.focus();
  } else {
    launchButton?.focus();
  }
});

document.addEventListener('keydown', event => {
  if (event.key !== '`' || event.ctrlKey || event.altKey || event.metaKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && target.matches('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  if (consolePanel.open) closeConsole();
  else openConsole();
});

consolePanel.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const normalized = command.value.trim().toLowerCase().replace(/\s+/g, ' ');
  const destination = normalized.replace(/^(?:go|cd)\s+/, '');
  if (Object.hasOwn(destinations, destination)) {
    location.assign(destinations[destination]);
    return;
  }
  response.textContent = `Unknown destination. Available destinations: ${Object.keys(destinations).join(', ')}. Try again.`;
  command.focus();
});
