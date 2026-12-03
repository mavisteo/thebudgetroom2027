# The Budget Room

A Singapore-inspired budgeting game for individual classroom play. Each student makes budget choices across five four-year scenarios, reviews their trade-offs and reads a personal Singapore After 20 Years newspaper.

## Run locally

Serve the static files with `python3 -m http.server 8000 --directory docs` and open `http://localhost:8000/`. Run the game tests with `npm test` (Node.js 18 or later, no dependencies to install).

## GitHub Pages

The site publishes from the `/docs` folder on the `main` branch. Students can resume their own games in the browser where they started. The individual edition uses a new save to keep its five-round format separate from earlier games.
