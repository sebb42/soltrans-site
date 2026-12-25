<p align="center">
  <img src="assets/icons/wave.svg" width="88" alt="Wave app icon">
</p>

<h1 align="center">SolTrans · Wave</h1>

<p align="center">
  A complete passenger information system for a fictional rail network across California and the Southwest,<br>
  built on top of a <a href="https://store.steampowered.com/app/1134710/NIMBY_Rails/">NIMBY Rails</a> save game.
</p>

<p align="center">
  <a href="https://sebb42.github.io/soltrans-site/"><b>Website</b></a> ·
  <a href="https://sebb42.github.io/soltrans-site/wave.html"><b>Wave app</b></a>
</p>

---

## What it is

SolTrans is a transit network I built line by line in NIMBY Rails: **121 lines and 1,268 stations**, from metro and tram to regional and high-speed rail. This site turns the game's save data into the kind of website and phone app a real operator would run: journey planning, live departures, fares and tickets.

On a phone the site opens **Wave**, an installable app; on a desktop it shows the full website.

## Features

- **Journey planner**: finds connections with the [RAPTOR](https://www.microsoft.com/en-us/research/publication/round-based-public-transit-routing/) routing algorithm (range RAPTOR over a departure window), including transfers and short walks between nearby stations
- **Live train map**: every train's current position, calculated from the timetable and drawn along the real track geometry on a Leaflet map
- **Departure boards**: per station, with generated daily service disruptions and delays
- **Fares**: the game's distance-based pricing, extended with child and 1st-class fares, returns, daily caps and passes; the best fare for the trip is applied automatically
- **Ticket shop and wallet**: a mock purchase flow with tickets stored in the browser (nothing is charged or sent)
- **Offline-ready PWA**: a service worker caches the app, fonts and map tiles, so Wave keeps working without a connection

## Tech

Plain HTML, CSS and JavaScript with no framework and no build step. Leaflet for maps, served from GitHub Pages.

| File | Purpose |
| --- | --- |
| `data/data.js`, `data/shapes.js` | Stations, lines and track shapes exported from the NIMBY Rails save |
| `js/planner.js` | RAPTOR journey planner |
| `js/live.js` | Live train positions |
| `js/fares.js` / `js/tickets.js` | Fare engine, ticket shop and wallet |
| `js/app.js` / `js/pages.js` | Website routing and pages |
| `wave.html` / `js/wave.js` | The Wave mobile app |
| `gtfs/` | The network as a GTFS feed |
| `sw.js` | Service worker for offline use |

## Note

This repository is the published build: it contains only the files the pages load. Development, including the save-file export and the admin tools, happens in a separate private repository; each publish replaces this one with a single commit.

Last published December 25, 2026 from the save of 2026-12-21 21:32.

SolTrans, its lines and timetables are fictional. Stations sit at real places across California and its neighbouring states.
