# Mahammad Ismayilov — Engineering Portfolio

A personal portfolio for SITE 1101 Project 04 at ADA University. I’m an Electrical Engineering student in Baku, Azerbaijan. The site presents my project work in digital electronics, school outreach, and robotics using a responsive, dark engineering-workspace design.

**Live website:** [https://mahammadismayilov009.github.io/](https://mahammadismayilov009.github.io/)

## Pages

- **Home (`index.html`)** — introduction, portrait, and photo cards linking to each project.
- **About (`about.html`)** — biography and the interactive **Engineering Field Pass**.
- **Projects (`projects.html`)** — project directory.
- **My Street (`my-street.html`)** — an illustrated, interactive tour of five places connected to my story.
- **Follow the Line (`follow-the-line.html`)** — a keyboard- and touch-controlled interactive résumé route.
- **Logic Gates (`logic.html`)** — Team 36’s breadboard project and an OR/AND/XOR/NOT simulator.
- **Hour of AI (`ai.html`)** — school lesson story and a brightness-classifier simulation.
- **LEGO Mindstorms EV3 (`robot.html`)** — tape-following robot story and a color-sensor calibration simulation.

## Engineering Field Pass

Try the three stations in any order: identify a mystery OR gate from recorded readings, plan how to teach an AI lesson without a projector, and calibrate a simulated robot color sensor. Each completed station awards a stamp and reveals a project photo and my contribution. Earned stamps are saved in the browser with `localStorage`; **Reset field pass** clears them. When all stamps are earned, the completed résumé can be printed as a one-page pass.

The project-page activities are website simulations for exploring the underlying ideas. They do not control or reproduce the physical project hardware.

## Navigation console

Open the Console button or press the backtick key (`). Enter a destination directly, or prefix it with `go` or `cd`, for example `logic`, `go logic`, or `cd logic`. Commands are case-insensitive and extra spaces are ignored.

Available destinations:

- `home` → `index.html`
- `about` → `about.html`
- `projects` → `projects.html`
- `street` → `my-street.html`
- `follow` → `follow-the-line.html`
- `logic` → `logic.html`
- `ai` → `ai.html`
- `robot` → `robot.html`
- `pass` → `about.html#field-pass`

## Preview locally

This is a static website made with plain HTML, CSS, and JavaScript. No build tools or package installation are needed.

1. Clone or download this repository and open a terminal in the project folder.
2. Start a local web server:

   ```sh
   python -m http.server 8000
   ```

3. Visit [http://localhost:8000](http://localhost:8000).

Relative links and asset paths allow the site to work locally and on GitHub Pages.

## Project files

- `css/style.css` — shared responsive styles, project layouts, and Field Pass styling.
- `js/console.js` — keyboard-accessible navigation console.
- `js/demos.js` — project-page browser simulations.
- `js/main.js` — Field Pass activities, persistence, stamp updates, reset, and printing.
- `assets/` — portrait and project photographs.

## AI assistance

AI assistance was used to help plan, implement, and review parts of the website. I reviewed the content and project details for accuracy.
