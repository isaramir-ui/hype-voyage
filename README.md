# Hype Voyage

Mobile web prototypes for Hype Voyage, a redesign of Twitch's Hype Train. Each prototype is a single HTML page designed at 390px wide.

| Page | What it shows |
| --- | --- |
| `hype-voyage.html` | The base voyage: Now boarding, In transit, Last call, Arrival (with a bonus lap) or Layover, and the Passport. Also the streamer's Studio and panel, and phone, desktop and TV layouts |
| `hype-voyage-versus.html` | Versus mode: challenges, treasure chests, cannons or salutes, and a fair race between channels of different sizes |
| `hype-voyage-fleets.html` | Fleets: alliances of crews across a 7-day league or elimination season |
| `hype-voyage-money.html` | Money map: what changes for revenue, the risks, and how to measure it |
| `voyage-shared.js` | Shared by every page: the Studio settings, ship and flag art, viewer settings, and the passport |

The pages share browser storage, so a ship built in the Studio also sails in Versus, the Fleets flag comes from the Studio, and stamps from all three modes show up in one passport.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). The landing page links to every page, and the bar at the top of each page moves between them. For the intended phone layout, set your browser's device toolbar to a 390px-wide screen.

## Debug panel

Every prototype has a hidden debug panel for design critique. Press **D**, tap "STREAM CHAT" three times, or add `#debug` to the URL. Use it to jump between states, change the clock speed, trigger events and edge cases (stream offline, raid, refund, a crew leaving), and read simulated metrics.

## Build

```bash
npm run build
```

The static site is written to `dist/`.
