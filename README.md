# Fidan Huseynzade | Portfolio

A responsive personal portfolio for Fidan Huseynzade, a Computer Science student at ADA University. Built with HTML, CSS, and vanilla JavaScript, the site brings together personal achievements, coursework, interactive mini-games, and an alpine winter visual theme.

## Pages

- **Home (`index.html`)** — Introduction, portrait, animated skier, and links to the rest of the portfolio.
- **About (`about.html`)** — Personal achievements, Model United Nations experience, student-campaign photos, language-learning milestones, robotics, and sculpture work. The sculpture section links to Fidan's original 40-page research PDF. A six-stamp Alpine Achievement Passport unlocks as visitors explore the achievement sections, and **Ski Through My Résumé** starts the game's résumé adventure. Includes a responsive snowfall effect and respects reduced-motion preferences.
- **Projects (`projects.html`)** — Coursework in logic circuits, coding outreach, and EV3 robotics, with project photos and demonstration videos. The page also includes **Robot Pit Crew**, an interactive robot-navigation mini-game controlled with arrow keys or on-screen direction buttons.
- **Play (`play.html`)** — **ADA Snow Rush**, a downhill skiing game with three selectable courses: Campus Slalom, Library Freestyle, and ADA Avalanche. Each course is a résumé adventure with eight labeled slalom gates that unlock personal achievements only when crossed, an eight-stamp ski résumé collection, and a linked résumé at the finish. Steer, jump, perform flips, thread slalom gates, collect tokens, avoid obstacles, and chase per-course scores and medals. Includes touchscreen controls, sound and music controls, pause/restart, and fullscreen options.

The shared navigation works across all four pages. Layouts adapt to desktop, tablet, and mobile screens.

## Run locally

The site has no build step or package dependencies. From the project directory, start Python's built-in web server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Stop the server with `Ctrl+C`.

Alternatively, open the project folder in VS Code and use the Live Server extension to serve `index.html`.

## Project structure

```text
.
├── index.html
├── about.html
├── projects.html
├── play.html
└── assets/
    ├── css/   # Shared and page-specific styles
    ├── img/   # Portfolio photos, project images, and game artwork
    ├── docs/  # Supporting research documents
    └── js/    # Page interactions, mini-games, and animations
```

## Browser storage

Robot Pit Crew runs in the browser without an account. ADA Snow Rush saves its personal bests, per-course records and medals, and earned achievements in `localStorage` on the device. The ski résumé collection is saved separately from the original About passport; four matching achievements also award their corresponding About stamp. Clearing site data removes those saved records and stamps.
