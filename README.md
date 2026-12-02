# The Bean Board animation

A canvas-based vector recreation guided by the exported Keynote movie. The 22.6 second sequence follows the reference stages: ribbon and rotating title, diagonal color panels, red circle, cat-and-dog lockup, glowing wordmark, and particle dissolve. It holds on black for the remainder of the soundtrack.

## Play it

Serve this folder locally with python3 -m http.server 8000, then open http://localhost:8000. The animation starts muted. Use Sound on, Replay, and Pause to control playback. Export WebM renders a 1920 × 1080, 30 fps video with the soundtrack. Chromium-based browsers support export and soundtrack capture best.

Use the Reference movie link on the player to compare the reconstruction with the exported Keynote movie.

## Source files

- The Bean Board Animation.key — original Keynote source.
- The Bean Board Animation.mov — exported motion reference.
- bean-board-animation.mp4 — browser-friendly version of that reference movie.
- bean-board-wordmark.svg, bean-board-cat.svg, bean-board-dog.svg, bean-board-ribbon.svg — vector elements traced from the movie.
- bean-board-color-panels.svg — color-panel background used in the reconstruction.
- bean-board-artwork.svg and bean-board-artwork.jpg — vector trace and raster preview of the original title card.
- bean-board-audio.m4a — soundtrack extracted from the Keynote file.
- index.html, style.css, app.js — vector player and controls.
