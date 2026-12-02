# The Bean Board animation

The browser player uses the exported Keynote movie as its playback source, preserving the exact motion, 30 fps timing, and soundtrack. The page adds replay, pause, sound, and WebM export controls. The five-color SVG trace is kept alongside the movie as editable vector artwork.

## Play it

Serve this folder locally with python3 -m http.server 8000, then open http://localhost:8000. The 22.6 second video starts muted so browsers can autoplay it. Turn on sound with the control. Export WebM captures the original 1920 × 1080 motion and audio; Chromium-based browsers support capture best.

## Source files

- The Bean Board Animation.key — original Keynote source.
- The Bean Board Animation.mov — exported reference movie.
- bean-board-animation.mp4 — H.264/AAC browser playback version of the movie.
- bean-board-artwork.svg — five-color vector trace of the title card.
- bean-board-artwork.jpg — original Keynote preview image.
- bean-board-audio.m4a — soundtrack extracted from the Keynote file.
- index.html, style.css, app.js — player and controls.

The original Keynote deck and exported movie are kept unchanged.
