# Hell Apartment (地狱公寓) - Interactive Web Game

A modern, atmospheric text adventure game based on the novel "Hell Apartment" (地狱公寓). Built with TypeScript, Vite, and a custom engine features sanity mechanics, clue collection, and dynamic audiovisual effects.

## Features

- **Atmospheric Reading**: "Ethereal Gothic" visual style with dynamic fog, text animations, and reading-focused typography.
- **Sanity System**: Your choices impact your mental state (Sanity). Low sanity triggers visual distortions (blur, vignette, red overlays) and heartbeat sound effects.
- **Clue Notebook**: Interactive keywords in the text can be collected to unlock clues and restore sanity.
- **Social Sharing**: End-of-chapter report cards with grades (S/A/B/C) based on your performance.
- **Procedural Interactivity**: The engine automatically injects choices and clues into the novel text, ensuring every chapter is interactive.

## Project Structure

- `src/engine/`: Core game logic (Game loop, State, Audio).
- `src/assets/`: Static assets and the parsed `story.json`.
- `scripts/`: Tools, specifically `parse_novel.js` for converting the text novel into game data.
- `tests/`: Automated verification scripts for game logic.

## How to Run

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start Development Server**:
    ```bash
    npm run dev
    ```

3.  **Build for Production**:
    ```bash
    npm run build
    ```

## Development

- **Parsing Novel**:
  To update the story content, place `《地狱公寓》.txt` in the root and run:
  ```bash
  node scripts/parse_novel.js
  ```

- **Testing**:
  Run the automated stress tests:
  ```bash
  node tests/test_full_playthrough.js
  ```

## Credits

- **Original Novel**: 黑色火种 (Black Fire)
- **Development**: Antigravity AI Agent
