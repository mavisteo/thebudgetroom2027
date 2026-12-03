# The Budget Room

A Singapore-inspired government budget simulation for a shared classroom screen. Groups make four budget decisions over 20 game years, read the consequences of each choice and compare their final newspaper editions.

## Run locally

Serve the static files with `python3 -m http.server 8000 --directory docs` and open `http://localhost:8000/`. Run the game tests with `npm test` (Node.js 18 or later, no dependencies to install).

## GitHub Pages

The site is ready for branch-based publishing from `main` and `/docs`. In the repository settings, choose **Pages**, then **Deploy from a branch** and select that branch and folder. GitHub Pages access is configured separately from repository visibility. Private Pages publishing requires GitHub Enterprise Cloud.

Game progress is stored in the browser. Progress from the original site stays on its original web address.
