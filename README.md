# Mahammad Ismayilov’s project notebook

A personal portfolio for SITE 1101 Project 04 at ADA University. The site introduces me as an Electrical Engineering student and presents three course projects in a dark, interactive engineering-notebook style.

**Live site:** [mahammadismayilov009.github.io](https://mahammadismayilov009.github.io/)

## Pages

- **Home (`index.html`)** — a short introduction, portrait, and three clickable project previews.
- **About (`about.html`)** — my personal background and the “Power up my résumé” interactive challenges. The “Fix My Circuit” game lets visitors test a mystery logic gate, record a truth table, and guess OR, AND, or XOR. Correctly identifying the first OR gate reveals my Team 36 project photo and contribution. A new round uses a different gate without increasing the résumé score.
- **Projects (`projects.html`)** — the Logic Gates, Hour of AI, and LEGO Mindstorms EV3 projects, including my contributions, project photos, and demonstration video links.

## Run locally

This is a static website made with HTML, CSS, and JavaScript. No build tools or package installation are needed.

1. Clone or download this repository.
2. In a terminal, change to the project folder.
3. Run a local web server:

   ```sh
   python -m http.server 8000
   ```

4. Open [http://localhost:8000](http://localhost:8000) in a browser. You can also open `index.html` directly, but a local server is a better way to check the pages and relative asset paths.

## Interactive résumé

The About page includes three challenges based on my projects:

1. **Fix My Circuit:** click switches A and B to try input combinations, then choose **Record reading** to add the input and output to the truth table. Each combination is recorded once per round. Guess whether the hidden gate is OR, AND, or XOR. An incorrect guess suggests a useful next input combination. The first round starts with OR; solving it reveals `assets/logic.webp` and my contribution. **Play another round** chooses a different gate, but the logic challenge only counts once toward the 0/3 progress total.
2. **Hour of AI:** choose how the team showed lesson materials in a classroom without a projector. The correct answer reveals my contribution managing the teaching materials.
3. **EV3 robot:** choose the sensor used to follow the tape. The correct answer reveals my contribution recording tests and explaining color-sensor calibration.

The progress indicator updates as challenges are completed. Incorrect answers provide a hint. **Reset challenges** clears progress and feedback, turns both switches off, returns the circuit to its initial OR round, clears its recorded readings, and makes the choices available again. Switches, guesses, and controls are native buttons and can be operated with a keyboard.

## Project files

- `css/style.css` — shared responsive styles and page layouts.
- `js/main.js` — interactive résumé behavior on the About page.
- `assets/` — the portrait and project photographs used by the pages.

The website is published with GitHub Pages from this repository. Project information, images, and video links are kept in the HTML pages.
