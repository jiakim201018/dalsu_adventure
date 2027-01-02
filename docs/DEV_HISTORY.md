# 📜 Harong's Adventure (`하롱이의 모험`) — Chronological Development History (`v1.0` → `v5.0`)

> Complete milestone log (`1563be8` → `v5.0`).
> Includes **design rationale** and **root causes of solved bugs** so future AI sessions never undo hard-won fixes.

---

## Phase 1 — Initial Prototype & Core Gameplay Foundation (`1563be8` → `4e8b989`)

| Commit | Milestone & Key Decisions |
|---|---|
| `1563be8` | **Initial Release**: Built the 4-world treasure hunt HTML5 game from original child sketches: winged **Harong** with dynamic injury bandages, 1st-world cave platformer, 2nd-world mountain car (with seatbelt cut-in), 3rd-world ice world, 4th-world ocean world, giant capsule gacha, Village (Shop, Hospital, Interior Shop, Home, Wardrobe), Kitchen cooking, Gatekeeper riddles (including World 4 weeping pearl clam!), Treasure Workshop permanent gems, and Mom & Dad hug ending. |
| `71a2c57` | **Mobile Responsive UI & Interactive Hospital**: Fixed preview overflow on narrow phones, made Designer consultation visible on mobile, and revamped Hospital into an interactive room. |
| `860e6ab` | **Clean Initial Save Slots & 2-Tap Deletion**: Kept initial save slots empty for brand-new players and replaced flaky mobile `window.confirm` deletion with reliable 2-tap in-app confirmation. |
| `3ec1aed` | **Distinct World Gameplay Identities**: Upgraded World 2 car 360° stunts, World 3 high-speed downhill obstacle runner, and World 4 360° ocean arena auto-shooter finale. |
| `8b811da` | **Crisp Home-Screen App Icons**: Added dedicated PNG `apple-touch-icon.png` (180×180), `icon-192.png`, and `icon-512.png` so mobile "Add to Home Screen" displays Harong's icon instead of a letter monogram. |
| `a1a8cd1` | **True Multi-Touch & Jump Responsiveness**: Rewrote right/left touch controls using independent `touch.identifier` tracking + `pendingPress` 1ms tap latching + jump buffering + smooth slide-to-jump transitions so left movement + right jump/slide work simultaneously on all mobile browsers. |
| `0d155d4` | **Random 4-World Campfire Camping Event**: Added optional inter-stage camping choice ("오늘은 시간이 늦어 캠핑하고 가시겠습니까?") with world-themed campfire cooking, cozy sleeping animation, full HP heal, and +10 coins. |
| `9a9ea52` | **4-Stage Energy Bar Color & Zero-HP Clamp**: Fixed HUD energy bar transitioning across 4 vivid states (Full Green → Hurt Lime-Gold → Mid Orange → Low Pulsing Red) and prevented zero-energy save softlocks. |
| `313578a` | **360° Floating Canvas Drag Joystick**: Upgraded World 4 sailing feel with touch-anywhere floating canvas joystick, analog radial deadzone rescaling, water wake particles, and tight camera tracking. |
| `d63ce00` | **Ending Letter Stationery Polish**: Fixed line spacing and signature breathing room on the Treasure Island family letter. |
| `968c524` | **Mobile Audio Unlock & Recovery**: Fixed silent audio on mobile webviews/browsers via gesture-bound `AudioContext.resume()`, playback session activation, interrupted state recovery, and phone-speaker gain tuning. |
| `38d8a03` | **4-World Title Showcase & World 4 Power Spikes**: Revamped Title screen to preview all 4 worlds and made World 4 ocean weapon evolutions feel dramatically stronger within a short 1–2 minute run. |
| `e992a9d` | **Warm Hummable BGM & Soft Marimba SFX**: Softened harsh star-pickup SFX into warm marimba chimes and composed pleasant 2-voice hummable BGM melodies for all themes. |
| `37a0cfd` | **Instant 360° Reversal & Bigger Ocean Swarms**: Removed sluggish drag inertia on touch reversals (`dot < -0.32` origin snap + uniform 100% speed past deadzone) and boosted World 4 enemy swarms to match stronger weapon evolutions. |
| `6b504b3` | **Crisp 8-Second Super Doctor Mode**: Tuned Super Doctor transformation duration from 20s to a punchy, high-excitement 8 seconds across all worlds. |
| `4244c77` | **Difficulty System, House Pride Ranks & 5 Neighbors**: Added Easy/Normal/Hard difficulty settings, 8-tier House Pride Ranks with visitor bonuses, and 5 interactive strolling Village Neighbors (`scenes-neighbors.js`). |
| `a835073` | **Mobile Force-Dark Energy Bar Fix & 2-Defeat Advice**: Rendered the HUD Energy Bar on an HTML5 `<canvas>` (`#hud-energy-canvas`) so mobile Force Dark Mode can NEVER turn the energy bar black; added Title difficulty picker, adventure Pause modal, and friendly 2-defeat Easy-mode suggestion modal. |
| `6a01c07` | **2D Multi-Room House & Pets**: Reordered Village buildings logically, upgraded Home into a cozy 2D free-walk 4-room expandable house, and added adoptable Pets, Home Parties, and luxury coin sinks. |
| `0bfff54` | **Colossal 2-Phase Kraken Final Boss**: Added an epic multi-phase Kraken boss finale to Stage 4-2 and balanced ocean bubble visibility. |
| `4e8b989` | **`v1.0` Official Release**: Added version tracking (`APP_VERSION`), rebalanced coin economy, and added safe pre-v1.0 coin migration (200 coins). |

