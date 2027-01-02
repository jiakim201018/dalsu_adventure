# 📘 Dalsu's Adventure (`달수의 모험`) — Complete AI Context Handoff

> **Snapshot Version**: `v4.1` (Commercial Edition)  
> **Target**: Commercial Google Play Release + Live Web/PWA (`https://jiakim201018.github.io/dalsu_adventure/`)  
> **Audience**: Any AI coding engine or human developer resuming development in a fresh session.

---

## 1. Executive Summary & Origin
**달수의 모험 (Dalsu's Adventure)** began as a collaborative game designed from hand-drawn sketches by an 8-year-old child (protagonist **달수**, a cute winged creature with dynamic face bandages when injured, an iconic `으앙!` cave entrance, a giant capsule reward machine, a 2-room hospital with cooking nurses, and a dress-up shop) and evolved into a full-featured, 27,500-line zero-dependency HTML5 Canvas + PWA adventure game preparing for **commercial Google Play release**.

As of **`v4.1`**, the game has completed:
- All 4 adventure worlds (8 stages) + 60 kid-friendly gatekeeper riddles + random camping events + multi-playthrough true ending & Legend VIP Kiosks
- Full cozy village life (5 themed buildings, 5 strolling neighbors, 4-room expandable house with live right-drawer decorator, **live interactive Designer Mimi house visit & 4-step walking interior tutorial**, kitchen cooking & parties, Designer Mimi studio, 2-room hospital split-stage, pet adoption & dress-up)
- **Zero-scroll left visual preview + pinned right-bottom purchase action dock** across Shop, Interior Shop, Consultation Studio, and Wardrobe, plus scrollable Legend locked info and unclipped Hospital top dock
- **100% original storybook vector icon & 128px HiDPI Canvas sprite engine** (`js/vector-icons.js`) with **zero OS emoji font dependency**
- **100% commercial IP & trademark cleanup** (zero console/hardware/browser/messenger/franchise trademarks, original 4-color arcade pad)
- **Commercial tactile 3D UI polish** (`css/style.css`) and full automated headless verification across all 17 scenes & 8 modals

---

## 2. Repository & Module Map (18 JS Modules, Exact Script Load Order)

All scripts use classic IIFE modules attaching to `window.DalsuGame` (aliased as `G`) so the game runs without any bundler, transpiler, or CORS module restrictions.

**CRITICAL**: Maintain this exact `<script defer>` order in `index.html` AND mirror all files in `sw.js` `ASSETS`:

| Order | File | Lines | Global Export / Responsibility |
|---:|---|---:|---|
| 1 | `js/vector-icons.js` | 1,683 | `G.Icons` — **MUST LOAD FIRST.** 195 bespoke storybook vector icons (`#263147` ink, 2-tone cel-shading, glossy highlights) mapping 324 emoji/symbol tokens. Provides DOM `<svg class="gi">` (`replaceHtml`, `setHtmlWithIcons`, `upgradeDomElement`, `uiGlyph`) AND Canvas 2D `128×128` offscreen sprite cache + automatic `CanvasRenderingContext2D.prototype.fillText/strokeText/measureText` rich-text hook (`installCanvasHook`, `patchContext`). |
| 2 | `js/data.js` | 2,285 | `G.Data` — `APP_VERSION = '4.1'`, `SCHEMA_VERSION = 2`, 3-slot `localStorage` persistence (`dalsu_jia_game_slots_v2`) + legacy v1 migration, JSON & `DALSU2-` backup code import/export, optional local `/api/saves` LAN sync, all item/stage/riddle/recipe/interior/pet/difficulty/rank/legend catalogs, economy & progression helpers. |
| 3 | `js/audio.js` | 618 | `G.Audio` — 100% procedural Web Audio API synthesizer: 2-voice hummable BGM melodies per world/scene (`village`, `shop`, `hospital`, `cave`, `mountain`, `ski`, `ocean`, `super`, `gacha`, `ending`) + crisp SFX library (`jump`, `coin`, `peach`, `hurt`, `buy`, `bookAha`, `superTransform`, `gachaPop`, `craftDone`, `riddleWrong`, `endingFanfare`, etc.) + mobile audio unlock & interrupted state auto-recovery. |
| 4 | `js/input.js` | 784 | `G.Input` — Unified input manager: Keyboard (WASD/Arrows + Space/Enter/Z/X/C/Shift/Esc/Q/E/P + Korean IME Space fallback), Standard XInput & alternate D-Input Gamepads (analog stick radial deadzone + 8-way hat + rumble `vibrate`), True Multi-Touch Virtual Arcade Pad (`touch.identifier` per-finger tracking + generous hitboxes + `pendingPress` 1ms tap latching), and Floating 360° Canvas Drag Joystick (`set360Mode(true)` for World 4 & Home). |
| 5 | `js/dalsu-renderer.js` | 2,877 | `G.Art` — Procedural Canvas vector renderer for Dalsu (`drawDalsu` with dynamic injury bandages/gauze based on HP ratio, all 20 outfits, 15 wings, 17 accessories, expressions, Super Doctor aura Lv.1–5, weapons), monsters, glowing peach, Doctor Book, speech bubbles (`drawSpeechBubble`), stars, rounded rects (`drawRoundedRect`). |
| 6 | `js/home-renderer.js` | 2,132 | `G.HomeArt` — Procedural 2D house room renderer (`drawHouseRoom2D` supporting all 4 rooms × 8 interior categories = 69 items + Legend VIP items), 12 adoptable pets (`drawPet`) + 8 pet dress-up accessories, furniture/wallart/light thumbnails (`drawInteriorThumb`), Designer Mimi character art. |
| 7 | `js/world-art.js` | 1,451 | `G.WorldArt` — Adventure vehicles (`drawDalsuCar`, `drawDalsuBoat`, `drawSeatbeltCutin`), Treasure Chest, Mom & Dad Dalsu (`drawParentDalsu`), 4 World Gems (`drawWorldGem`), 4 Gatekeeper characters (`drawGatekeeper`, including weeping pearl clam!), Rainbow/Legend Cards & Kiosk card-insertion animation. |
| 8 | `js/save-ui.js` | 469 | `G.SaveUI` — 3-slot visual Save Manager modal with live animated Dalsu slot portraits, 2-tap in-app slot deletion, rename/copy, JSON file & `DALSU2-` backup code transfer, optional local Wi-Fi sync buttons (auto-hidden on public static hosting). |
| 9 | `js/scenes-neighbors.js` | 431 | `G.Neighbors` — 5 strolling Village Neighbors (personality, greetings, house praise, friendship hearts `0..5`, daily gifts, Canvas neighbor renderer). |
| 10 | `js/scenes-village.js` | 3,918 | Registers `G.Scenes`: `title` (4-world showcase + 3-difficulty picker), `village` (scrolling 2,080px town with 5 storybook buildings, unified 3D signboards, preserved `으앙!` cave entrance, strolling neighbors), `hospital` (top/bottom Shop-style dock + permanently locked `getStageShiftY()=150` 2-room live stage + rooftop marquee), `shop` (fitting room preview, 2-col shelf, Treasure Workshop, Gold Gacha animated reveal, 1-tap Pets/Dress-up, dynamic Legend VIP Kiosk), `wardrobe` (mirror + pose showcase). |
| 11 | `js/scenes-home.js` | 2,560 | Registers `G.Scenes`: `home` (2D free-walk 4-room T-shaped house `living`/`kitchen`/`playroom`/`garden`, DOM `#home-hud-bar` below HUD, **`[🎀 미미 부르기]` live walking Designer Mimi house visit & 4-step interior tutorial via `#home-mimi-bar`**, right-side live `.home-decor-drawer` with smooth `decorCamT` left-room framing, House Pride Rank modal, Home Party) and `interior` (Designer Mimi 6-theme Consultation Studio with right-pinned bulk-buy dock + room unlocks + dynamic Legend VIP Kiosk + zero-scroll left room preview). |
| 12 | `js/scenes-cooking.js` | 583 | Registers `G.Scenes.cooking` — Interactive kitchen cooking minigame (7 ingredients, 7 recipes, interactive stir/season bursts, cute tasting scene, Cooking Party invite). |
| 13 | `js/scenes-worldmap.js` | 1,161 | Registers `G.Scenes`: `worldmap` (4-world 8-stage + Treasure Island progression map) and `ending` (6-act multi-playthrough ending: chest open → letter → Mom & Dad hug evolving across runs 1/2/3 → full-screen "앗!!" Rainbow Card discovery → 3rd-run sky-descending Personalized Legend Card!). |
| 14 | `js/scenes-gatekeeper.js` | 523 | Registers `G.Scenes.gatekeeper` — World-end guardian riddle arena (60 randomized kid-friendly riddles across 4 worlds, randomized choice positions, friendly wrong-answer hints, World 4 Weeping Clam pearl tear animation). |
| 15 | `js/scenes-adventure.js` | 3,972 | Registers `G.Scenes`: `cave` (World 1 side-scrolling platformer + Super Doctor 8s cut-in), `ride` (World 2 3-lane Mountain Car with seatbelt cut-in, turbo pads & 360° ramp stunts), and `gacha` (giant 596×132 3D arcade pull button + night-carnival capsule reward show). |
| 16 | `js/scenes-worlds-extra.js` | 3,036 | Registers `G.Scenes`: `ski` (World 3 high-speed downhill **Snow Sled** runner with `+3°` tilt, snow-spray rooster tail, double jump, cave slide, Easy auto-ramps vs Normal/Hard yellow diamond signposts) and `boat` (World 4 360° Ocean Arena with auto-weapons, dramatic level-up skill cards, XP magnet, monster swarms, and Colossal 2-Phase Kraken final boss). |
| 17 | `js/scenes-camping.js` | 958 | Registers `G.Scenes.camping` — Random inter-stage 4-world campfire event (choice prompt → campfire dinner cooking → cozy tent/sleeping scene → full HP heal + 10 coins). |
| 18 | `js/main.js` | 1,644 | Core game loop (`requestAnimationFrame` with `dt <= 0.05`), scene router (`G.switchScene`), HUD updater (`G.UI`), Canvas-pixel energy bar (immune to mobile Force Dark), Focus Mode controller (`FOCUS_MODE_SCENES`), fullscreen/PWA detector (`isStandaloneApp`, `isDomFullscreen`, `shouldShowFullscreenButton`), all 8 global modals (`openSettingsModal`, `openPauseModal`, `openDefeatAdviceModal`, `openIosFullscreenModal`, `openNewGameModal`, `openNameCreateModal`, `openInteractiveMapModal`, `openPadModal`), Service Worker registration (`updateViaCache: 'none'`). |

### Supporting Files
- `index.html` (128 lines): 16:9 responsive stage container, single-row top-left HUD, minimal top-right controls, `#home-hud-bar`, `#ui-overlay`, `#touch-controls` (circular joystick + original 4-button `.pad-cluster`).
- `css/style.css` (3,107 lines): Full responsive layout system across Desktop, Short Landscape (`orientation: landscape and max-height: 500px`), Portrait (`max-width: 600px`), and Tall/Foldable screens (`max-aspect-ratio: 4/3`) + v4.0 `.gi` vector icon & tactile 3D glossy UI layer.
- `manifest.webmanifest` (40 lines): Commercial PWA manifest (`display: standalone`, `orientation: landscape`, `categories: ["games", "family", "kids"]`, PNG + SVG icons).
- `sw.js` (79 lines): Network-first with HTTP 200 same-origin offline cache (`dalsu-adventure-v4.1`), never caches `/api/` or error responses.
- `server.js` (139 lines): Optional local Node HTTP + `/api/saves` LAN dev server (enables dev test buttons in Gamepad modal only when running locally; automatically hidden on static web/store builds).
- `icons/`: `dalsu-icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (also root `apple-touch-icon.png`).

---

## 3. Complete Scene Registry (17 Scenes) & Modals (8 Modals)

### All 17 Registered Scenes (`G.Scenes.*`)
1. `title` — Title showcase, difficulty selector (`easy`/`normal`/`hard`), New/Continue/Save/Fullscreen/Settings buttons.
2. `village` — 5 landmarks (`interior`, `home`, `cave`, `shop`, `hospital`) + 5 strolling neighbors + pet companion.
3. `home` — 4 expandable T-shaped rooms (`living`, `kitchen`, `playroom`, `garden`) + live right-drawer decorator.
4. `shop` — Outfits (20), Wings (15), Accessories (17), Super Doctor Books (5), Adventure Gear (3), Pets (12) + Pet Dress-up (8), Treasure Workshop (12), Gold Gacha, Legend VIP Kiosk (6).
5. `interior` — Designer Mimi Studio (6 themes + 10% bundle buy), Room Unlocks (4), 8 Interior Categories (69 items), Legend VIP Kiosk (5).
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
17. `ending` — 6-act multi-playthrough ending (1st/2nd/3rd run variations → Rainbow Cards → Personalized Legend Card).

### All 8 Global Modals (`js/main.js` & `js/save-ui.js`)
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

**Migration Guarantee**: `migrateState()` smoothly upgrades any `v1.0`–`v3.7` save into `v4.0` without losing coins, rooms, outfits, pets, or Legend Card status.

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
6. **Zero-Scroll Left Preview + Pinned Right Buy Dock**: Shop, Interior Shop, Consultation Studio, and Wardrobe MUST keep `.preview-pane.shop-preview` zero-scroll (`overflow: hidden`) with canvas + `.preview-name-pill` only, while pinning Buy/Equip/Bulk-Buy CTA buttons inside `.shelf-col > .shelf-action-dock`. `.legend-locked-box` MUST stay scrollable (`overflow-y: auto`) wrapping `.legend-locked-inner`.
7. **Home HUD Isolation & Live Mimi Visit**: Home's 4 action pills (`집 등급`, `꾸미기`, `홈파티`, `미미 부르기`) live in DOM `#home-hud-bar` strictly below `#hud-top-left` (Photo button removed). Calling Designer Mimi spawns her live inside the 2D room with a bottom-center `#home-mimi-bar` tour control bar; she walks beside Dalsu across rooms, gives contextual furniture commentary, cheers during Right-Side Decorator edits, and links directly to her recommended theme in Consultation Studio (`InteriorShopScene.enter({ tipIdx })`).
8. **Shop & Interior Dynamic Legend Tab**: `[👑 레전드]` appears rightmost before Legend Card is earned, and jumps to index `0` (`.legend-vip-front`) once Legend Card is earned. Always compute tab indices dynamically via `getShopTabs()` / `getInteriorShopTabs()`.
9. **Original Cave Silhouette**: Keep the `으앙!` cave entrance completely unobstructed in `VillageScene`.
10. **Snow Sled Difficulty Mechanics**: Easy (`쉬움`) spawns auto-launch snow ramps; Normal/Hard spawns yellow diamond jump signposts (never fake non-launching ramps).
11. **Service Worker Hygiene & Always-Fresh Docs**: `navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })`; only cache healthy HTTP 200 same-origin (`res.ok && res.type === 'basic'`) responses. Update `AGENTS.md`, `README.md`, `docs/AI_HANDOFF.md`, and `docs/DEV_HISTORY.md` on every release commit.

---

## 7. Google Play Commercial Release Roadmap (Recommended Next Steps)

The core web/PWA game is now **v4.0 Commercial Edition** (100% original art, zero trademarks, zero OS emoji dependency, responsive across phones/tablets/foldables). Recommended next milestones to publish on **Google Play**:

1. **Android Packaging (Choose Path A or Path B)**:
   - **Path A — Capacitor Native Android Shell (Recommended for 100% Offline App)**: Wrap the existing static files (`index.html`, `css/`, `js/`, `icons/`, `manifest.webmanifest`) into an Android Studio Gradle project (`@capacitor/android`) producing a signed `.aab` (Android App Bundle). Note: `isStandaloneApp()` ALREADY detects `window.Capacitor.isNativePlatform()` and cleanly hides browser-only fullscreen UI!
   - **Path B — Trusted Web Activity (TWA / Bubblewrap)**: Host on HTTPS (`dalsu_adventure`), add `.well-known/assetlinks.json`, generate signed `.aab` via `@bubblewrap/cli`. (`isStandaloneApp()` ALREADY detects `android-app://` referrer!)
2. **Android Store Assets & Adaptive Icons**:
   - Generate Android Adaptive Icon foreground + background layers (from `icons/dalsu-icon.svg`), 512×512 Play Store hi-res icon, `1024×500` Feature Graphic, and 4–8 landscape gameplay screenshots (`1280×720` or `1920×1080`) covering Title, Village, Snow Sled / Cave / Ocean Boss, Hospital 2-Room, Home Live Decorator, and Giant Gacha.
3. **Google Play Families Policy & Privacy Compliance**:
   - Add a clean static `privacy.html` page explicitly stating: **Zero personal data collected, zero third-party analytics/tracking SDKs, zero ads, 100% local on-device storage only** (huge advantage for Google Play's **Designed for Families / Teacher Approved** review!).
   - Complete Google Play Data Safety form (all "No data collected / shared"), IARC Content Rating (Everyone / ALL), and Target Audience (Ages 6–8 / Family).
4. **Optional Pre-Launch Gameplay & UX Polish**:
   - Hardware Android Back Button handling (`Capacitor.Plugins.App.addListener('backButton', ...)`) mapped cleanly to closing modals / returning to village / confirming app exit on Title.
   - Lock screen orientation to `sensorLandscape` in `AndroidManifest.xml` (or verify seamless portrait/foldable transition on Galaxy Z Fold devices).
   - Optional Web Audio master volume slider (separate BGM / SFX toggles in Settings).
   - Final physical-device QA matrix (mid-range Android phone, foldable, tablet, Bluetooth gamepad).

---

## 8. Automated Verification Blueprint (Run Before Every Push!)

Any AI agent making edits should run a headless Node verification script checking all 4 commercial release gates:
1. **Syntax & Version Sync**: Parse all 18 `js/*.js` + `sw.js` with `new vm.Script(...)`, parse `manifest.webmanifest` JSON, confirm `APP_VERSION`, `index.html?v=...`, and `sw.js` `CACHE_NAME` + `ASSETS` all match.
2. **IP / Trademark / Secret Audit**: Regex-scan all 22+ source files for zero forbidden console/brand/franchise terms and zero leaked tokens/keys.
3. **100% Vector Icon Coverage**: Extract every `\p{Extended_Pictographic}` & UI symbol across the repo and assert 100% explicit mapping in `js/vector-icons.js` (`EMOJI_TO_ICON`) + zero leaked pictographs after `G.Icons.replaceHtml(...)` + intact Korean `"○○○"` blanks & `>△<`.
4. **Full 17-Scene + 8-Modal Headless Boot**: Load all 18 scripts into a Node `vm` with mocked DOM + `G.Icons.patchContext(mockCtx)`, boot via `DOMContentLoaded`, test legacy save migration, enter/update/draw all 17 scenes (`title`, `village`, `home`, `shop`, `interior`, `hospital`, `wardrobe`, `cooking`, `worldmap`, `cave`, `ride`, `ski`, `boat`, `gacha`, `gatekeeper`, `camping`, `ending`) + open all 8 modals, asserting **0 uncaught exceptions** and **0 raw OS emoji leaks** in DOM or Canvas!
