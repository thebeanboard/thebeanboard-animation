(() => {
  const canvas = document.querySelector(".animation");
  const context = canvas.getContext("2d");
  const soundtrack = document.querySelector("#soundtrack");
  const status = document.querySelector("#status");
  const pauseButton = document.querySelector("#pause");
  const soundButton = document.querySelector("#sound");
  const exportButton = document.querySelector("#export");
  const artwork = new Image();

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const DURATION = 22633;
  const segments = [
    [0, .12, 3.35, 15, 0, 0],
    [.12, .34, 1, 0, 0, 0],
    [.34, .46, 1, 0, 0, 0],
    [.46, .62, 1, 0, -.1, 0],
    [.62, 1, 1, 0, -.1, 0]
  ];

  let elapsed = 0;
  let previousFrame = 0;
  let paused = false;
  let soundOn = false;
  let animating = true;

  artwork.src = "bean-board-artwork.svg";

  function ease(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function transformAt(progress) {
    const segment = segments.find(item => progress <= item[1]) || segments[segments.length - 1];
    const index = segments.indexOf(segment);
    const start = index === 0 ? [3.45, -13, 0, 0] : segments[index - 1].slice(2);
    const end = segment.slice(2);
    const local = ease((progress - segment[0]) / (segment[1] - segment[0]));
    return start.map((value, i) => value + (end[i] - value) * local);
  }

  function draw(progress) {
    context.fillStyle = "#c62680";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    if (!artwork.complete || !artwork.naturalWidth) return;

    const [scale, degrees, shiftX, shiftY] = transformAt(progress);
    context.save();
    context.translate(WIDTH * (.5 + shiftX), HEIGHT * (.5 + shiftY));
    context.rotate(degrees * Math.PI / 180);
    context.scale(scale, scale);
    context.drawImage(artwork, -WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT);
    context.restore();
  }

  function syncAudio() {
    if (!soundOn) return;
    soundtrack.currentTime = Math.min(elapsed / 1000, soundtrack.duration || DURATION / 1000);
    if (paused || elapsed >= DURATION) soundtrack.pause();
    else soundtrack.play().catch(() => {});
  }

  function updateButtons() {
    pauseButton.textContent = paused ? "Resume" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    soundButton.textContent = soundOn ? "Sound on" : "Sound off";
    soundButton.setAttribute("aria-pressed", String(soundOn));
  }

  function tick(now) {
    if (animating && !paused) {
      if (previousFrame) elapsed = Math.min(DURATION, elapsed + now - previousFrame);
      if (elapsed >= DURATION) {
        animating = false;
        soundtrack.pause();
        status.textContent = "Finished · Replay to watch again";
      }
    }
    previousFrame = now;
    draw(elapsed / DURATION);
    requestAnimationFrame(tick);
  }

  function replay() {
    elapsed = 0;
    previousFrame = 0;
    paused = false;
    animating = true;
    status.textContent = "Playing";
    if (soundOn) {
      soundtrack.currentTime = 0;
      soundtrack.play().catch(() => {});
    }
    updateButtons();
  }

  document.querySelector("#replay").addEventListener("click", replay);
  pauseButton.addEventListener("click", () => {
    if (elapsed >= DURATION) {
      replay();
      return;
    }
    paused = !paused;
    if (paused) soundtrack.pause();
    else if (soundOn) syncAudio();
    status.textContent = paused ? "Paused" : "Playing";
    updateButtons();
  });

  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    if (soundOn) syncAudio();
    else soundtrack.pause();
    updateButtons();
  });

  exportButton.addEventListener("click", async () => {
    const types = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mimeType = types.find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType || !canvas.captureStream) {
      status.textContent = "WebM export needs a browser with MediaRecorder and canvas capture support.";
      return;
    }
    if (!artwork.complete || !artwork.naturalWidth) await new Promise(resolve => artwork.addEventListener("load", resolve, { once: true }));

    exportButton.disabled = true;
    exportButton.textContent = "Rendering…";
    status.textContent = "Rendering a 22.6 second WebM…";

    const stream = canvas.captureStream(30);
    let audioStream;
    const captureAudio = soundtrack.captureStream || soundtrack.mozCaptureStream;
    if (captureAudio) {
      soundtrack.currentTime = 0;
      soundtrack.muted = false;
      try {
        await soundtrack.play();
        audioStream = captureAudio.call(soundtrack);
        audioStream.getAudioTracks().forEach(track => stream.addTrack(track));
      } catch (_) {
        audioStream = null;
      }
    }

    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    recorder.addEventListener("dataavailable", event => {
      if (event.data.size) chunks.push(event.data);
    });
    recorder.addEventListener("stop", () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "the-beanboard-animation.webm";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      stream.getTracks().forEach(track => track.stop());
      if (audioStream) audioStream.getTracks().forEach(track => track.stop());
      soundtrack.pause();
      soundtrack.muted = false;
      exportButton.disabled = false;
      exportButton.textContent = "Export WebM";
      status.textContent = audioStream ? "WebM downloaded with soundtrack." : "WebM downloaded.";
    }, { once: true });

    recorder.start();
    const started = performance.now();
    function renderFrame(now) {
      const progress = Math.min(1, (now - started) / DURATION);
      draw(progress);
      if (progress < 1) requestAnimationFrame(renderFrame);
      else recorder.stop();
    }
    requestAnimationFrame(renderFrame);
  });

  artwork.addEventListener("load", () => draw(elapsed / DURATION));
  artwork.addEventListener("error", () => {
    status.textContent = "Could not load the Keynote title artwork.";
  });
  updateButtons();
  requestAnimationFrame(tick);
})();