---

## Phase 2 — UX Refinement, Kids Accessibility & Multi-Playthrough Loop (`v1.1` → `v2.5`)

| Version / Commit | Key Improvements & Solved Issues |
|---|---|
| `v1.1` (`d919ee5`) | Transparent pet/interior thumbnails, 1-hop T-shaped hub rooms (Living Room connects directly to Kitchen, Playroom, Garden), lighting & wall-art categories, 12 new dress-ups, friend Cooking Party, right-side Neighbor Chat card, visual Gacha. |
| `v1.2` (`5019bc4`) | Removed dev jargon for kid-friendly Korean copy; slimmed top HUD to single-row zero-overlap layout. |
| `v1.3` (`5604e10`) | Ultra-clean Title screen with oversized buttons, hidden touch controls on Title, mobile fullscreen guide modal. |
| `v1.4` (`d9d5b34`) | Full-screen animated Gold Gacha capsule reveal show inside Shop with large visual prize cards. |
| `v1.5` (`8438258`) | Live town & T-shaped house floorplan mini-maps and interactive Character Name Creator modal for new games. |
| `v1.6` (`1b924d2`) | Elevated "Return to Main Screen" and "Fullscreen" hero buttons to the top of Settings modal with compact difficulty pill row. |
| `v1.7` (`f843d72`) | Replaced cluttered on-canvas mini-maps with crisp top-right `[🗺️ 지도]` HUD button opening full-size interactive Village & House Floorplan fast-travel modals. |
| `v1.8` (`21a16ad`) | Added sleek themed finish portals (crystal cave exit, checkered racing gantry, winter crystal finish arch). |
| `v1.9` (`eb57344`) | Audited and removed adult-oriented puns from riddles; expanded to **60 fun 7-year-old-friendly Gatekeeper quizzes** (15 per world). |
| `v2.0` (`1f2eff4`) | Redesigned Hospital into clean 2-room layout (Left Harong Bed, Right Nurse Room) and implemented semver save migration. |
| `v2.1` (`b67e880`) | Built dedicated **Designer Mimi Consultation Studio** in Interior Shop with 6 visual full-room themes, 1-tap individual item buy, and 10% off bulk theme bundle purchase. |
| `v2.2` (`41b494e`) | Implemented **Multi-Playthrough True Ending Loop**: Runs 1/2/3 feature distinct family ending variations → full-screen "앗!!" **Rainbow Card** discovery (3 slots) → sky-descending **Personalized Legend Card** unlocking secret **Legend VIP Kiosks** in both Shop (6 exclusive items) and Interior Shop (5 exclusive items). |
| `v2.3` (`f5b7f23`) | Kid-friendly mobile touch UI overhaul (oversized 40–44px buttons, spacious 2-row tab headers, 2-col tile grids), 5 new pets, and simple 1-tap Pet Adopt / Pet Dress-Up switch. |
| `v2.4` (`31cb8db`) | Added safety-first allowlist **Focus Mode (`FOCUS_MODE_SCENES`)** hiding virtual controls on tap-only scenes (`title`, `ending`, `gatekeeper`, `gacha`, `camping`, `worldmap`, `hospital`, `cooking`, `shop`, `interior`, `wardrobe`) while keeping movement scenes 100% protected. |
| `v2.5` (`62f8225`) | Auto-detected installed PWA & native shells (`isStandaloneApp()`) to hide browser-only fullscreen UI in standalone app mode. |

