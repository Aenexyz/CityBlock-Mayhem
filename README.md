# CityBlock Mayhem

A first-person 3D arena shooter in the browser. You duel an AI opponent in a city of tall block buildings inside a giant cube, blast the buildings apart, and watch them collapse.

Everything is in one file, `index.html`, built with [Three.js](https://threejs.org/) r128 (loaded from cdnjs). There's no build step.

## Play

Open `index.html` in a modern browser. It works with touch on a phone or tablet and with mouse and keyboard on a computer.

To host it free with GitHub Pages: go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The game will be served at `https://aenexyz.github.io/CityBlock-Mayhem/`.

## Modes

### SuperHuman Mode
- Tap anywhere to zoom in that direction (2 second cooldown).
- Power-ups float in the air and lie on the streets.
- Every power-up is in play.

### Normal Mode
- No zooming. You walk and jump.
- Power-ups lie on the streets. Lightning, Black hole, No cooldown and Meteor shower are left out.
- Guns lie on the streets and can be swapped for the one you're holding:
  - **AK-47:** fast and a little inaccurate.
  - **Sniper:** hold to look through the scope, release to fire. Does 60 damage.
  - **Bazooka:** fires explosive rockets that break buildings. Holds 5 rockets, then you're back to the pistol.
- A Drone you pick up stays with you for the rest of the match.
- Gear on the streets:
  - **🦺 Kevlar vest** (+50 armor) and **⛑ Tactical helmet** (+25 armor): armor takes 60% of each hit until it's used up. It shows as a blue bar under your health.
  - **💥 Flashbang** (carry up to 3): blinds anyone near it who is looking at it when it goes off. A blinded AI can't see you and backs away.
  - **💨 Smoke grenade** (carry up to 3): a cloud lasting about 12 seconds that blocks sight, including the AI's and drones'.

### In both modes
- **Shrinking zone:** a purple wall closes in over five stages. You take damage while you're outside it.
- **Building physics:**
  - A floor that has lost most of its blocks gives way, and everything above it falls.
  - Anything no longer connected to the ground falls too.
  - Heavy falling pieces crush the floors below them.
  - Collapses leave rubble piles that stay until you destroy them.
- **AI difficulty:** choose Easy, Normal or Hard.

## Power-ups

| Power-up | Effect |
|---|---|
| ⚡ No cooldown | Zoom with no wait for 10s (SuperHuman only) |
| 💣 Bombs | Explosives that break buildings, 12s |
| ⚔ Sword | Slashes that carve buildings. Kept until another weapon replaces it |
| 🗡 Mega slash | Next attack is a giant slash that cuts through buildings |
| 🕳 Black hole | Next attack opens a black hole that pulls everything in (SuperHuman only) |
| 🛸 Drone | Shoots your opponent every 1s at short range. 15s, or permanent in Normal |
| ☄ Meteor shower | 20 meteors rain around your opponent (SuperHuman only) |
| 🌩 Lightning | Strikes your opponent and stops them zooming for 5s (SuperHuman only) |
| 🛡 Shield | Blocks all damage for 2s |
| 💚 Heal | Restores 35 HP |
| 🐌 Slow | Slows your opponent for 5s |
| ❄ Freeze | Freezes your opponent for 3s |
| 👻 Stealth | Nearly invisible for 10s. Firing briefly gives you away |

## Controls

| Action | Touch | Keyboard / mouse |
|---|---|---|
| Look | Drag the screen or the fire button | Drag with the mouse |
| Walk | Left stick | WASD or arrow keys |
| Fire | Hold the red button | Hold F (or Space in SuperHuman) |
| Zoom (SuperHuman) | Tap where you want to go | Click, or E to zoom at the crosshair |
| Jump (Normal) | JUMP button | Space |
| Swap weapon (Normal) | SWAP button | G |
| Throw flashbang (Normal) | 💥 button | 1 or Q |
| Throw smoke (Normal) | 💨 button | 2 or R |
