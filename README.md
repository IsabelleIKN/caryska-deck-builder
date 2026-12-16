# Caryska's Fun Fun Card Game

A deck building roguelite where everyone is a corgi. Nobody gets hurt, everybody gets a nap.

## Play

**[Play it in your browser](https://isabelleikn.github.io/caryska-deck-builder/)**, or open `index.html` from this folder. There is nothing to install or build.

To run it from a local server instead:

```bash
python3 -m http.server 8137
```

The pixel font loads from Google Fonts. Offline, the game falls back to a plain font.

## How it works

- Play cards to boop rivals until they run out of Pep and fall asleep.
- You get 30 seconds each turn. When the sand runs out, your turn ends by itself. The clock waits while cards animate, while the break menu is open and while the page is in the background.
- Every card you play fills the Zoomies bar. At 8, you get the ZOOMIES.
- Pick your path through three places, each with a boss: the Backyard, Barkside Beach and Corgi Castle.
- When a trip ends, spend the paws you earned in the Doghouse. That unlocks two more corgis and permanent upgrades.
- Winning unlocks harder "fun levels", up to 5.

Controls: drag a card, or tap it and then tap a rival. On a keyboard, number keys pick a card, Enter plays it, arrows change target and E ends the turn. On a phone, hold a card to see it up close.

Progress is saved in the browser. A trip is saved at each map stop, so closing the page mid-battle puts you back on the map.

## Files

| Path | What it is |
| --- | --- |
| `js/data.js` | All content: cards, toys, rivals, events, upgrades |
| `js/engine.js` | The rules, with no page code in them |
| `js/battle.js`, `js/main.js`, `js/ui.js` | Battle screen, other screens, shared bits |
| `js/audio.js` | Sound effects and music, all synthesized in the browser |
| `tools/art/` | Python scripts that draw every sprite and background |
| `tools/simulate.js` | Bots that play hundreds of trips to check balance |
| `tools/autopilot.js` | Plays the real game in the browser to look for bugs |

## Changing things

Redraw the art (needs Python 3 with Pillow and numpy). This writes `assets/` and `js/atlas.js`:

```bash
python3 tools/art/make_art.py
```

Check balance after changing cards or rivals. The numbers are trips per corgi and fun level:

```bash
node tools/simulate.js 400 0
```

To change how long a turn lasts, edit `TURN_SECONDS` in `js/data.js`.

To add a card, add an entry to `CARDS` in `js/data.js` and a drawing with the same name in `tools/art/cards.py`.