---

## Phase 3 — Visual & Layout Polish Surge (`v2.6` → `v3.7`)

| Version / Commit | Key Improvements & Never-Regress Lessons |
|---|---|
| `v2.6` (`bf7039a`) | **Deluxe Capsule Gacha Show**: Replaced small trigger with a colossal `596×132` 3D arcade pull button & night-carnival spotlight reveal. |
| `v2.7` (`4dab36b`) | **Android Fullscreen Exit Fix & SW Hardening**: *Root Cause*: Android browsers match `(display-mode: fullscreen)` while in DOM Fullscreen API, causing `isStandaloneApp()` to falsely hide the Exit Fullscreen button. *Fix*: Removed `(display-mode: fullscreen)` from `isStandaloneApp()`, separated `isDomFullscreen()`, added `shouldShowFullscreenButton() = isDomFullscreen() || !isStandaloneApp()`, wired `fullscreenchange` live sync, registered `sw.js` with `updateViaCache: 'none'`, and cached only HTTP 200 same-origin responses. |
| `v2.8` (`c4ed424`) | **Dynamic Legend VIP Tab Placement**: Kept `[👑 레전드]` rightmost before Legend Card is earned, and moved it to index `0` (`.legend-vip-front`) immediately after earning Legend Card in both Shop and Interior Shop. |
| `v2.9` (`e6aa47d`) | Removed corner exit-fullscreen pill during active gameplay for pure fullscreen immersion (exit stays accessible in Title & Settings). |
| `v3.0` (`c2692fa`) | **Zero Top-HUD Overlaps Across Every Scene**: Moved Home's 4 action pills to dedicated DOM `#home-hud-bar` strictly below `#hud-top-left`, shifted Gacha bonus pill (`x=936, y=118`) and all scene headers into safe zones. |
| `v3.1` (`41588b2`) | **Hospital Split-Stage Dock**: Unified Hospital top menu with Shop-style tabs/cards while keeping both live animated rooms visible below, plus Nurse prop reactions on click. |
| `v3.2` (`85e2c6a`) | **Live Right-Side Home Decorator Drawer**: Converted Home Decorator into a sleek right-side drawer (`.home-decor-drawer`) with smooth `decorCamT` camera pan framing the entire decorated room on the left in real time, plus Focus Mode hiding the joystick while decorating. |
| `v3.3` (`d66990e`) | **Ice Kingdom → High-Speed Downhill Snow Sled**: Replaced Ski with a dynamic downhill **Snow Sled** (`+3°` downhill tilt, alpine pines, speed lines, continuous snow-spray rooster tail, wordless visual cues). |
| `v3.4` (`eaa90e8`) | **Hospital Stability Across Portrait/Fold/Landscape**: Permanently locked `HospitalScene.getStageShiftY() = 150` so rooms NEVER jump vertically; added complete storybook rooftop facade & live Treatment Marquee (`drawHospitalRooftop`); docked Hospital menu cleanly at bottom on `max-aspect-ratio: 4/3` portrait/foldable screens. |
| `v3.5` (`83b9ed8`) | **Snow Sled Easy vs Normal/Hard Jump Cues**: Easy (`쉬움`) uses hands-free auto-launch snow ramps for young kids; Normal/Hard replaces ramps with crisp yellow diamond alpine jump signposts (`drawJumpSignpost`, zero misleading non-launching ramps). |
| `v3.6` (`c57d924`) | **Unified Storybook Village Architecture**: Upgraded all 5 Village buildings with distinctive storybook silhouettes and unified large 3D signboards aligned at `y=246..250`. |
| `v3.7` (`0794d95`) | **Preserved Original `으앙!` Cave Entrance**: Removed obstructing front archway so the iconic child-drawn cave hill & `으앙!` speech bubble stay 100% unobstructed, placing signboard posts behind the hill with glowing cave crystals along the outer base. |

