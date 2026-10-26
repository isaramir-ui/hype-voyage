# Hype Voyage

Mobile web prototypes for Hype Voyage, a redesign of Twitch's Hype Train. Each prototype is a single HTML page designed at 390px wide.

| Page | What it shows |
| --- | --- |
| `hype-voyage.html` | The base voyage: Now boarding, In transit, Last call, Arrival or Layover, and the Passport |
| `hype-voyage-versus.html` | Versus mode: ship customization, treasure chests, and a race with cannon fire |
| `hype-voyage-fleets.html` | Fleets: alliances of crews across a 7-day league or elimination season |

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). The landing page links to all three prototypes. For the intended phone layout, set your browser's device toolbar to a 390px-wide screen.

## Debug panel

Every prototype has a hidden debug panel for design critique. Press **D**, tap "STREAM CHAT" three times, or add `#debug` to the URL. Use it to jump between states, change the clock speed, and trigger events.

## Build

```bash
npm run build
```

The static site is written to `dist/`.
