# 📘 Harong's Adventure (`하롱이의 모험`) — Complete AI Context Handoff

> **Snapshot Version**: `v4.8` (Commercial Edition)
> **Target**: Commercial Google Play Release + Live Web/PWA (`https://jiakim201018.github.io/dalsu_adventure/`)  
> **Audience**: Any AI coding engine or human developer resuming development in a fresh session.

---

## 1. Executive Summary & Origin
**하롱이의 모험 (Harong's Adventure)** began as a collaborative game designed from hand-drawn sketches by an 8-year-old child (protagonist **하롱이**, a cute winged creature with dynamic face bandages when injured, an iconic `으앙!` cave entrance, a giant capsule reward machine, a 2-room hospital with cooking nurses, and a dress-up shop) and evolved into a full-featured, zero-dependency HTML5 Canvas + PWA adventure game preparing for **commercial Google Play release**.

As of **`v4.8`**, the game has completed:
- All 4 adventure worlds (8 stages) + 60 kid-friendly gatekeeper riddles + random camping events + multi-playthrough true ending & Legend VIP Kiosks
- Full cozy village life (5 themed buildings, 5 strolling neighbors, 4-room expandable house with live right-drawer decorator, Mimi recommendations with a shared preview and in-home checkout, kitchen cooking & parties, Designer Mimi studio, 2-room hospital split-stage, pet adoption & dress-up)
- **Zero-scroll left visual preview + pinned right-bottom purchase action dock** across Shop, Interior catalog, and Wardrobe, plus scrollable Legend locked info and unclipped Hospital top dock
- **100% original storybook vector icon & 128px HiDPI Canvas sprite engine** (`js/vector-icons.js`) with **zero OS emoji font dependency**
- **100% commercial IP & trademark cleanup** (zero console/hardware/browser/messenger/franchise trademarks, original 4-color arcade pad)
- **Commercial tactile 3D UI polish** (`css/style.css`) and full automated headless verification across all 17 scenes & 8 modals

---

### The picture book and playable layers

- Fresh slots enter `village` with `opening:true` and temporarily hide the pad. Continue bypasses this sequence. Title replay uses the current slot without resetting progress. The final opening page waits for an explicit tap. The matching morning scene in ending act 6 is cosmetic. Never publish the private portrait reference.
- Each village visit selects another weather type. Draw the neutral G.Book.valley first, then sky objects, facades, precipitation and actors. Never tint the full scene. Windows, proximity doors and street accessories use the same world coordinates. The friend panel is a temporary focus mode with four actions. Preserve the once-per-session gift check.
- Map chapter pictures render at 24 fps. DOM buttons, controller navigation, lock checks and camping use the same stage indices. Keep the header clear of settings.
- The village invitation passes invitedId and roomId=living to home, ahead of random guests. Visits end on leaving home or using the named farewell button. The group farewell ends the party. Mimi remains independent. Home guests retain gift status when changing rooms. A WeakMap keyed by the current player state prevents duplicate solo gifts during repeated invitations. A cooking invitation uses the plated recipe even in the living room until guests move. Further party taps during that visit trigger play for free.
- The five books stay in reading order. Store the selected owned book in `professorBook`. Resolve it with `G.Data.getProfessorLevel(state)` in all four worlds and pose previews. A new purchase selects its book. Older saves use their highest learned level. Only the first purchase raises energy and permanent `smartLevel`.
- Camping uses `#camp-panel` for choices and captions. Skip from the question leaves rewards untouched. Rest grants full energy and 10 coins once. Mountain ramps show a rising arrow.
- Ocean upgrades use a responsive DOM menu. Each card has a 24 fps preview of the next level. Freeze combat time and restore the same choices after pause. Test both sea stages, capped upgrades and the peach fallback.

### Bedtime book and illustrated journeys

- The title and village use the same 2D valley, home and roof. Harong stands on the ground on the title screen. Keep each village name at feet + 9 and clear both edge pads.
- Each world contributes one permanent bookmark on the shared sun-and-moon book roof through `G.Data.isWorldCleared` including older completed runs. Stage one opens a photo, stage two adds a ribbon after the guardian. Tap the roof or living-room frame to choose a photo or open the map. Temporary focus ends on close or scene change.
- Save `memories` with `pinned` (0 for automatic, 1–4 for an available world), `stunt`, `aurora` and `reunion`. Only retain positive achievements. Photos are drawn from these flags and current cosmetics. No pixels or personal images are stored.
- Ramp height and pickups share a distance curve. Check all three stars under boost and one trick per jump. Test manual jumps separately. Keep the two 3600-unit aurora stretches clear of ground obstacles. Verify upward hold, release, assisted easy flight, three-star snow blossom and grounded controls after landing. The two flight launches use a shared quadratic for the sled and snow surface. In both seas, test escorting the calf through the eight-second mark and starting the rescue after it. Approach the calf and follow the arrow. Reaching the mother emits a single wave and adds 20 coins to pending earnings. Never gate survival, upgrades or boss victory on rescue.

### Control colors

- Match the early `only light` meta tag to the CSS color scheme. The touch controller uses fixed-palette canvas bases drawn by `G.Book.drawControls()` at boot. `G.Book.updateControls` updates symbols, touch actions and disabled states. Check data-input for the logical button and data-glyph for the pictogram. Home and village map the bottom button to a hop, with one air tap queued for landing. The landscape street pans past the end buildings to keep the walker between the thumb zones. Keep button hit areas and labels in HTML and switch the resting and pressed canvases via the existing `active` and `lit` classes. The thumb marker follows the same 360° coordinates.
- Compare frozen village, home and quiz scenes in light, dark and automatic dark mode. Test simultaneous steering and jumping, including release. Host-level display filters need a separate device check.

### Responsive story and rewards

- Keep quiz text and reward actions in the DOM. Measure both the nameplate bottom and panel top relative to the canvas so both actors fit. Each riddle starts at selChoice = -1 with uniform colors. Directional input shows a focus outline. Test all 60 riddles.
- The shop’s golden draw and adventure prizes use `G.UI.showPrizes`. Keep card names and counts at 17 CSS pixels or larger, with buttons below the scrollable results. The compact portrait pull button belongs to `GachaScene.renderOverlay`.
- Keep ending page changes inside act 2. Going back or watching a replay must never award another bonus. Insert custom names as text. Test all three endings.
- Hospital uses `G.Book.ward` and animated character layers. The bedside bell is independent of paid treatment. Keep the treatment row horizontal on square displays and the portrait caption below the rooms.

## 2. Repository & Module Map (20 JS Modules, Exact Script Load Order)

All scripts use classic IIFE modules attaching to `window.DalsuGame` (aliased as `G`) so the game runs without any bundler, transpiler, or CORS module restrictions.

**CRITICAL**: Maintain this exact `<script defer>` order in `index.html` AND mirror all files in `sw.js` `ASSETS`:

| Order | File | Global Export / Responsibility |
|---:|---|---|
| 1 | `js/vector-icons.js` | `G.Icons` — **MUST LOAD FIRST.** 195 bespoke storybook vector icons (`#263147` ink, 2-tone cel-shading, glossy highlights) mapping 324 emoji/symbol tokens. Provides DOM `<svg class="gi">` (`replaceHtml`, `setHtmlWithIcons`, `upgradeDomElement`, `uiGlyph`) AND Canvas 2D `128×128` offscreen sprite cache + automatic `CanvasRenderingContext2D.prototype.fillText/strokeText/measureText` rich-text hook (`installCanvasHook`, `patchContext`). |
| 2 | `js/data.js` | `G.Data` — `APP_VERSION = '4.8'`, `SCHEMA_VERSION = 2`, 3-slot `localStorage` persistence (`dalsu_jia_game_slots_v2`) + legacy v1 migration, JSON & `HARONG2-` backup code import/export, optional local `/api/saves` LAN sync, all item/stage/riddle/recipe/interior/pet/difficulty/rank/legend catalogs, economy & progression helpers. |
| 3 | `js/audio.js` | `G.Audio` — 100% procedural Web Audio API synthesizer: 2-voice hummable BGM melodies per world/scene (`village`, `shop`, `hospital`, `cave`, `mountain`, `ski`, `ocean`, `super`, `gacha`, `ending`) + crisp SFX library (`jump`, `coin`, `peach`, `hurt`, `buy`, `bookAha`, `superTransform`, `gachaPop`, `craftDone`, `riddleWrong`, `endingFanfare`, etc.) + mobile audio unlock & interrupted state auto-recovery. |
| 4 | `js/input.js` | `G.Input` — Unified input manager: Keyboard (WASD/Arrows + Space/Enter/Z/X/C/Shift/Esc/Q/E/P + Korean IME Space fallback), Standard XInput & alternate D-Input Gamepads (analog stick radial deadzone + 8-way hat + rumble `vibrate`), True Multi-Touch Virtual Arcade Pad (`touch.identifier` per-finger tracking + generous hitboxes + `pendingPress` 1ms tap latching), and Floating 360° Canvas Drag Joystick (`set360Mode(true)` for World 4 & Home). |
| 5 | `js/dalsu-renderer.js` | `G.Art` — Procedural Canvas vector renderer for Harong (`drawDalsu` with dynamic injury bandages/gauze based on HP ratio, all 20 outfits, 15 wings, 17 accessories, expressions, Super Doctor aura Lv.1–5, weapons), monsters, glowing peach, Doctor Book, speech bubbles (`drawSpeechBubble`), stars, rounded rects (`drawRoundedRect`). |
| 6 | `js/story-art.js` | `G.Book` draws the 2D playable objects, portraits in motion, weather, hospital, play scenes and the family story. |
| 7 | `js/home-renderer.js` | `G.HomeArt` — Procedural 2D house room renderer (`drawHouseRoom2D` supporting all 4 rooms × 8 interior categories = 69 items + Legend VIP items), 12 adoptable pets (`drawPet`) + 8 pet dress-up accessories, furniture/wallart/light thumbnails (`drawInteriorThumb`), 2D Mimi with animated steps and a close-up using the same vector character. Item thumbnails fit individual vector bounds. |
| 8 | `js/world-art.js` | `G.WorldArt` — Adventure vehicles (`drawDalsuCar`, `drawDalsuBoat`, `drawSeatbeltCutin`), Treasure Chest, Mom & Dad Harong (`drawParentDalsu`), 4 World Gems (`drawWorldGem`), 4 Gatekeeper characters (`drawGatekeeper`, including weeping pearl clam!), Rainbow/Legend Cards & Kiosk card-insertion animation. |
| 9 | `js/save-ui.js` | `G.SaveUI` — 3-slot visual Save Manager modal with live animated Harong slot portraits, 2-tap in-app slot deletion, rename/copy, JSON file & `HARONG2-` backup code transfer, optional local Wi-Fi sync buttons (auto-hidden on public static hosting). |
| 10 | `js/scenes-neighbors.js` | `G.Neighbors` — 5 strolling Village Neighbors (personality, greetings, house praise, friendship hearts `0..5`, daily gifts, Canvas neighbor renderer). |
| 11 | `js/scenes-village.js` | Registers `G.Scenes`: `title` (illustrated cover, large logo, 3-difficulty picker and portrait controls), `village` (scrolling 2,100px town with 5 storybook buildings, 2D interactive facades and large nameplates, preserved `으앙!` cave entrance, strolling neighbors), `hospital` (top/bottom Shop-style dock + permanently locked `getStageShiftY()=150` 2-room live stage + rooftop marquee), `shop` (fitting room preview, 2-col shelf, Treasure Workshop, Gold Gacha animated reveal, 1-tap Pets/Dress-up, dynamic Legend VIP Kiosk), `wardrobe` (mirror + pose showcase). |
| 12 | `js/scenes-home.js` | Registers `home` (4 rooms, `#home-hud-bar`, live decorator, Mimi recommendations, rank and parties) and `interior` (6-theme studio preview, room unlocks, catalog and Legend kiosk). |
| 13 | `js/scenes-cooking.js` | Registers `G.Scenes.cooking` — Interactive kitchen cooking minigame (7 ingredients, 7 recipes, interactive stir/season bursts, cute tasting scene, Cooking Party invite). |
| 14 | `js/scenes-worldmap.js` | Registers `G.Scenes`: `worldmap` (4-world 8-stage + Treasure Island progression map) and `ending` (7-act multi-playthrough ending: chest → envelope → two-page letter → family hug → Rainbow Cards → optional third-run Legend Card → waking up). |
| 15 | `js/scenes-gatekeeper.js` | Registers `G.Scenes.gatekeeper` — World-end guardian riddle arena (wrapping DOM quiz and reward controls, actor positions based on measured panel height, 60 randomized kid-friendly riddles across 4 worlds, randomized choice positions, friendly wrong-answer hints, World 4 Weeping Clam pearl tear animation). |
| 16 | `js/journeys.js` | `G.Trips` draws the title, roof and album, runs the ramp, aurora and whale mechanics and creates end-of-trip snapshots. |
| 17 | `js/scenes-adventure.js` | Registers `G.Scenes`: `cave` (World 1 side-scrolling platformer + Super Doctor 8s cut-in), `ride` (World 2 3-lane Mountain Car with seatbelt cut-in, turbo pads & 360° ramp stunts), and `gacha` (giant 596×132 3D arcade pull button + night-carnival capsule reward show). |
| 18 | `js/scenes-worlds-extra.js` | Registers `G.Scenes`: `ski` (World 3 high-speed downhill **Snow Sled** runner with `+3°` tilt, snow-spray rooster tail, double jump, cave slide, Easy auto-ramps vs Normal/Hard yellow diamond signposts) and `boat` (World 4 360° Ocean Arena with auto-weapons, dramatic level-up skill cards, XP magnet, monster swarms, and Colossal 2-Phase Kraken final boss). |
| 19 | `js/scenes-camping.js` | Registers `G.Scenes.camping` — Random inter-stage 4-world campfire event (choice prompt → campfire dinner cooking → cozy tent/sleeping scene → full HP heal + 10 coins). |
| 20 | `js/main.js` | Core game loop (`requestAnimationFrame` with `dt <= 0.05`), scene router (`G.switchScene`), HUD updater (`G.UI`), Canvas-pixel energy bar (immune to mobile Force Dark), Focus Mode controller (`FOCUS_MODE_SCENES`), fullscreen/PWA detector (`isStandaloneApp`, `isDomFullscreen`, `shouldShowFullscreenButton`), all 8 global modals (`openSettingsModal`, `openPauseModal`, `openDefeatAdviceModal`, `openIosFullscreenModal`, `openNewGameModal`, `openNameCreateModal`, `openInteractiveMapModal`, `openPadModal`), Service Worker registration (`updateViaCache: 'none'`). |

### Supporting Files
- `index.html`: 16:9 responsive stage container, single-row top-left HUD, minimal top-right controls, `#home-hud-bar`, `#ui-overlay`, `#touch-controls` (circular joystick + original 4-button `.pad-cluster`).
- `css/style.css`: Full responsive layout system across Desktop, Short Landscape (`orientation: landscape and max-height: 500px`), Portrait (`max-width: 600px`), and Tall/Foldable screens (`max-aspect-ratio: 4/3`) + v4.0 `.gi` vector icon & tactile 3D glossy UI layer.
- `manifest.webmanifest`: Commercial PWA manifest (`display: standalone`, `orientation: landscape`, `categories: ["games", "family", "kids"]`, PNG icons).
- `sw.js`: Network-first with HTTP 200 same-origin offline cache (`dalsu-adventure-v4.8`), never caches `/api/` or error responses.
- `server.js`: Optional local Node HTTP + `/api/saves` LAN dev server (enables dev test buttons in Gamepad modal only when running locally; automatically hidden on static web/store builds).
- `art/` — WebP logo, village facade atlas, four-world backdrop atlas, clinic interior, sunset and family hug. Cache all six offline. The cover and Mimi portrait are drawn live. The older facade and ward illustrations remain reference assets. Playable buildings and both hospital rooms use Canvas paths.
- `icons/`: `dalsu-icon.svg` (archived design), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (also root `apple-touch-icon.png`).

---

## 3. Complete Scene Registry (17 Scenes) & Modals (8 Modals + Save Manager)

### All 17 Registered Scenes (`G.Scenes.*`)
1. `title` — Title showcase, difficulty selector (`easy`/`normal`/`hard`), New/Continue/Fullscreen/Settings buttons and save management via Settings.
2. `village` — 5 landmarks (`interior`, `home`, `cave`, `shop`, `hospital`) + 5 strolling neighbors + pet companion.
3. `home` — 4 expandable T-shaped rooms (`living`, `kitchen`, `playroom`, `garden`) + live right-drawer decorator and Mimi checkout.
4. `shop` — Outfits (20), Wings (15), Accessories (17), Super Doctor Books (5), Adventure Gear (3), Pets (12) + Pet Dress-up (8), Treasure Workshop (12), Gold Gacha, Legend VIP Kiosk (6).
5. `interior` — Designer Mimi Studio (6 preview themes with a trip home), Room Unlocks (4), 8 Interior Categories (69 items), Legend VIP Kiosk (5).
6. `hospital` — Top/bottom Shop-style treatment dock (5 treatments + free emergency water) + live 2-room stage below.
7. `wardrobe` — Owned outfits/wings/accessories/pets/weapons mirror + interactive pose viewer.
8. `cooking` — 7 ingredients, 7 recipes, interactive cooking animation, tasting & friend party.
9. `worldmap` — 4 worlds × 2 stages + Treasure Island node progression map.
10. `cave` — World 1 (`1-1`, `1-2`) platformer adventure + Super Doctor Book (max 1 per stage, 8s duration).
11. `ride` — World 2 (`2-1`, `2-2`) Mountain Car 3-lane adventure + seatbelt cut-in + 360° ramp stunts.
12. `ski` — World 3 (`3-1`, `3-2`) Ice Kingdom downhill **Snow Sled** runner (Easy auto-ramps vs Normal/Hard jump signposts).
13. `boat` — World 4 (`4-1`, `4-2`) 360° Ocean Arena auto-shooter + level-up cards + Colossal 2-Phase Kraken boss (`4-2`).
14. `gacha` — Post-stage giant capsule gacha show (coins, recipes, ingredients, rare items).
15. `gatekeeper` — World-end riddle guardian (`1-2`, `2-2`, `3-2`, `4-2`, 60 total riddles) + permanent World Gem reward.
16. `camping` — Random 4-world campfire event between stages.
17. `ending` — 7-act multi-playthrough ending (1st/2nd/3rd run variations → Rainbow Cards → optional Legend Card → morning at home).

### Mobile settings

Device-wide switches are stored in `harong_controls_v1` independently of player slots. Older installations use the current save’s sound setting as their initial mix. Audio has separate effect and music output gains. Difficulty belongs to the adventure. Play includes touch controls and larger buttons. Sound/display contains fullscreen when allowed and conditional vibration. Gamepad diagnostics require a connected pad or local development server. The family page owns save management. Never reset saves from a controller test.

### 8 Global Modals + Save Manager (`js/main.js` & `js/save-ui.js`)
`openSettingsModal`, `openPauseModal`, `openDefeatAdviceModal` (appears after 2 defeats on same stage), `openIosFullscreenModal` (OS-neutral mobile fullscreen/home-screen guide), `openNewGameModal`, `openNameCreateModal`, `openInteractiveMapModal` (Village Road Map & T-Shaped House Floorplan), `openPadModal`, and `G.SaveUI.open`.

---

## 4. State & Save Schema (`js/data.js`)

Stored in `localStorage['dalsu_jia_game_slots_v2']`:
```json
{
  "schemaVersion": 2,
  "activeSlot": 0,
  "slots": [ { "...PlayerState..." }, null, null ]
}
```

Key fields on `G.state` (`createDefaultState(name)` / `migrateState(raw)`):
- Core: `slotName`, `money`, `energy`, `maxEnergy`, `difficulty` (`'easy'|'normal'|'hard'`), `soundOn`, `playTimeSec`, `updatedAt`, `cavesCleared`, `arrivedByAmbulance`, `savedVersion`
- Cosmetics & Gear: `outfit`, `wings`, `accessory`, `weapon` (`'none'|'star_gun'|'bow'`), `starAmmo`, `arrows`, `medkits`, `smartLevel` (`0..5`), `ownedOutfits`, `ownedWings`, `ownedAccessories`, `ownedBooks`, `pet`, `petAccessory`, `ownedPets`, `ownedPetAccessories`
- House (`state.house`): `unlockedRooms` (`['living', ...]`), `rooms` (per-room 8 slots: `wallpaper`, `floor`, `bed`, `window`, `furniture`, `decor`, `light`, `wallart`), `ownedWallpapers`, `ownedFloors`, `ownedBeds`, `ownedWindows`, `ownedFurniture`, `ownedDecor`, `ownedLights`, `ownedWallart`, `claimedRanks`, `photosTaken`, `partiesHosted`
- Kitchen (`state.kitchen`): `ingredients` map, `unlockedRecipes`, `cookedCount`
- Adventure (`state.adventure`): `highestUnlocked`, `clearedStages`, `endingSeen`, `playthroughs`, `rainbowCards` (`0..3`), `legendCard` (`boolean`), `legendOwnerName`
- Crafting (`state.crafting`): `ownedGems` (permanent World Gems!), `unlockedRecipes`, `craftedItems`
- Neighbors (`state.neighbors`): `hearts` map (`{ neighborId: 0..5 }`)

**Migration** — Retain v1 and v2 storage keys. Migrate only the old default slot names. Keep player names, money and progression for v1+ saves. The original pre-v1 migration initializes the balance to 200. Import both `DALSU2-` and `HARONG2-` codes and export the latter.

---

## 5. Vector Icon & Canvas Sprite Engine (`js/vector-icons.js`)

- **Design Language**: `32×32` coordinate grid, `#263147` dark-navy storybook outline (`sw=2..2.2`), vibrant 2-tone cel-shaded fills, top-left white glossy highlight (`SH(...)`).
- **DOM Pipeline**:
  - `G.UI.showOverlay(html)` automatically runs `G.Icons.replaceHtml(html)` (splits by `/(<[^>]+>)/g` so HTML attributes like `title="..."` and `data-*` are NEVER corrupted).
  - `G.UI.toast(msg)`, `G.UI.setHints(items)`, HUD badges, `HomeScene.syncHomeHudBar`, and `WardrobeScene.nextPose` all use `G.Icons.setHtmlWithIcons(el, text)`.
  - `boot()` calls `G.Icons.upgradeDomElement(document.getElementById('stage-wrap'))` to upgrade initial static HUD markup.
- **Canvas Pipeline**:
  - `G.Icons.installCanvasHook()` patches `CanvasRenderingContext2D.prototype.fillText`, `strokeText`, and `measureText`.
  - Pure text (no icon tokens) hits a fast-path regex check and invokes native `origFillText` directly.
  - Strings containing icon tokens are split into text runs + icon tokens; each icon is lazily rasterized ONCE into a `128×128` offscreen `<canvas>` sprite and blitted with `ctx.drawImage(...)` (honoring `textAlign`, `textBaseline`, `maxWidth`, `globalAlpha`, and transforms).
  - During `strokeText`, icon slots advance cursor width without drawing raw text strokes so crisp cel-shaded sprites sit cleanly on top of outlined titles.

---

## 6. Critical Architecture & UI Invariants (NEVER BREAK!)

1. **Zero OS Emoji Leaks**: Every emoji added anywhere in HTML/JS MUST have an explicit entry in `js/vector-icons.js` (`EMOJI_TO_ICON`). Never add `○`, `△`, `□`, `✕` to `ICON_TOKEN_RE` (preserves Korean `"○○○"` blanks and `>△<` kaomoji).
2. **Zero Trademark / Copyright / Secret Leaks**: Keep all 22+ repo files 100% free of console/hardware/browser/messenger/franchise trademarks and private secrets.
3. **Focus Mode Safety**: `FOCUS_MODE_SCENES` in `js/main.js` is an explicit allowlist of tap-only scenes. Active movement scenes (`village`, `home`, `cave`, `ride`, `ski`, `boat`) NEVER auto-hide virtual touch controls unless temporarily toggled via `G.UI.setFocusMode(true)` (auto-reset on every `switchScene`).
4. **Fullscreen Safety**: Never add `(display-mode: fullscreen)` to `isStandaloneApp()`. Keep `shouldShowFullscreenButton() = isDomFullscreen() || !isStandaloneApp()` so browser fullscreen users always retain an Exit button in Settings/Title.
5. **Hospital Stage Lock & Unclipped Top Dock**: `HospitalScene.getStageShiftY()` stays permanently `150` so neither room jumps vertically. `.hospital-top-dock` auto-sizes without clipping tiles/CTA on desktop/landscape (`max-height: min(42dvh, 224px)` / `46dvh` short landscape), and portrait/foldable viewports (`max-aspect-ratio: 4/3`) dock cleanly at the bottom below the full 16:9 building + rooftop marquee.
6. **Zero-Scroll Left Preview + Pinned Right Buy Dock**: Shop, Interior catalog, and Wardrobe MUST keep `.preview-pane.shop-preview` zero-scroll (`overflow: hidden`) with canvas + `.preview-name-pill` only, while pinning Buy/Equip/Craft CTA buttons inside `.shelf-col > .shelf-action-dock`. `.legend-locked-box` MUST stay scrollable (`overflow-y: auto`) wrapping `.legend-locked-inner`.
7. **Home and studio** — Keep `#home-hud-bar` below the HUD and the live visit controls in `#home-mimi-bar`. The studio and home share `roomPlan` and `showMimiPreview`. Send `roomId` and `tipIdx` to home via `visitHome`. Preview on a copy. Only `applyRecommendation` commits a recommendation. Charge for missing items only, discounting two or more by 10% rounded to the nearest 5. Only the living room uses a bed. The decorator’s `더 사기` opens single-item mode for the current category, excluding Legend items, without leaving home.
8. **Shop & Interior Dynamic Legend Tab**: `[👑 레전드]` appears rightmost before Legend Card is earned, and jumps to index `0` (`.legend-vip-front`) once Legend Card is earned. Always compute tab indices dynamically via `getShopTabs()` / `getInteriorShopTabs()`.
9. **Original Cave Silhouette**: Keep the `으앙!` cave entrance completely unobstructed in `VillageScene`.
10. **Snow Sled Difficulty Mechanics**: Easy (`쉬움`) spawns auto-launch snow ramps; Normal/Hard spawns yellow diamond jump signposts (never fake non-launching ramps).
11. **Service Worker Hygiene & Always-Fresh Docs**: `navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })`; only cache healthy HTTP 200 same-origin (`res.ok && res.type === 'basic'`) responses. Update `AGENTS.md`, `README.md`, `docs/AI_HANDOFF.md`, and `docs/DEV_HISTORY.md` on every release commit.

---

## 7. Google Play Commercial Release Roadmap (Recommended Next Steps)

The current web/PWA build is **v4.8**. Remaining Google Play milestones follow.

1. **Android Packaging (Choose Path A or Path B)**:
   - **Path A — Capacitor Native Android Shell (Recommended for 100% Offline App)**: Wrap the existing static files (`index.html`, `css/`, `js/`, `art/`, `icons/`, `manifest.webmanifest`) into an Android Studio Gradle project (`@capacitor/android`) producing a signed `.aab` (Android App Bundle). Note: `isStandaloneApp()` ALREADY detects `window.Capacitor.isNativePlatform()` and cleanly hides browser-only fullscreen UI!
   - **Path B — Trusted Web Activity (TWA / Bubblewrap)**: Host on HTTPS (`dalsu_adventure`), add `.well-known/assetlinks.json`, generate signed `.aab` via `@bubblewrap/cli`. (`isStandaloneApp()` ALREADY detects `android-app://` referrer!)
2. **Android Store Assets & Adaptive Icons**:
   - Generate Android Adaptive Icon foreground + background layers (based on the new Harong icon), 512×512 Play Store hi-res icon, `1024×500` Feature Graphic, and 4–8 landscape gameplay screenshots (`1280×720` or `1920×1080`) covering Title, Village, Snow Sled / Cave / Ocean Boss, Hospital 2-Room, Home Live Decorator, and Giant Gacha.
3. **Google Play Families Policy & Privacy Compliance**:
   - Review the final package, hosting, permissions, SDKs and save transfer before declaring data handling. Publish a privacy policy with a contact route and retention/deletion details in the app and Play Console. Complete Data safety, content rating and target audience forms against the actual release. Verify Families requirements. Disable development-only LAN tools in distribution builds.
   - The family page explains saves and opens backup and deletion tools. Before submission, add the publisher’s privacy policy and support channel. The local explanation alone is insufficient.
4. **Optional Pre-Launch Gameplay & UX Polish**:
   - Hardware Android Back Button handling (`Capacitor.Plugins.App.addListener('backButton', ...)`) mapped cleanly to closing modals / returning to village / confirming app exit on Title.
   - Lock screen orientation to `sensorLandscape` in `AndroidManifest.xml` (or verify seamless portrait/foldable transition on foldables).
   - Optional Web Audio master volume slider (separate BGM / SFX toggles in Settings).
   - Final physical-device QA matrix (mid-range Android phone, foldable, tablet, Bluetooth gamepad).

---

## 8. Automated Verification Blueprint (Run Before Every Push!)

Any AI agent making edits should run a headless Node verification script checking all 4 commercial release gates:
1. **Syntax & Version Sync**: Parse all 20 `js/*.js` + `sw.js` with `new vm.Script(...)`, parse `manifest.webmanifest` JSON, confirm `APP_VERSION`, `index.html?v=...`, and `sw.js` `CACHE_NAME` + `ASSETS` all match.
2. **IP / Trademark / Secret Audit**: Regex-scan all 22+ source files for zero forbidden console/brand/franchise terms and zero leaked tokens/keys.
3. **100% Vector Icon Coverage**: Extract every `\p{Extended_Pictographic}` & UI symbol across the repo and assert 100% explicit mapping in `js/vector-icons.js` (`EMOJI_TO_ICON`) + zero leaked pictographs after `G.Icons.replaceHtml(...)` + intact Korean `"○○○"` blanks & `>△<`.
4. **Full 17-Scene + 8-Modal Headless Boot**: Use a Node-driven headless browser or load all 20 scripts into a Node `vm` with mocked DOM, Image and `G.Icons.patchContext(mockCtx)`, boot via `DOMContentLoaded`, test legacy save migration, enter/update/draw all 17 scenes (`title`, `village`, `home`, `shop`, `interior`, `hospital`, `wardrobe`, `cooking`, `worldmap`, `cave`, `ride`, `ski`, `boat`, `gacha`, `gatekeeper`, `camping`, `ending`) + open all 8 modals, asserting **0 uncaught exceptions** and **0 raw OS emoji leaks** in DOM or Canvas!
