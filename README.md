# SITE1101 Portfolio

A starter portfolio built with HTML, CSS, and JavaScript.

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects
- `play.html` — ADA Snow Rush arcade ski game

The About page has a responsive, three-depth snowfall canvas that respects reduced-motion preferences.

## Assets

- `assets/css/` — stylesheets
- `assets/js/` — JavaScript
- `assets/img/` — images, including the ADA ski-resort canvas background

The ski game uses the existing `assets/img/alpine-skier.webp` portrait and `assets/img/ada-ski-resort.webp` campus backdrop. A smooth, perspective-scaled camera carries the skier from the mountain toward ADA University, with a short arrival glide before the finish screen. All three courses are immediately selectable, with separate best scores and medals saved per level. Alpine slalom gates have planted poles, wind-rippled fabric, snow shadows, and gate-width-checked scoring. An original looping electronic instrumental starts with Play and has a separate music volume control; synthesized wind, carving, jumps, and landings have their own effects volume. Game achievements and personal bests are saved in the browser's local storage.

The resort also has eight decorative skiers and snowboarders in distinct jacket colors, with independent downhill speeds, carving animations, occasional jumps, snow trails, and grounded shadows. They are drawn separately from course objects and do not affect collisions, collectibles, health, or scoring.

The page links are relative so the site can be hosted from a GitHub Pages project repository.