---

## Phase 4 — Commercial Google Play Preparation (`v4.0`)

| Version / Commit | Key Improvements |
|---|---|
| `v4.0` (`993f956`) | **Commercial Edition Overhaul**: <br/>1. Built `js/vector-icons.js` (**195 bespoke storybook vector icons** covering **324 emoji/symbol tokens**) compiling into both DOM `<svg class="gi">` and `128×128` HiDPI offscreen-cached Canvas 2D sprites (`fillText`/`strokeText`/`measureText` hook) — **0% OS emoji font reliance**.<br/>2. **100% IP & trademark cleanup**: Removed all console/hardware/browser/messenger/franchise names and external button symbols (`✕ ○ □ △`, `L1/R1`), introducing Harong's original 4-color glossy arcade pad (`★`, `↩`, `✦`, `♥`, `LB/RB`) and OS-neutral copy.<br/>3. **Commercial 3D UI Polish (`css/style.css`)**: Added tactile 3D glossy highlights, `#263147` storybook borders, `@keyframes cardPopIn`, spring button press feedback, and Google Play store categories (`games`, `family`, `kids`) in `manifest.webmanifest`.<br/>4. Verified 4/4 automated commercial audits: 0 syntax errors, 0 trademark/secret leaks across all 22 files, 100% vector icon coverage (0 DOM/Canvas OS emoji leaks), and all 17 scenes + 8 modals + legacy save migration passing headless runtime tests. |
| `docs` (`df01b9c`) | **Cross-AI Engine Handoff Suite**: Added `AGENTS.md`, `CLAUDE.md`, `docs/AI_HANDOFF.md`, `docs/DEV_HISTORY.md`, and updated `README.md` so any AI coding agent or human developer can resume development cleanly. |
| `v4.1` | **Commercial Shop/Hospital/Legend UX Polish & Live Designer Mimi House Tutorial**:<br/>1. **Zero-Scroll Left Preview + Pinned Right Buy Dock**: Refactored Shop, Interior Shop, Consultation Studio, and Wardrobe so the left `.preview-pane` shows ONLY a clean, non-scrolling visual preview (`canvas` + compact `.preview-name-pill`), while concise item descriptions & Buy/Equip/Craft/Bulk-Buy CTA buttons stay permanently pinned at the bottom of the right column (`.shelf-col > .shelf-action-dock`).<br/>2. **Fixed All Clipping & Overflow Bugs**: Made `.legend-locked-box` smoothly scrollable (`flex: 1; min-height: 0; overflow-y: auto` with `.legend-locked-inner`); increased `.hospital-top-dock` headroom & non-shrinking horizontal tiles so the top Hospital menu never clips; shortened & moved Consultation Studio's bulk-buy ("다사기") button into the spacious right dock with clean wrapping so text never overflows.<br/>3. **Replaced Home `[📸 사진]` with `[🎀 미미 부르기]` Live Walking Interior Tutorial**: Summons Designer Mimi directly into Harong's 2D house to walk side-by-side across unlocked rooms, guide players through a 4-step live interior tutorial (`#home-mimi-bar`), give contextual commentary near beds/furniture/doors, cheer in real time during Right-Side Decorator edits, and jump directly to her recommended theme in Consultation Studio (`InteriorShopScene.enter({ tipIdx })`).<br/>4. Embedded mandatory doc-sync rule in `AGENTS.md` so every future update keeps handoff docs up to date. |


