# AGENTS.md — AI Handoff & Engineering Rules for **Harong's Adventure (하롱이의 모험)**

> **Engine-Agnostic Onboarding Guide** — Whether you are running in Antigravity, Claude Code, Codex, Cursor, Gemini CLI, Windsurf, or any other AI coding agent, read this file FIRST before editing code.

## 1. Project Identity & Current Status
- **Title**: **하롱이의 모험 (Harong's Adventure)**
- **Current Version**: **`v5.0` (Commercial Edition)** — `APP_VERSION = '5.0'` in `js/data.js`
- **Primary Goal**: Polish, package, and ship as a **commercial family/kids game on Google Play** (while keeping the live Web/PWA build working seamlessly on desktop, phones, and foldables).
- **Live URL**: `https://jiakim201018.github.io/dalsu_adventure/`
- **Repository**: `https://github.com/jiakim201018/dalsu_adventure` (`main` branch, **PUBLIC** repo!)
- **Tech Stack**: 100% zero-dependency vanilla HTML5 Canvas (`1280×720` logical coordinate space) + CSS3 + ES6 IIFE modules under `window.DalsuGame` (`G`) + Service Worker PWA (`sw.js`, `manifest.webmanifest`) + optional local Node dev server (`server.js`). **No bundler or npm build step required** — opening `index.html` directly or serving via static HTTP works out of the box.

## 2. Read These Deep Docs Before Big Changes
1. **`docs/AI_HANDOFF.md`** — Full architecture, all 22 JS module APIs, all 17 scenes & 8 modals, data schemas, responsive/layout contracts, vector icon engine internals, automated verification blueprint, and the **Google Play Release Roadmap**.
2. **`docs/DEV_HISTORY.md`** — Complete chronological development log (`v1.0` → `v5.0`) explaining **WHY** every tricky layout rule, save migration, audio fix, and gameplay mechanic exists so you never regress solved bugs.

## 3. Non-Negotiable Engineering & Commercial Invariants

### A. Commercial IP, Copyright & Privacy Hygiene (STRICT)
- This is a **PUBLIC commercial-prep repository**.
- **NEVER commit** tokens, API keys, personal credentials, local `saves.json`, or private automation scripts into this repository.
- **NEVER mention** third-party game franchises, hardware trademarks, console button shapes (`✕ ○ □ △`, `L1/R1`), or third-party browser/messenger brands in player-facing code, UI, manifest, or assets.
- Use generic commercial terminology (`게임패드`, `표준 모드 (XInput)`, `호환 모드 (D-Input)`, `기본 웹 브라우저`) and Harong's original 4-color arcade pad (`★ 확인`, `↩ 뒤로`, `✦ 공격`, `♥ 회복`, `LB/RB`).

### B. 100% Original Vector Icon & Canvas Sprite Contract (`js/vector-icons.js`)
- `js/vector-icons.js` MUST always load **FIRST** in `index.html` and be listed in `sw.js` `ASSETS`.
- **ZERO OS/system emoji font rendering**:
  - Every DOM HTML overlay (`G.UI.showOverlay`), toast (`G.UI.toast`), hint bar (`G.UI.setHints`), and dynamic HUD text MUST flow through `G.Icons.replaceHtml(...)` or `G.Icons.setHtmlWithIcons(el, text)` so icons render as unified `<svg class="gi">` vectors.
  - Every Canvas 2D `fillText` / `strokeText` / `measureText` call is automatically intercepted by `G.Icons.installCanvasHook()` to render `128×128` HiDPI offscreen-cached vector sprites.
  - If you introduce ANY new Unicode emoji in code/data, **add an explicit mapping in `js/vector-icons.js` (`EMOJI_TO_ICON` + `ICON_DEFS`)** so zero unmapped emojis leak.
  - **Do NOT add `○`, `△`, `□`, `✕`** to `ICON_TOKEN_RE` — Korean riddle blanks (`"○○○할 새"`) and kaomoji (`>△<`) rely on staying plain text.

### C. Save Data Backward Compatibility (`js/data.js`)
- Existing players have live saves in `localStorage['dalsu_jia_game_slots_v2']` (3 slots, `SCHEMA_VERSION = 2`) and legacy `dalsu_jia_game_save_v1`.
- **NEVER break or wipe existing player saves.** Always add new fields with safe defaults inside `createDefaultState()` and normalize missing fields inside `migrateState()`.
- Keep initial save slots cleanly empty for brand-new players; keep 2-tap in-app slot deletion (reliable in mobile webviews where `window.confirm` can be flaky).

### D. Sacred Layout, Focus Mode & Fullscreen Rules
1. **Top HUD Zero-Overlap**: Top-left HUD (`#hud-top-left`) and Top-right controls (`#hud-top-right`) must NEVER collide with scene banners/buttons. In Home, the 4 action pills live in DOM `#home-hud-bar` strictly BELOW the Energy Bar.
2. **Focus Mode (`FOCUS_MODE_SCENES` in `js/main.js`)**: Uses an explicit **allowlist** of tap-only scenes (`title`, `ending`, `gatekeeper`, `gacha`, `camping`, `worldmap`, `hospital`, `cooking`, `shop`, `interior`, `wardrobe`) + temporary `G.UI.setFocusMode(true)` (auto-cleared on `switchScene`). Active movement scenes (`village`, `home`, `cave`, `ride`, `ski`, `boat`) MUST always keep touch controls visible unless an in-scene drawer like Home Decorator explicitly enables Focus Mode.
3. **Hospital Locked Stage (`js/scenes-village.js`)**: `HospitalScene.getStageShiftY()` MUST stay permanently locked at `150` so the 2 rooms (Left Harong Bed + Right Nurse Room) NEVER jump vertically when opening/closing the menu. On landscape/desktop, `.hospital-top-dock` auto-sizes cleanly without clipping tiles or the CTA button; on portrait/foldable screens (`max-aspect-ratio: 4/3`), it docks cleanly at the bottom below the full 16:9 Hospital facade + rooms.
4. **Shop / Interior Catalog / Wardrobe Split Layout (`css/style.css`, `js/scenes-village.js`, `js/scenes-home.js`)**:
   - The **Left Pane (`.preview-pane.shop-preview`)** MUST remain a **zero-scroll visual preview only** (canvas + compact `.preview-name-pill`).
   - All Purchase / Equip / Craft CTA buttons MUST live pinned at the bottom of the **Right Column (`.shelf-col > .shelf-action-dock`)** so users never have to scroll to buy and text never overflows button bounds.
   - `.legend-locked-box` MUST remain scrollable (`flex: 1; min-height: 0; overflow-y: auto;` wrapping `.legend-locked-inner`) so bottom pips & hints never clip.
5. **Mimi recommendations (`js/scenes-home.js`)** — Share `roomPlan` and `showMimiPreview`. The studio only previews a theme and sends Mimi to the selected unlocked room. Keep `#home-btn-mimi`, the studio visit and decorator `더 사기` in the same home flow. Mimi follows between rooms. Show one clear goal and a large arrow. Confirm bundles or individual items at home, checking ownership, room and balance again before charging.
6. **Fullscreen Escape Guarantee (`js/main.js`)**: Keep `isDomFullscreen()` strictly separate from `isStandaloneApp()`. NEVER check `(display-mode: fullscreen)` inside `isStandaloneApp()` (Android browsers match it while in DOM fullscreen and would falsely hide the Exit Fullscreen button!). `shouldShowFullscreenButton()` MUST remain `isDomFullscreen() || !isStandaloneApp()`.
7. **Preserve Original Cave Entrance (`js/scenes-village.js`)**: Keep the iconic `으앙!` cave hill silhouette 100% unobstructed (never place arches/posts across the front of the cave mouth).
8. **Dynamic Legend VIP Tab Order**: In both Shop (`js/scenes-village.js`) and Interior Shop (`js/scenes-home.js`), `[👑 레전드]` stays far-right BEFORE earning Legend Card and jumps to leftmost index `0` AFTER earning Legend Card.
9. **Snow Sled Easy vs Normal/Hard (`js/scenes-worlds-extra.js`)**: Easy (`쉬움`) uses auto-launch snow ramps (hands-free kid-friendly); Normal/Hard uses yellow diamond jump signposts (no misleading auto-ramps).

10. **Illustrations and legibility** — Precache only runtime illustrations. Keep the v4.8 default Harong silhouette and face, preserve the shared book roof and family pose. Keep the portrait title controls and wrapping DOM quiz readable at phone sizes. Avoid covering resident names with the touch pad. Measure the quiz panel before positioning actors. Use DOM controls for quiz rewards, both prize sheets and ending pages. Use the same 2D Mimi in all sizes via G.HomeArt.drawDesigner. Keep resident labels below their feet and move the edge controls clear of the labels.
11. **Identity and compatibility** — Use 하롱이의 모험 and 하롱이 in game text. Preserve the internal namespace, renderer APIs, storage keys and legacy backup imports.
12. **Jia's dream** — Keep the reference portrait private. Never ship or cache it. Load `js/story-art.js` after the character renderer. The opening belongs to `village` with temporary focus mode. Continue bypasses it. Ending act 6 returns to the bedroom without another payout. All playable objects and characters stay 2D. The free nurse bell, neighbor play and guest reactions must not deduct coins.
13. **Visits and weather** — Keep the neutral valley separate from weather sprites. Preserve foreground colors. A village invitation sends one named friend to the living room for free. Keep guest farewell and Mimi dismissal independent.
14. **Choices** — Start riddles with matching answers and no active choice. Camp and ocean buttons own their entire touch target. Freeze combat during ocean previews. Use the selected owned book through `G.Data.getProfessorLevel` for transformations. Keep `smartLevel` as permanent progress.

15. **Control palette** — Keep `only light` in the document and CSS. `G.Book.drawControls()` paints button bases at boot. G.Book.updateControls changes the pictograms, accessible names and available actions per scene. Keep the green bottom button for jumping in the village, home, cave, car and sled scenes. Queue a single extra hop in the village and home. Retain the DOM hitboxes, accessible labels, pressed states, and simultaneous movement and jump.

16. **Storybook and journeys** — Use G.Trips.cover and G.Pages.cover for the landscape and portrait covers. Keep the sun and moon on the open book. Never paint earned bookmarks into the art. Draw them via G.Trips.bookmark and G.Data.isWorldCleared on the cover and village roof. G.Trips.readAlong uses only unlocked pages and must never award anything or change progress. A first-stage clear unlocks a photo. Keep the album free, preserve the chosen pin and retain the best memories in each save. The sled follows two large curved launch ramps into hazard-free aurora sections. Keep whales in the ocean. Whale rescue is optional and its wave pays once per trip.

17. **Settings** — Device preferences in harong_controls_v1 stay separate from save slots. Keep music and effects independent. Slot removal belongs to Save Manager. Expose gamepad diagnostics only on connection or on the development server.

### E. Version Bump, Cache Busting, Documentation Sync & Release Checklist
Whenever you ship ANY change or new version (`vX.Y`):
1. Update `APP_VERSION` in `js/data.js`.
2. Update `?v=X.Y` query strings on `css/style.css` and ALL `<script>` tags in `index.html`.
3. Update `CACHE_NAME = 'dalsu-adventure-vX.Y'` and all `?v=X.Y` entries in `sw.js` (including any newly added files!).
4. **ALWAYS update the handoff documentation in the same commit**: update `docs/DEV_HISTORY.md`, `docs/AI_HANDOFF.md`, `README.md`, and `AGENTS.md` (whenever architecture, features, or invariants change) so any new AI session or engine always inherits 100% accurate live state!
5. Run a Node verification check (syntax of all JS + `sw.js`, valid `manifest.webmanifest`, 0 trademark/secret leaks across code AND docs, 100% vector icon coverage, headless boot/draw of all 17 scenes + 8 modals — see `docs/AI_HANDOFF.md` §8).
6. Commit cleanly and push to `origin main` (GitHub Pages auto-publishes in ~30–60 seconds).

### F. Native and web boundaries

Keep web sources at the root. The Android shell uses Capacitor 8 and a generated, audited `www/` directory. Keep app and simulation tests out of the web asset list. Follow `docs/ANDROID.md` before changing native behavior. Use a separate QA emulator and never clear a player's saved data. Native releases need explicit approval.

## 4. Quick Local Development Commands
```bash
# Start local dev & LAN test server (http://localhost:8080)
node server.js

# Quick syntax check across all JS files
node -e "const fs=require('fs'),vm=require('vm'); for(const f of ['sw.js',...fs.readdirSync('js').map(x=>'js/'+x)]) new vm.Script(fs.readFileSync(f,'utf8'),{filename:f}); console.log('Syntax OK');"
```
