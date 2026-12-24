# CityBlock Mayhem

A first-person 3D arena shooter in the browser. Fight AI bots or up to 4 friends online in a city of tall block buildings inside a giant cube, blast the buildings apart, and watch them collapse. Last one standing wins.

The game is one file, `index.html`, built with [Three.js](https://threejs.org/) r128, which is included in the repo as `three.min.js` (MIT licensed) so the game doesn't need the internet to run. Online play uses the [Firebase](https://firebase.google.com/) Realtime Database, loaded only when you choose Play Online. There's no build step.

## Play

Open `index.html` in a modern browser. It works with touch on a phone or tablet and with mouse and keyboard on a computer.

To host it free with GitHub Pages: go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The game will be served at `https://aenexyz.github.io/CityBlock-Mayhem/`.

### Start screen

1. **Solo or Online:** two big buttons.
1. **Choose your character** (a side-scrolling row that loops round, so after the last character comes the first again: swipe, drag, tap the arrows or use ←/→; the card inside the big gold rectangle in the middle is the one SELECT picks): Soldier, Knight, Martial Artist, Panda, Iron Wanderer (hooded, with iron boots), The Suit (black suit, dark glasses, bulky chest) or Orc (green brute with tusks, a spiked iron shoulder plate, fur and a skull belt). The game remembers your pick on this device, other players see it online, and AI bots wear the other characters. Online then opens the room screen, where you can join with a code or create a room.
2. **Mode:** pick SuperHuman, Normal or Zombie from three illustrated cards.
3. **Map:** a looping side-scroller like the character screen (swipe, arrows or ←/→, then SELECT), showing preview pictures of the maps that work in that mode (Zombie Mode has its own Zombie Facility).
4. **Match rules:** win by time limit (3, 5 or 10 minutes) or by score goal (a slider from 10 to 100). Zombie Mode skips this step. When you're creating an online room this screen ends with **CREATE ROOM**, and you add AI bots in the room.
5. **AI opponents** (solo): how many, then the difficulty, then **PLAY**. In Zombie Mode they're your AI teammates.

Every step has a BACK button. **CHANGE MODE** at the end of a match goes straight back to the mode cards.

## Match rules

Pick the rules on the start screen, or the host picks them in the online lobby:
- **Time limit (3, 5 or 10 minutes):** you respawn 3 seconds after being eliminated, with 2 seconds of spawn protection at the spawn point furthest from everyone. Most eliminations when the clock runs out wins, and a tie is a draw.
- **Score goal (10 to 100, picked with a slider):** same respawns, no clock. The first fighter to reach that many eliminations wins. The banner at the top shows the goal, your score and the top score.

Both rules show a scoreboard of eliminations (K) and deaths (D) sits on the right. Tap it to collapse it into a small "🏆 #1 · 3 K" pill and tap again to open it. It starts collapsed on phones and remembers your choice.

Zombie Mode has its own fixed rules, below.

There are no health bars over other fighters in either rule; only their name tags show.

## Maps

| Map | Modes | What it's like |
|---|---|---|
| **City** | Both | Tall breakable blocks under open sky, with streets between them. |
| **Tunnels** | Both | Walled pathways traced from the Tunnels floor plan: B site, CT spawn, A site, the tunnel, upper tunnel, the bridge, underpass, main corridor and T spawn, with breakable crates for cover. The walls can't be destroyed and reach the 30m ceiling, and zoom distance and jump height are halved. Eight narrow crawl tunnels run straight through the middle of the big wall blocks, from one open area to another. Each opening just fits a player (2.2m wide, 3m high, lit by a strip along the ceiling), so you can't jump or zoom sideways inside. |
| **Death Match** | Normal only | A 150m walled square. Two bases face each other across a grass field with a few small breakable crates (shoot or blow them up). Each base has a long concrete front wall with big windows (7m wide) and an exit on its right, stairs in the middle up to a walkway on top of the wall behind a low concrete fence, and just outside the exit, on the field, a big 16m-wide watch tower whose door faces the exit a few metres away: go in and either climb the ladder on the back wall (push forward; look down to climb down) or, standing near the ladder, tap **CLIMB UP** (key F, just above the item slots) to appear on the fenced lookout under the roof. Four spawns in each base. Items only appear inside the bases: 2 random guns lying on the ground (AK-47, M4A1, machine gun, bazooka or shotgun), four different grenades lined up along the inside of the front wall (grenade, flashbang, tear gas, molotov; each comes back on its spot), 2 random power-ups (kevlar vest, helmet or compass), and a remote-control exploding drone on the base's right-hand side by the exit, plus a sniper rifle on each walkway at the top of the stairs. No two of the same gun or power-up in a base, and power-ups take 60 seconds to come back after they're taken. For every fighter after the first in a base, one more random gun lies by that base's back wall, and every fighter adds one more random grenade somewhere in their base. Four random grenades lie out in the middle of the field, which is concrete like the rest of the map. AI bots use the stairs: they walk to the foot of the stairs and up to grab the sniper rifle or chase someone on the wall, and come back down the same way (they used to get stuck in the corners beside the stairs). |
| **Warehouse** | Normal only | A dark warehouse with a low roof, concrete walls with doorways, pillars and crates. It's lit by about a dozen lamps placed differently each match. It has twice as many guns as the other maps (snipers, AK-47s, bazookas), bombs and grenades come up most often, 🥽 night vision goggles are common pickups that let you see in the dark and make other fighters glow for 30s, and a 🔦 flashlight is yours for the rest of the match once you pick it up (switch it with the 🔦 button or L). |
| **Colosseum** | SuperHuman and Normal | A hexagon of sand, 200m across, ringed by Greek columns with stone stands behind them. The columns are the edge of the arena: nobody can zoom, jump or walk past them. In SuperHuman it's wide open, with one of each power-up (half on the sand, half one jump up) and the shrinking zone starting just around the ring. In Normal Mode about 40 unbreakable crates (1 or 2 blocks high, never on a spawn) are scattered over the sand for cover, different each match. |
| **Zombie Facility** | Zombie only | A new layout every match: rooms with open entrances and exits (no doors), linked by hallways and low tunnels, with crates, barricades and pillars in the way. Walls and the 30m block ceiling can't be destroyed. Lamps hang from the ceiling at intervals with gaps between them, so some areas stay pitch dark, and about half of them are old and dim. |

## Play offline

Solo mode works without internet:
1. Open the GitHub Pages link once while online. A service worker (`sw.js`) saves the game, Three.js and the icons on your device.
2. Optionally add it to your home screen: in Safari, tap **Share → Add to Home Screen**; in Chrome, choose **Install app** or **Add to Home screen**. It opens full screen like an app, with the CityBlock Mayhem icon (a voxel tower getting blasted under a red crosshair).
3. From then on, solo matches (any map, mode or rules) work offline. Online play still needs a connection, and the game says so if you try it offline.

When the game is updated, the next time you open it online it loads the new version and saves that copy instead. If you change `index.html`, bump `CACHE` in `sw.js` so the other saved files refresh too.

## Solo and online

- **Pick-up messages** show the item's own icon picture (the same art as on the ground and in the slots) instead of an emoji, and so do landmine (trap) messages and the grenade, flashbang, tear gas, molotov and landmine buttons.
- **Taps:** a quick tap on FIRE or JUMP is remembered for a moment, so it still counts if it lands between frames, while the weapon is cooling down or just before you land. Touch areas are larger than the drawn buttons. The walk joystick is about 45% bigger, and the ⟳ weapon-switch button is hidden in SuperHuman (tap a skill to use it).
- **City roads** are concrete slabs, and the grass outside no longer extends under the city (it used to flicker through the roads).
- **HUD:** buttons start at 65% size (change it under Settings → Button size). The match timer sits at the top centre. The round minimap is smaller and now shows every enemy in plain sight all the way round you, not just in front. When an enemy you can't see shoots, throws, jumps or sets off an explosion within 100m, a red wedge flashes on the minimap's rim pointing towards the noise for 2 seconds.

- **Touch controls (MOBA style):** on phones and tablets the big round attack button sits in the bottom-right corner with your 4 item/skill slots as round buttons in an arc around it (numbered 1–4; tap one to use it right away, and spells that used to wait for your next attack go off at the crosshair straight away; hold a grenade to throw it farther; the count shows on the edge). Jump, reload, weapon switch and (in SuperHuman) zoom sit in an outer ring, all with the same bronze double ring. On a computer the slots stay in a row at the bottom (keys 1–4).

- **Jumping and bullets:** in Normal Mode jumps are about half as high as before (about 3m in the City, lower on the smaller maps); SuperHuman and Zombie keep the full jump. Gun bullets now drop with gravity (9.8 m/s²: roughly 0.2m at 50m and 0.7m at 100m for rifles, less for the fast sniper), so aim a little high far away. AI bots allow for the drop when they shoot.

- Players have no glowing aura round them any more, characters have broader shoulders, AI bots walk 30% slower than players, and remote-control drones fly 20% slower (17.6 m/s).

- **Free for all or Team vs Team (Normal and SuperHuman):** after picking the mode you choose how to fight. Team vs Team shows **5 slots for Blue and 5 for Red**. Each slot is a dropdown (the game's own, so it turns with the screen when the phone is held upright): an AI (Easy, Normal or Hard, so one match can mix levels) or left open. In solo the first Blue slot is you and open slots stay empty; online, players fill the open slots in join order, alternating Blue, Red, Blue… (the lobby shows who lands where, and the host sets the dropdowns). Each team spawns and respawns on its own side; on Death Match each team starts and respawns inside its own base (5 spawn points per base). Guns, spells and powers don't hurt teammates (frag grenades still do), teammates get a blue/red marker over their heads that shows through walls and a green dot on the minimap, and the scoreboard shows the team totals. The team with the most eliminations when time runs out, or the first team to the score goal, wins. Killing a teammate scores nothing.
- **Solo:** pick 1 to 4 AI players. With more than one it's a free-for-all, or teams if you picked Team vs Team.
- **Online:** up to 10 players, free for all or Team vs Team (a **Play** row in the lobby), in either mode, with 0 to 3 AI bots added if the host wants.
  - One player creates a room and shares the 4-letter code. The others join with it.
  - On phones and tablets, tapping **Your name** or the **room code** opens the game's own keyboard (numbers and letters, ⌫, and DONE / JOIN) along the bottom of the game, so it stays in the sideways layout even when the phone is held upright. Desktop uses the normal keyboard.
  - The host picks the mode, the number of bots and the AI difficulty, then starts the match.
  - When you're eliminated you spectate a player who is still in. Tap to switch who you're watching.
  - **How it stays in sync:** each player controls their own fighter. The host's game also runs the AI bots, power-ups, ground weapons, the zone and building collapses, and shares them with everyone. So everyone sees the same city, the same rubble and the same pickups.

### Setting up Firebase for online play

1. In the [Firebase console](https://console.firebase.google.com/), open the `cityblock-mayhem` project and go to **Build → Realtime Database → Create database**. Any location works: the game tries the US, Singapore and Belgium addresses and uses whichever one answers.
2. On the database's **Rules** tab, paste the contents of [`database.rules.json`](database.rules.json) and click **Publish**. (Re-publish whenever this file changes: the current rules let the game find and delete abandoned rooms.)
3. Play from your GitHub Pages link. Online play doesn't work inside Claude's preview, which blocks connections to outside servers.

The Firebase web config in `index.html` is safe to keep public. What protects the database is its rules.

## Modes

### SuperHuman Mode
- Every SuperHuman power-up has its own painted icon (in `icons/`), shown above the pickup, in your item slots, on the fire button when it's ready, and in the power-up list.
- A round minimap sits just under your health bar. It turns with you (up is the way you're facing, with N marking north) and shows the nearby blocks and your field of view. You're the glowing blue dot in the middle; an enemy shows as a red dot only while they're actually in your view (on screen, not hidden behind a building, in smoke or stealthed).
- Casting a big spell (Black hole, Energy ball, Laser beam, Meteor shower, Firestorm, Supernova, Lightning) flashes a glowing runed magic circle in front of the caster, about twice their size, coloured to match the spell.
- Before you become the Giant Samurai, a bright pillar of light comes down on you (you're shielded meanwhile); you transform about a second in, and the pillar fades out after 2 seconds.
- Press the ZOOM button to zoom about 30m where you're facing (tapping the screen no longer zooms). Zooming has a 7 second cooldown, shown by the ring around the ZOOM button that fills back up. You can also walk and jump.
- Power-ups you pick up are stored in 4 slots at the bottom of the screen. Use one whenever you like by tapping its slot (or pressing 1–4). When all 4 slots are full you can't pick up more until you use one.
- **⟳ SKILL button** (key Q): steps through your filled slots, then back to your gun. While a skill is selected its slot glows and the FIRE button turns into that skill — press FIRE to use it (spells like Black Hole or Meteor cast straight at your crosshair). Works in Zombie Mode too; grenades, flares and mines stay selected until they run out.
- Zoom into a building and you run up its side, then hop onto the roof when you reach the top. If the zoom runs out before then, you drop.
- Two of every power-up type: one lies on the ground and one floats just one jump up off the ground (so you can grab it with a single jump). Freeze is the exception, with only one (on the ground), so only one freeze is ever out at a time. The map is split into a 7×7 checkerboard with one power-up per square, ground and air squares alternating, so they're spread evenly. A taken power-up comes back 5 seconds later as the same type, in a different, randomly chosen empty square.
- Every power-up except the plain Sword is in play (Mega slash takes its place).

### Normal Mode
- No zooming. You walk and jump.
- Power-ups lie on the streets. Lightning, Black hole, No cooldown and Meteor shower are left out.
- **Colosseum crates can't be broken in Normal Mode**: bullets and explosions leave them standing, so they always work as cover. City buildings and the crates on the other maps still break.
- **Illustrated icons** (Normal and Zombie): bombs, sword, drone, mega slash, shield, heal, stealth, compass, landmines, grenades, molotovs, kevlar vest, helmet, flashbang and tear gas use painted icons (`icons/n-*.png`) on the floating pickups, the item slots, the FIRE button and the power-up list. Zombie-only pickups without a tile (night vision, shotgun, flares, sticky bombs) keep their emoji.
- **Drones** (Normal Mode): use up to 3 (a 4th stays in its slot). They circle above you; each one shoots an enemy within 30m of you for 20 damage, then waits 10s before its next shot. On dark maps they light up the area around you. You keep them until you die.
- **Shield** (Normal Mode): lasts 10s and soaks up to 300 damage in total (the remaining amount shows next to the timer). When it has taken 300 it breaks, and any damage left over goes through.
- **No Mega Slash** in Normal Mode (the plain sword stays). You can only carry one sword: while you hold one, you walk past other sword pickups.
- **Easy AI** (Normal Mode): bots only use the sword, the pistol, tear gas, flashbangs, kevlar and helmets; they never pick up other power-ups or ground guns, and they aim at your body, so they never land headshots.
- **Grenades hurt everyone in the blast**, including whoever threw them (and teammates in Zombie Mode). Rockets, mines and other explosions still spare their owner.
- **Item slots:** 🧨 frag grenades, 💥 flashbangs, 💨 tear gas, 🪤 landmines and 🍾 molotovs (a fire that burns anyone in it but you for 8s) go into the 4 slots at the bottom as stacks (×2, ×3…). Tap a slot or press 1–4 to throw one, or tap the gold ⟳ button (Q) to pick a slot: FIRE then throws that grenade until the stack runs out. Every other power-up (heal, bomb, sword, compass, drone, shield, stealth, 🦺 kevlar, ⛑ tactical helmet…) also waits in a slot until you use it: nothing triggers on pickup.
- **Headshots:** a bullet whose path goes through a fighter's head (a small 0.21m-radius ball where the character's head is) deals 90–100 damage, straight through a vest. The HEADSHOT popup and the skull in the kill feed only show when the headshot is the shot that kills. A ⛑ tactical helmet stops one headshot and breaks. A Normal Mode shield still soaks the hit first. A shotgun blast counts one headshot at most.
- **M4A1** (Normal and Zombie ground weapon): an assault rifle with a 20-round magazine (1.9s reload). Hold FIRE to aim through a square red-dot sight (a framed window with the rest of the screen darkened) while it keeps firing: a closer zoom than the sniper, no spread while aimed, and the rest of the screen stays visible. Let go to lower it.
- **Pistol in the ⟳ rotation** (Normal and Zombie): when you carry another gun, ⟳ steps through your gun → pistol → item slots → back to your gun. Each gun keeps its own magazine, so switching doesn't refill or empty anything.
- **SWAP button:** when you stand by a gun on the ground, the SWAP button shows in the middle of the screen, just above the item slots.
- **Minimap:** the round map under your health bar (same as SuperHuman) shows where you are and any enemy you can currently see.
- **🪤 Landmines** (Normal Mode, Warehouse and Zombie Mode pickup): +3 mines (carry up to 6, no limit on how many are out; each lasts 60 seconds). Drop one at your feet with B or from its item slot. It arms after 1.5 seconds and explodes when an enemy, a mutant or a zombie steps near it; never on you or your teammates. Only 5 of your mines can be out at once.
- **🔥 SuperHuman fireballs:** in SuperHuman the pistol is replaced by a flame in your open hand. Each attack throws a small fireball (24 damage) with a whoosh and a 1-second cast: the right hand thrusts forward, then a new flame grows back in your palm.
- **City surroundings:** outside the see-through cage the City map is ringed by blocky woods, then a ragged sandy beach with waves and foam rolling in, then open sea that fades away into the haze.
- **More power-ups in the city:** every mode puts 5 extra power-ups around the City map (11 in SuperHuman). Every power-up sits on the ground or one jump above it.
- **Zoom trail (SuperHuman):** zooming leaves a glowing streak behind you that fades away over 5s.
- **Machine gun (Normal Mode):** a belt-fed light machine gun (a belt of brass rounds feeds into its left side and jumps with every shot, and spent casings fly out of the right side) that turns up among the ground weapons. 100-round box, 10 damage a bullet, 4.5s reload. It's heavy: you move 20% slower while it's in your hands and 60% slower while you're firing it.
- **Colosseum weapons (Normal Mode):** ground weapons appear around the inside edge of the ring, just in from the columns (the starting ones behind each player's spawn). There is always a machine gun among them, and if it gets taken a new one turns up. The Compass power-up doesn't appear on this map.
- **Self damage (Normal and Zombie):** your own bazooka rockets and bombs hurt you if you're caught in the blast. A self-kill shows in the kill feed as "<name> killed himself" ("YOU killed yourself" for you).
- **Typing on a phone held upright:** the game turns itself sideways, so tapping the name or room-code box opens an upright typing bar at the top of the phone, right above the keyboard. DONE (or the keyboard's Enter) puts the text back; Enter in the room code also joins.
- **Stuck controls (phones):** if a finger-up gets lost (system gesture, notification, app switch), the next touch takes over the view, and lifting every finger always lets go of the stick and the view. If the phone pauses the graphics, the game recovers or offers a tap to reload.
- **Room lobby:** room code and players on the left, match settings on the right as a short list showing only the current choice for each (map, mode, win condition, AI bots, AI level). The host taps a setting to open its choices; everyone else just sees them.
- **Joystick sensitivity:** in the ⚙ menu, a slider from 50% to 200% (saved on your device). Above 100% you reach full running speed with a shorter push of the walk stick; below 100% the same push walks you slower, for finer control.
- **Flashbangs** blind anyone caught by the flash for 5 seconds.
- **Long-press throws (Normal/Zombie):** hold a grenade, flashbang, tear gas or molotov slot to wind up (the slot fills orange), then let go: a quick tap is the normal throw, a full 1.3-second hold throws about 1.8 times as hard, so it flies much further.
- **Remote-control drones (Normal Mode only):** every drone is an exploding drone you fly yourself: using it switches your view to it for 25 seconds, with its two front propellers spinning at the top corners of the screen, the walk stick flies it where you look, and fire blows it up with a fireball, flash, shock ring and smoke (85 damage). Your body stays put and enemies can shoot the drone down (40 HP). If you die while flying it, or its battery runs out, it drops out of the sky and explodes where it lands. Bots fly theirs straight at the nearest enemy and set it off up close. No more drones circling the player.
- **No duplicates:** power-ups avoid putting out a second one of a kind that's already on the field when they can.
- **Button size:** in the ⚙ menu, a slider from 60% to 120% (saved on your device) that shrinks or grows the on-screen controls: walk stick, Fire, Jump, Zoom, reload, swap, grenade buttons and item slots. Each one shrinks toward its own corner, so the layout stays the same.
- **Error catcher:** if a single frame of the game ever breaks, the game keeps running and shows a small red note describing what broke, so it can be screenshotted and reported.
- **Staying connected:** a phone that drops its connection for a moment (switching apps, locking the screen, weak signal) keeps its seat: when the connection comes back the game puts you straight back in the room. Other players are only counted as gone after 20 seconds without a connection, and if that's the host, the room closes.
- **Room cleanup:** the host's game checks in every 20 seconds, using the database's clock. A room is deleted when its host leaves from the menu, and any room that hasn't checked in for 3 minutes, or has no players left, is deleted the next time anyone creates or joins a room.
- **SuperHuman kill feed:** every kill line uses a skull-and-crossbones icon in place of the weapon or power-up icon.
- **🧭 Compass** (Normal Mode, Warehouse and SuperHuman pickup): for 15 seconds a compass at the top of the screen points to the nearest player, with their distance.  In SuperHuman it instead locks on to one random enemy, shows their name and distance, and keeps pointing at them until they are killed or you die.
- On the Warehouse map everyone starts with a 🔦 flashlight and keeps it after respawning.
- Player names aren't shown over fighters in any mode.
- Guns lie on the streets and can be swapped for the one you're holding. In Normal and Zombie Mode guns have magazines: pistol 8 rounds, AK-47 30, shotgun 6, sniper 5 (spare ammo is unlimited). When a magazine runs dry you reload automatically (with an animation: the gun tips down, the magazine drops out and slides back in, then the slide or pump is worked); reload early with R or the ⟳ button.
  - **AK-47:** fast and a little inaccurate.
  - **Sniper:** hold to look through the scope, release to fire. Does 60 damage.
  - **Bazooka:** fires explosive rockets that break buildings. Holds 5 rockets, then you're back to the pistol.
- A Drone you pick up stays with you for the rest of the match.
- Gear on the streets:
  - **🦺 Kevlar vest** (+50 armor) and **⛑ Tactical helmet** (+25 armor): armor takes 60% of each hit until it's used up. It shows as a blue bar under your health.
  - **💥 Flashbang** (carry up to 3): blinds anyone near it who is looking at it when it goes off. A blinded AI can't see you and backs away.
  - **💨 Smoke grenade** (carry up to 3): a cloud lasting about 12 seconds that blocks sight, including the AI's and drones'.

### Zombie Mode (co-op survival)
- Everyone is on the same team: survive 10 minutes on the Zombie Facility map together. Survivors can't hurt each other (bullets and blasts pass through teammates). No zone, no respawns, no zooming.
- **Waves:** 15 zombies per surviving player at the start, then every minute 10 more per minute played, per surviving player (20 each at minute 2, up to 90 each at minute 9). Each wave is let out steadily over its minute; at most 64 walk around at once (48 when a phone is hosting) and the rest wait their turn. They also get tougher and faster as time goes on. The clock shows the wave and how many zombies are alive.
- **Mutation:** anyone killed by a zombie (or by a mutant) rises as a **mutated zombie**: a big, bulky zombie with about 250 HP that hunts the survivors. Mutants can't use guns or pick anything up. Fire swipes with claws, and **CHARGE** (the button that replaces ZOOM, or E / right-click) rams forward towards the crosshair for about 34m, dealing 40 damage to every survivor it hits (6s cooldown). When you mutate, a big "☣ YOU HAVE MUTATED" warning flashes up. A mutant sees in a washed-out, blood-tinged zombie vision, with a faint bloody red glow round the edges of the screen, and a faint trail of red blood scent drifts along the corridors towards the nearest survivor (only that mutant can see it). A mutant that's killed is out for good, and every new round starts everyone human again.
- **Points:** **+10** per zombie, **+500** to a survivor for killing a mutant, **+500** to a mutant for each survivor it kills, **+200** for every survivor still standing when the timer reaches 0. The match ends at 10:00 or when nobody is left unmutated. The end screen ranks everyone by points, and the player with the most points wins.
- Guns (AK-47, Shotgun, Sniper, Bazooka and the **Gatling gun**) lie on the floor and come back every few seconds. The gatling fires a fast stream of bullets with spinning barrels: 100 rounds, then a 5-second reload.
- **Throwables:** 🧨 grenades and 🎆 flares each take one item slot, as a stack (e.g. 🧨×2): tap the slot (or press its number, T for grenades, V for flares) to throw one, and the slot frees up when the stack runs out. More of the same kind stack onto the slot (up to 6). 🍾 Molotovs have their own button instead. Everyone starts with 2 grenades (in slot 1) and 1 molotov. A molotov smashes on whatever it hits and leaves a fire for 8 seconds that burns zombies and mutants (never teammates) and lights up the area around it.
- **Items:** pickups go into 4 slots at the bottom of the screen (like SuperHuman); use one whenever you like by tapping it or pressing 1–4. Pickups (14 at a time): 🦺 Kevlar vest, ⛑ Helmet, ⚔ Sword, 💚 Heal, 👻 Stealth (zombies lose track of you unless they're right next to you), 🥽 Night vision (15s, and zombies glow), 🍯 Sticky bombs (3 throws that cling to zombies, players or walls and blow 5s later), plus:
  - **💥 Shotgun:** fires 8 pellets in a spread. Kills any zombie in one shot up close (within about 14m, but not mutants); weak at range.
  - **🧨 Grenades:** +2 frag grenades (up to 6, in one item slot) that explode 1.8s after you throw them. Tap the slot, or T.
  - **🎆 Flares:** +3 flares (up to 6, in one item slot) that light the area where they land for 15 seconds. Tap the slot, or V.
  - **🍾 Molotovs:** +2 molotovs (carry up to 6). Button 🍾, or X.
- Everyone starts with a 🔦 flashlight, switched on. Turn it off and on with the 🔦 button or L (handy for hiding in the dark).
- AI bots fight alongside you, and turn into mutant bots that hunt you if the zombies get them. Online, the host runs the zombies and everyone sees them move.

### In every mode
- On phones the game is landscape and full screen. On Android (and when it's installed to the home screen) the first tap goes full screen and locks the screen sideways. Where a browser doesn't allow that (iPhone Safari, or inside another app), holding the phone upright turns the whole game sideways so it still fills the screen; just turn the phone.
- Everyone walks at 12.8 m/s, and jumps come back down quicker than they go up (no floaty glide on the way down).
- **Shrinking zone (zone matches):** a purple wall closes in over five stages. You take damage while you're outside it.
- **Building physics:**
  - A floor that has lost most of its blocks gives way, and everything above it falls.
  - Anything no longer connected to the ground falls too.
  - Heavy falling pieces crush the floors below them.
  - Collapses leave rubble piles that stay until you destroy them.
- **AI difficulty:** choose Easy, Normal or Hard.

## Characters

All seven are sculpted in code in `characters.js` (Three.js): smooth, wide bodies made from lofted cross-sections, with armor, clothes and gear that bend to follow the body underneath. Each limb is merged into a few meshes and shared between copies, so a full lobby is much lighter to draw than the old block-built ones. Each is about a player's height, with separately moving arms, legs, head and cape, so they walk, breathe and look around in game. Giant Samurai still uses its own armor.

## Kill feed

Every elimination shows a line under the top banner: **KILLER [weapon] killed VICTIM**, with a small gun silhouette (pistol, AK-47, sniper, shotgun, gatling, bazooka) or an icon for grenades 🧨, landmines 🪤, molotovs 🍾, explosions 💥 and the SuperHuman powers. A small skull with crosshairs after the weapon marks a headshot (it also shows on your HEADSHOT popup). Your own kills and deaths are outlined. The last 4 show, and each fades after a few seconds.

## Deaths in SuperHuman

A fighter who dies bursts into a splash of blood-red pixel cubes that rain down and settle on the ground.

## Kill streaks

Kill fighters without dying in between and a banner pops up in the middle of your screen with a fanfare:

| In a row | Banner |
|---|---|
| 3 | THREE IN A ROW! |
| 5 | ON A RAMPAGE! |
| 7 | HEPTAKILL! |
| 9 | UNSTOPPABLE! |
| 10 | SHARP SHOOTER GOD! |

Dying resets your streak to 0. When someone else hits one, it shows in the kill feed instead ("AI-2 On a rampage!").

## Sound

All sound effects are synthesized in the browser, with no audio files:
- **Weapons:** each one has its own sound.
- **Around you:** bullets whizzing past your head, bullet impacts (not in Normal Mode), explosions and building collapses.
- **Alerts:** kill and elimination cues, a siren when the zone starts shrinking, a buzz while you're outside it.
- **Background:** sound for each map (wind in the City, a low rumble in Tunnels, a humming, dripping Warehouse).
- **Direction and echo:** other fighters' sounds come from their direction, and there's more echo indoors.
- **Mute:** ⚙ › Sound, or M, mutes everything, and the setting is remembered.

## Power-ups

In a match, ⚙ › Info lists just the power-ups that can show up in the mode you're playing.


| Power-up | Effect |
|---|---|
| ⚡ No cooldown | Zoom with no wait for 10s (SuperHuman only) |
| 🌟 Supernova | Explodes around you: damages and burns every enemy within 50m (SuperHuman only) |
| ☣ Poison cloud | One cast: a green poison cloud covers a 60m × 60m square where you aim (up to 30m away) for 8s, hurting everyone inside except you (SuperHuman only) |
| 🌑 Shadow Dash | Replaces Stealth (same icon). Fire to dash up to 30m straight ahead, leaving a dark smoky trail and your shadow standing where you started, tied to you by a wisp of shadow smoke. Fire again within 10s to snap back to your shadow, trailing black smoke (SuperHuman only) |
| 🐉 Fire Dragon | Turn into a huge fire dragon for 20s (you're a normal fighter again if you die and respawn), flying level at the giant samurai's height (no climbing or diving) and 70% faster. Hold fire to breathe flames, red smoky burning pixels that burn anyone caught in them over time. Takes 20% less damage (SuperHuman only) |
| ⚡ Electric balls | One cast: hurls 30 small sparking balls up to 30m ahead. They bounce around for 4s, then settle on the ground for 5s more. Each ball that touches an enemy pops for 5 damage and a 0.5s stun (can't move or attack) (SuperHuman only) |
| 🏹 Whirlwind arrow | Fire to charge for 2s: a magic rune circle hangs in front of you, wind rings spin around you, and a CHANNELING gauge fills under the crosshair. Then a round, 10m-wide whirlwind arrow wrapped in spiralling blue wind flies straight across the whole map in the direction you are aiming. The first breakable block or building it hits is blown away completely (everything within about 18m of its path). After that the hole shrinks and gets more ragged the further it flies, down to roughly the arrow's own width. Anyone it touches takes 45 damage and is blown along with it (SuperHuman only) |
| 💣 Bombs | Explosives that break buildings, 12s |
| ⚔ Sword | Slashes that carve buildings. Kept until another weapon replaces it (not in SuperHuman) |
| 🗡 Mega slash | Your next attack is a 110m slash that cuts through buildings |
| 🕳 Black hole | Next attack opens a giant black hole that pulls everything in (SuperHuman only) |
| 🌕 Energy ball | 3 charges: each attack launches a big bright white ball with a yellow aura that flies to the crosshair and blasts on impact (SuperHuman only) |
| 👺 Giant samurai | For 10s you become a samurai as tall as a building: giant slashes (half Mega slash range, one every 1.5s), 80% less damage taken, zooms stay on the ground (no flying over buildings) and slam the ground where they end. No power-ups while giant (SuperHuman only) |
| 🌋 Magma | One cast: the ground where you aim (up to 30m away) turns into flowing, pixel-y red lava with an uneven, oozing rim over about 50m × 50m for 10s. Anyone standing on it except you burns (about 26 damage a second) and moves 20% slower, while embers rise off it (SuperHuman only) |
| 🔴 Laser beam | Next attack fires a 3s laser beam that follows your crosshair, burning anyone it touches (30 damage per second) and cutting into buildings (SuperHuman only) |
| 🛸 Drone / 🚀 Homing missiles | Normal Mode: a drone that shoots the nearest enemy every 1s at short range, for the rest of the match. SuperHuman: your next attack launches 10 homing missiles (fanned out, all locking on to the same target) that lock on to the enemy in your view closest to your crosshair and chase them, 20 damage each (with no one in view they fly straight) |
| ☄ Meteor shower | Your next attack marks the spot at your crosshair, and 20 meteors rain down on it for 5s (SuperHuman only) |
| 🌪 Firestorm | Your next attack casts a wide fire blast at your crosshair; the flames are then sucked into a fire tornado that lifts, pulls in and burns enemies for 4s (SuperHuman only) |
| 🍯 Sticky bombs | Your next 3 attacks throw sticky bombs that cling to whoever or whatever they hit and explode 5s later (SuperHuman only) |
| 🌩 Lightning | Up to 10 bolts march out in front of you, 20m apart, reaching 200m. Each blasts a small crater, hurts and slams anyone near it, and stops them zooming for 5s (SuperHuman only) |
| 🛡 Shield | Blocks all damage for 2s |
| 💚 Heal | Restores 35 HP |
| 🔮 Domain expansion | Doesn't go off when picked up: your next attack raises a light-purple dome (dark purple outline, a rune circle on top, glowing runes floating on its surface and dark purple lines of light climbing it from the ground) 80m round where you're standing. For 10s nobody inside it but you can use skills, stored power-ups or zooms, and they move 40% slower; guns still work. Anyone sealed sees SEALED and purple screen edges |
| 🌀 Reverse gravity | Doesn't go off when picked up: your next attack raises a mint-green pillar 100m wide where you aim (up to 80m away). Everyone inside but you floats upwards for 2s, then drops. A Giant Samurai is too heavy to lift. SuperHuman only |
| ⏸ Time freeze | Doesn't go off when picked up: your next attack stops time in a 100m-wide faceted, polygon-shaped sphere (light sky blue, dark blue edges, snowflake icons floating round the outside and snow falling inside) up to 80m away where you aim. Everything inside except you (players, bullets, rockets, grenades, zombies) freezes for 2.5s; the sphere and its snow stay on screen for 4s. Only one is ever out on the map at a time |
| 👻 Stealth | Nearly invisible for 10s. Firing briefly gives you away |

## Controls

| Action | Touch | Keyboard / mouse |
|---|---|---|
| Look | Drag the screen or the fire button | Move the mouse (the cursor is captured during a match; click the game to recapture it) |
| Walk | Left stick | WASD or arrow keys |
| Fire / attack | Hold the red button | Hold the left mouse button (or F) |
| Zoom (SuperHuman) | ZOOM button above the fire button (zooms where you're facing) | Right-click or E (zooms where you're facing) |
| Jump | JUMP button | Space |
| Use a stored power-up (SuperHuman) | Tap its slot at the bottom | 1, 2, 3 or 4 |
| Swap weapon (Normal) | SWAP button | G |
| Throw flashbang (Normal) | 💥 button | 1 or Q |
| Throw smoke (Normal) | 💨 button | 2 |
| Flashlight on/off (Deathmatch, Zombie Mode, where everyone starts with one) | 🔦 button | L |
| Mutant charge (Zombie Mode) | CHARGE button | E or right-click |
| Throw a molotov (Zombie Mode) | 🍾 button | X |
| Place a landmine (Normal, Zombie Mode) | 🪤 button (Zombie: its item slot) | B |
| Reload (Normal, Zombie Mode) | ⟳ button | R |
| Throw a grenade / flare (Zombie Mode) | 🧨 / 🎆 buttons | 3 or T / 4 or V |
| Menu (pause, sound, power-up info, leave) | ⚙ button, top left | Esc (also frees the cursor) |
| Pause / resume (solo only) | ⚙ › Pause | P |
| Sound on/off | ⚙ › Sound | M |


_Naming note: the smoke grenade is called **Tear Gas** and the helmet **Tactical Helmet** in game; they work the same as before._
