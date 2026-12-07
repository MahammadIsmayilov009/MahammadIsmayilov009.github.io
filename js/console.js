const destinations = {
  home: 'index.html', about: 'about.html', projects: 'projects.html',
  logic: 'logic.html', ai: 'ai.html', robot: 'robot.html'
};

const consolePanel = document.createElement('dialog');
consolePanel.setAttribute('aria-labelledby', 'console-title');
consolePanel.innerHTML = `
  <button type="button" class="close" aria-label="Close console">×</button>
  <h2 id="console-title">Navigation console</h2>
  <p>Enter a destination or choose a shortcut.</p>
  <form><input aria-label="Destination" placeholder="go logic" autocomplete="off" autofocus>
    <button type="submit">Go</button></form>
  <nav class="routes" aria-label="Console shortcuts"></nav>
  <p role="status"></p>`;
document.body.append(consolePanel);
const command = consolePanel.querySelector('input');
const response = consolePanel.querySelector('[role=status]');
for (const [name, path] of Object.entries(destinations)) {
  const link = document.createElement('a');
  link.textContent = name;
  link.href = path;
  consolePanel.querySelector('.routes').append(link);
}
function openConsole() {
  response.textContent = '';
  command.value = '';
  consolePanel.showModal();
  command.focus();
}
document.querySelector('.terminal-launch').addEventListener('click', openConsole);
consolePanel.querySelector('.close').addEventListener('click', () => consolePanel.close());
document.addEventListener('keydown', event => {
  if (event.key === '`' && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault();
    if (consolePanel.open) consolePanel.close();
    else openConsole();
  }
});
consolePanel.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const name = command.value.trim().toLowerCase().replace(/^(go|cd)\s+/, '');
  if (Object.hasOwn(destinations, name)) location.assign(destinations[name]);
  else response.textContent = 'Choose home, about, projects, logic, ai, or robot.';
});
