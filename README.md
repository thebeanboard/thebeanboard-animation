# The Bean Board animation

A browser-based title animation built from the original Keynote deck. The player uses a five-color SVG trace of the title card and keeps the original soundtrack, then adds a close-up reveal, a small rotation, a pullback, and a final hold.

## Play it

Serve this folder locally with python3 -m http.server 8000, then open http://localhost:8000. The 22.6 second animation starts on load. Use Sound on, Replay, and Pause to control playback. Export WebM renders a 1920 × 1080, 30 fps video. Chromium-based browsers support the export and soundtrack capture best.

## Source files

- The Bean Board Animation.key — original Keynote source.
- bean-board-artwork.svg — vector trace used by the animation.
- bean-board-artwork.jpg — original raster preview, retained as a reference.
- bean-board-audio.m4a — soundtrack extracted from the Keynote file.
- index.html, style.css, app.js — browser player and animation.

The Keynote file is kept unchanged.