## Phase 5 — Harong’s Adventure (v4.2)

- Jia named Harong for the wish that a day could last longer, with time for more play and adventures. Updated player text, the title, install icons and exports while preserving existing storage keys, custom names and older backup imports.
- Added an illustrated cover and lettering, village facades, four world backgrounds, Mimi portrait and app icon. The animated character retains equipment, expressions and injury states. The service worker caches the artwork.
- Enlarged resident labels and menu controls, shortened instructions and moved questions, hints and answers into a responsive DOM panel. Added separate title controls below the portrait stage.
- Replaced the numbered tour with a recommendation, preview and choice. Both entrances share the same preview. Purchases happen at home, so the selected theme and room survive the trip and the decorator’s more-items button keeps Mimi in the room. Recheck ownership and funds on confirmation and skip beds outside the living room.


## Phase 6 — Storybook finale and readable rewards (v4.3)

- Measured the quiz panel to keep Harong and all four guardians visible with hints. Shortened long answers and gave the reward action its own wrapping button.
- Shared one illustrated Mimi between the studio and the moving home character. Added animated steps, more space around Harong and a larger tap area.
- Repainted the two hospital rooms. Retained the existing cast, treatment effects, fixed stage offset and emergency water. Added a portrait dialogue area and a compact treatment row for foldables.
- Added a golden machine preview and a shared DOM prize sheet for golden and adventure draws with readable counts, names, prices and actions.
- Added the sunset treasure island, two pages of family letters per run and an illustrated reunion. Preserved card progress, replay behavior, save schema and backup imports.
- Cached the three new illustrations and synchronized the PWA version.


## Phase 7 — Jia’s long day (v4.4)

- Added a six-page bedtime prologue to fresh games and a replay on the title screen. Continue loads directly. The cave, map chapters, gifts, letters and morning scene bring the family story back to the same book and bedroom.
- Added the shared Canvas module `js/story-art.js`. Keep painted backgrounds and portrait close-ups. Moving Mimi, village buildings, doors, windows, weather props, hospital furniture and book scenes are drawn in 2D.
- Village visits rotate among sun, rain, falling petals and snow. Each neighbor plays, reacts to house visits and can give the existing once-per-session gift. The bedside bell starts three free rounds, independent of the six treatment options.
- Updated the four-color pad and joystick with Harong's halo and wings. Replaced the small map targets with four illustrated chapters and eight stage buttons, plus the treasure island.
- Four room-specific parties use distinct props. Direct guest taps trigger play. Repeat party presses during the same visit start a group celebration without another fee. Catalog samples fit each item's silhouette and distinguish placed and owned items.
- Checked eight viewport sizes including the short 4:3 clinic dock, all 69 catalog previews, 60 riddles, 17 scenes, three endings, legacy saves and offline startup. Excluded the private portrait from static serving and version control.

## Phase 8 — Invitations and illustrated choices (v4.5)

- Separated the valley from animated sun, cloud and precipitation layers. Removed the full-screen tint. Kept adventure paintings intact.
- Replaced house praise with a free invitation for the chosen neighbor. Guests follow between rooms and say goodbye with hearts. Repeat solo visits share a gift limit for each friend during play.
- Replaced the camping notice with two buttons and one short caption per scene. Added an animated launch arrow to mountain ramps. Enlarged gatekeeper names and actors, with uniform initial answers and a directional focus outline.
- Added six animated ocean upgrade previews. Suspended combat while choosing. Preserved the chosen set across pause and resumed the touch controls after selection.
- Added a saved choice among books already read. Older saves default to the highest learned transformation. Selecting a book again costs nothing and preserves energy, ownership and progression.
- Checked eight viewport sizes, all riddles with hints, all four camping themes, both ocean stages, invitation and farewell flows, old saves and four-world transformation pickups.

## Phase 9 — Stable touch controller colors (v4.6)

