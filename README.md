# The Budget Room

A Singapore-inspired budgeting game for individual classroom play. Each student makes budget choices across five four-year scenarios, reviews the effects on the same people, and reads a personal Singapore After 20 Years newspaper.

## Run locally

Serve the static files with `python3 -m http.server 8000 --directory docs` and open `http://localhost:8000/`. Run the game tests with `npm test` (Node.js 18 or later, no dependencies to install).

## GitHub Pages

The site publishes from the `/docs` folder on the `main` branch. Students can resume games in the same browser. The current edition offers to reuse the choices, savings and repair cuts from a previous solo game before applying the new outcomes.
