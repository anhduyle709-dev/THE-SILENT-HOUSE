# THE SILENT HOUSE

Prototype 0.1 — single-player 3D first-person psychological horror game.

## Run locally
Because the game uses JavaScript ES modules, run it through a local web server rather than opening `index.html` directly.

### VS Code
1. Install the **Live Server** extension.
2. Open this folder in VS Code.
3. Right-click `index.html` → **Open with Live Server**.

### Python
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Controls
- `W A S D`: move
- Mouse: look around (click the game to capture mouse)
- `Shift`: run
- `E`: interact / collect evidence / open doors
- `F`: flashlight
- `Tab`: evidence notebook
- `J`: phone
- `C`: CCTV panel
- `K`: character selection
- `P`: save
- `Esc`: close panels / release mouse

## GitHub Pages
1. Create a new GitHub repository.
2. Upload the contents of this folder (keep `index.html` at repository root).
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**, branch `main`, folder `/ (root)`.
5. Save and wait for the published URL.

## Prototype scope
This is a playable foundation, not the finished full-length game. It currently includes a 3D environment, first-person controls, interactable doors and clues, a notebook, phone and CCTV panels, character selection, a basic pursuit prototype, random atmospheric events and local save data.

The story, characters, locations and case are fictional. Three.js is loaded from jsDelivr, and the title-screen background uses an externally hosted image. An internet connection is needed for those assets.

## Planned architecture for expansion
- `src/core`: game loop, input, scene and save management
- `src/player`: first-person controller, character progression and inventory
- `src/world`: chapter maps, interactions, physics and weather
- `src/horror`: adaptive AI, random events and audio direction
- `src/investigation`: evidence graph, witness dialogue and endings
- `src/ui`: HUD, phone, CCTV, menus and notebook
- `chapters`: story progression and chapter-specific scenes

## Next development milestones
1. Replace prototype geometry with authored modular Vietnamese residential assets.
2. Implement robust collision, door hinges, object physics and navigation.
3. Make character switching story-gated, with persistent character positions and schedules.
4. Add an evidence graph with contradictions, witness trust and branching conclusions.
5. Add spatial audio, weather transitions, stealth states and accessibility settings.
6. Add chapter-specific save checkpoints and multiple authored endings.