- Painted the joystick, arrows, thumb marker, halo and four action buttons as high-resolution canvas sprites so mobile recoloring of CSS and inline icon fills cannot recolor individual parts of the pad. Kept the DOM hit areas and input handling.
- Made the light color scheme explicit on game elements. Compared browser color modes and checked simultaneous direction and action input on four viewport sizes. Mountain gameplay stays unchanged.

## Phase 10 — Four stars for home (v4.7)

- Rebuilt the cover with Harong standing beside Tori, the actual village house and its four stars. Both consultation views draw the same animated 2D Mimi as the room. Retired both baked character images from the offline cache.
- Kept nameplates below residents and adjusted landscape controls. Each cleared guardian lights a permanent roof star. The story and family letter connect the stars to home. The roof and living room open an album that can pin any unlocked scene.
- G.Trips shares the mountain jump arc with its collectibles and adds branching ramps, a companion, optional stunts and a rainbow crossing. Two flight stretches paint an aurora on each sled course. The optional whale reunion rewards one rescue wave per sea outing. These trips end with illustrated snapshots.
- Verified both mountain stages at 20, 30, 60 and 120 Hz on all three difficulties, both sled paths, both seas, legacy and pinned memories, responsive controls and offline startup. Reviewed the settings menu and documented store-readiness gaps in the handoff.

## Phase 11 — The bedtime book and mobile controls (v4.8)

- Reproduced the ocean freeze when the escort speech timer crossed eight seconds. Read foundAt from the current whale family in the draw routine. Retested both seas before, across and after the threshold.
- Redesigned the two airborne sled sections with curved launch ramps, snow blossoms and eased landings. Kept ordinary obstacle ramps and manual signs difficulty-specific.
- Drew one open book with a sun and moon on the title and in the village. The opening, guardian gifts, living room album and family letter connect each world to its own ribbon bookmark. Old progress and pinned photos carry over.
- Restored bottom thumb controls. The village camera allows walking beyond the outer houses while keeping names below the characters. Changed action pictograms and availability with the scene. Buffered one more hop when tapping in midair.
- Split device preferences into play, sound/display and family sections. Separated audio gains and removed the reset shortcut from controller testing. Checked touch combinations, preference persistence and empty saves.

## Phase 12 — A shared picture book and offline Android shell (v4.9)

- Reused Harong's face, scarf, wings and halo for the cover, icon, pop-up house and island embrace. Added shared ink paths, crystal facets and chapter ribbon marks.
- Reproduced different outcomes at low display rates. Adventures now advance in 1/60 second steps. A short press survives skipped frames and pauses discard stale input.
- Early returns settle collected coins. Memories persist at stage clear. Failed saves and imports report failure.
- Limited server paths and isolated optional development features. Offline updates wait for complete assets and existing tabs.
- Android uses Web Audio directly. A duckable audio focus request leaves active input intact. Home, pause and an actual loss of focus still clear pressed actions.
- Added the Capacitor Android shell, app state and back handling, document export, package checks and test-only device automation. See [Android development](ANDROID.md).

## Phase 13 — Jia’s red ribbon (v5.0, 2027-01-02)

- Connected the wish for a longer day, the transformation, the four worlds and the family’s letter with the sun, moon, stitched quilt and red scarf. Composed a separate square cover for tall screens. Render earned ribbons from save data so the cover cannot promise unearned progress.
- Reworked the valley, four fields, facades, interiors and keepsakes around the same story. Retained Harong’s playable silhouette and equipment, the cave entrance, weather, interactions and collision geometry.
- Let each chapter end on its own illustration with the HUD hidden. Separate ordinary crossings from optional stunt, snow blossom and whale reunion memories. The family embrace and morning scene echo the opening bedroom.
- Added a read-along in the existing album. It selects unlocked pages directly from the current slot so rereading cannot grant rewards. Save schema 2 is unchanged.
- Replaced pixel inspection in the interior preview after it failed in the offline file build. Added offline tests for image decoding, page order, button bounds, progress and controls across six sizes.
