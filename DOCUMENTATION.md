# Project Name
**Cvstodia Archives (Blasphemous Save Analyzer)**
A web application that unpacks and analyzes Blasphemous game save files to provide an interactive map, item checklists, and progress tracking for 100% completion.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Library:** React
- **State Management:** Zustand
- **UI/Components:** Lucide React (Icons), `react-zoom-pan-pinch` (for interactive map navigation)
- **Data Processing:** Python (used during development for parsing, decoding, and reverse-engineering the `.save` files)
- **Styling:** CSS Modules / Styled JSX

## Key Features
- **Save File Decoding:** Upload and unpack Base64 encoded JSON `.save` files directly in the browser to extract real-time player progress.
- **Interactive Map:** A fully explorable 1,000+ tile grid of Cvstodia, featuring zoom and pan mechanics.
- **Progress Trackers:** Dedicated checklist hubs for Rosary Beads (50+), Prayers, Relics, and Bones (44).
- **Global Sync:** Uploaded save data persists and synchronizes seamlessly across all feature modules (Map, Beads, Relics, etc.).

## My Role
- Built the frontend architecture from scratch using Next.js and React.
- Reverse-engineered the Blasphemous save file structure using custom Python scripts to accurately map inventory IDs and revealed map cells.
- Developed the interactive map interface and collectible checklists.
- Implemented global state management (Zustand) to parse and distribute the uploaded save data across the application.

## Project Type
Personal Tool / Game Utility

## Client Context
N/A (Developed for the gaming community / personal use for Blasphemous players).

## Outcome or Impact
Built a fully functional, browser-based save analyzer that actively tracks and visualizes game progress without requiring manual data entry.

## Duration
Recent ongoing development (specific dates not recorded).
