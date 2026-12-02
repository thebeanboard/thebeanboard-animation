# The Bean Board animation

The main page plays the H.264/AAC conversion of the exported Keynote movie at its original frame size, frame rate, timing, and soundtrack. This is the frame-matched version. It includes replay, pause, sound, and WebM export controls.

The separate vector recreation in vector.html rebuilds the major scenes with traced SVG elements. Use it as the editable version; use the main page when exact source motion matters.

## Play it

Serve this folder locally with python3 -m http.server 8000, then open http://localhost:8000. Playback starts muted so browsers can autoplay it. Turn on sound with the control. WebM export captures the reference movie and its soundtrack; Chromium-based browsers support capture best.

## Source files

- The Bean Board Animation.key — original Keynote source.
- The Bean Board Animation.mov — original exported reference.
- bean-board-animation.mp4 — browser-friendly H.264/AAC conversion used for frame-matched playback.
- bean-board-artwork.svg and bean-board-artwork.jpg — vector trace and preview of the original title card.
- bean-board-wordmark.svg, bean-board-cat.svg, bean-board-dog.svg, bean-board-ribbon.svg, bean-board-color-panels.svg — assets used by the vector recreation.
- bean-board-audio.m4a — extracted soundtrack for the vector recreation.
- index.html, video-player.js — frame-matched player.
- vector.html, vector-player.js — editable vector recreation.
