# Mahammad Ismayilov’s project notebook

A personal portfolio for SITE 1101 Project 04 at ADA University. The site introduces me as an Electrical Engineering student and presents three course projects in a warm, engineering-lab-notebook style.

**Live site:** [mahammadismayilov009.github.io](https://mahammadismayilov009.github.io/)

## Pages

- **Home (`index.html`)** — a short introduction, portrait, and three clickable project previews.
- **About (`about.html`)** — my personal background and the “Power up my résumé” interactive challenges.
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

The About page includes three short challenges based on the projects:

1. **OR gate:** click switches A and B to try all four input combinations. The output follows OR logic: the LED is on if either input (or both) is on. To complete the challenge, turn on exactly one switch and select **Check circuit**. The page displays both input values and the output as text as well as showing the LED state.
2. **Hour of AI:** choose how the team showed lesson materials in a classroom without a projector. The correct answer reveals my contribution managing the teaching materials.
3. **EV3 robot:** choose the sensor used to follow the tape. The correct answer reveals my contribution recording tests and explaining color-sensor calibration.

The progress indicator starts at 0/3 and updates as challenges are completed. Incorrect answers provide a hint. **Reset challenges** clears progress and feedback, turns both switches off, and makes the choices available again. All switches, answer choices, and controls are native buttons and can be operated with a keyboard.

## Project files

- `css/style.css` — shared responsive styles and page layouts.
- `js/main.js` — interactive résumé behavior on the About page.
- `assets/` — the portrait and project photographs used by the pages.

The website is published with GitHub Pages from this repository. Project information, images, and video links are kept in the HTML pages.

## Interactive project pages

Open a project card to test four logic gates, train a two-example brightness classifier, or explore an EV3 sensor threshold. These are browser simulations accompanying the project descriptions and team videos. Use **Console** in the navigation (or the backtick key) and enter a destination such as `go logic`. The console also provides clickable shortcuts. Escape closes it.
