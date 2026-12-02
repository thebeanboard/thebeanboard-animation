(() => {
  const canvas = document.querySelector(".animation");
  const ctx = canvas.getContext("2d");
  const audio = document.querySelector("#soundtrack");
  const status = document.querySelector("#status");
  const soundButton = document.querySelector("#sound");
  const pauseButton = document.querySelector("#pause");
  const exportButton = document.querySelector("#export");
  const W = canvas.width;
  const H = canvas.height;
  const DURATION = 22633;
  const images = {};
  const sources = {
    ribbon: "bean-board-ribbon.svg",
    wordmark: "bean-board-wordmark.svg",
    cat: "bean-board-cat.svg",
    dog: "bean-board-dog.svg",
    panels: "bean-board-color-panels.svg"
  };

  let elapsed = 0;
  let previousFrame = 0;
  let paused = false;
  let soundOn = false;
  let playing = true;
  let particles = [];
  let whiteWordmark = document.createElement("canvas");
  whiteWordmark.width = W;
  whiteWordmark.height = H;

  for (const [name, src] of Object.entries(sources)) {
    const image = new Image();
    image.src = src;
    images[name] = image;
  }

  function clamp(t) {
    return Math.max(0, Math.min(1, t));
  }

  function ease(t) {
    const p = clamp(t);
    return p * p * (3 - 2 * p);
  }

  function smooth(t, start, end) {
    return ease((t - start) / (end - start));
  }

  function drawImage(name, alpha = 1, x = 0, y = 0, width = W, height = H) {
    const image = images[name];
    if (!image || !image.complete || !image.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, x, y, width, height);
    ctx.restore();
  }

  function drawCenteredImage(name, alpha, scale, rotation, shiftX = 0, shiftY = 0) {
    const image = images[name];
    if (!image || !image.complete || !image.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2 + shiftX, H / 2 + shiftY);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);
    ctx.drawImage(image, -W / 2, -H / 2, W, H);
    ctx.restore();
  }

  function prepareWordmark() {
    const image = images.wordmark;
    if (!image || !image.complete || !image.naturalWidth) return;
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const offCtx = off.getContext("2d", { willReadFrequently: true });
    offCtx.drawImage(image, 0, 0, W, H);
    const pixels = offCtx.getImageData(0, 0, W, H).data;
    const whiteCtx = whiteWordmark.getContext("2d");
    whiteCtx.clearRect(0, 0, W, H);
    whiteCtx.drawImage(image, 0, 0, W, H);
    whiteCtx.globalCompositeOperation = "source-in";
    whiteCtx.fillStyle = "#fff";
    whiteCtx.fillRect(0, 0, W, H);
    whiteCtx.globalCompositeOperation = "source-over";

    const list = [];
    let seed = 984731;
    function random() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let y = 370; y < 570; y += 8) {
      for (let x = 350; x < 1370; x += 8) {
        if (pixels[(y * W + x) * 4 + 3] > 110) {
          list.push({ x, y, r: random() * Math.PI * 2, size: .7 + random() * 1.2 });
        }
      }
    }
    particles = list;
  }

  function drawWordmarkWhite(alpha, glow = 0) {
    if (!images.wordmark?.complete || !images.wordmark.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (glow) {
      ctx.shadowColor = "#fff";
      ctx.shadowBlur = glow;
    }
    ctx.drawImage(whiteWordmark, 0, 0, W, H);
    ctx.restore();
  }

  function drawColorWipe(t) {
    const progress = smooth(t, 2.55, 3.65);
    const bars = 12;
    const barWidth = W / bars;
    for (let i = 0; i < bars; i++) {
      const local = clamp((progress - i * .035) / .72);
      if (!local) continue;
      const amount = ease(local);
      const x = i * barWidth;
      const reveal = barWidth * amount;
      const drift = t > 3.7 && t < 4.65
        ? Math.sin((t - 3.7) * 7 + i * 1.8) * 45 * smooth(t, 3.7, 4.25)
        : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, reveal, H);
      ctx.clip();
      drawImage("panels", 1, drift, 0, W, H);
      ctx.restore();
    }
  }

  function drawCircleScene(t) {
    const progress = smooth(t, 4.55, 6.05);
    const fade = 1 - smooth(t, 6.2, 6.75);
    if (fade <= 0) return;
    const radius = 20 + ease(progress) * 560;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#eb1c0f";
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, radius * 1.05, radius * .78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const titleAlpha = smooth(t, 4.85, 5.25) * fade;
    drawImage("wordmark", titleAlpha);
  }

  function drawRibbonScene(t) {
    const settle = smooth(t, .1, 1.35);
    const ribbonFade = 1 - smooth(t, 1.7, 2.55);
    const wordRotation = (1 - settle) * Math.PI * .95;
    const wordScale = .72 + settle * .28;
    const wordY = Math.sin(t * 5) * (1 - settle) * 100;
    const ribbonRotation = Math.sin(t * 2.4) * (1 - settle) * .13;
    drawCenteredImage("ribbon", ribbonFade, 1 + (1 - settle) * .16, ribbonRotation, 0, 0);
    drawCenteredImage("wordmark", 1 - smooth(t, 1.9, 2.55), wordScale, wordRotation, 0, wordY);
  }

  function drawAnimalScene(t) {
    const alpha = smooth(t, 6.35, 7.05) * (1 - smooth(t, 8.75, 9.25));
    if (alpha <= 0) return;
    const enter = smooth(t, 6.25, 7.0);
    const dogOffset = (1 - enter) * 320;
    const catOffset = -(1 - enter) * 240;
    drawImage("cat", alpha, catOffset, 0, W, H);
    drawImage("wordmark", alpha);
    drawImage("dog", alpha, dogOffset, 0, W, H);
  }

  function drawParticles(t) {
    if (!particles.length) return;
    const p = clamp((t - 9.55) / 2.65);
    const start = t < 10.05 ? 0 : ease(p);
    const alpha = (1 - smooth(t, 11.65, 12.25)) * (t >= 9.8 ? 1 : 0);
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fff";
    for (const item of particles) {
      const drift = start * (24 + (item.size * 9));
      const x = item.x + Math.cos(item.r) * drift;
      const y = item.y + Math.sin(item.r) * drift + start * (Math.sin(item.x * .025) * 22);
      ctx.beginPath();
      ctx.arc(x, y, item.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScene(milliseconds) {
    const t = milliseconds / 1000;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    if (t < 2.8) drawRibbonScene(t);
    if (t >= 2.55 && t < 4.9) {
      drawColorWipe(t);
      const titleFade = 1 - smooth(t, 4.35, 4.9);
      drawImage("wordmark", titleFade);
    }
    if (t >= 4.55 && t < 6.85) drawCircleScene(t);
    if (t >= 6.35 && t < 9.35) drawAnimalScene(t);
    if (t >= 9.0 && t < 12.5) {
      const glowIn = smooth(t, 9.0, 9.65);
      const glowOut = 1 - smooth(t, 9.9, 10.35);
      drawWordmarkWhite(glowIn * glowOut, 24);
      drawParticles(t);
    }
  }

  function updateButtons() {
    soundButton.textContent = soundOn ? "Sound on" : "Sound off";
    soundButton.setAttribute("aria-pressed", String(soundOn));
    pauseButton.textContent = paused ? "Resume" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }

  function syncAudio() {
    if (!soundOn) return;
    audio.currentTime = Math.min(elapsed / 1000, audio.duration || DURATION / 1000);
    if (paused || elapsed >= DURATION) audio.pause();
    else audio.play().catch(() => {});
  }

  function tick(now) {
    if (!paused && playing) {
      if (previousFrame) elapsed = Math.min(DURATION, elapsed + now - previousFrame);
      if (elapsed >= DURATION) {
        playing = false;
        audio.pause();
        status.textContent = "Finished · Replay to watch again";
      }
      drawScene(elapsed);
    }
    previousFrame = now;
    requestAnimationFrame(tick);
  }

  function replay() {
    elapsed = 0;
    previousFrame = 0;
    paused = false;
    playing = true;
    status.textContent = "Playing";
    if (soundOn) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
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
    if (paused) audio.pause();
    else syncAudio();
    status.textContent = paused ? "Paused" : "Playing";
    updateButtons();
  });
  soundButton.addEventListener("click", () => {
    soundOn = !soundOn;
    if (soundOn) syncAudio();
    else audio.pause();
    updateButtons();
  });

  exportButton.addEventListener("click", async () => {
    const types = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mimeType = types.find(type => window.MediaRecorder && MediaRecorder.isTypeSupported(type));
    if (!mimeType || !canvas.captureStream) {
      status.textContent = "WebM export needs a browser with MediaRecorder and canvas capture support.";
      return;
    }

    exportButton.disabled = true;
    exportButton.textContent = "Rendering…";
    status.textContent = "Rendering the 22.6 second vector animation…";
    const stream = canvas.captureStream(30);
    let audioStream;
    const captureAudio = audio.captureStream || audio.mozCaptureStream;
    if (captureAudio) {
      audio.currentTime = 0;
      try {
        await audio.play();
        audioStream = captureAudio.call(audio);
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
      audio.pause();
      exportButton.disabled = false;
      exportButton.textContent = "Export WebM";
      status.textContent = audioStream ? "WebM downloaded with soundtrack." : "WebM downloaded.";
    }, { once: true });

    const start = performance.now();
    recorder.start();
    function recordFrame(now) {
      const elapsedExport = Math.min(DURATION, now - start);
      drawScene(elapsedExport);
      if (elapsedExport < DURATION) requestAnimationFrame(recordFrame);
      else recorder.stop();
    }
    requestAnimationFrame(recordFrame);
  });

  for (const image of Object.values(images)) {
    image.addEventListener("load", () => {
      if (image === images.wordmark) prepareWordmark();
      drawScene(elapsed);
    });
  }
  audio.addEventListener("error", () => {
    if (soundOn) status.textContent = "Could not load the soundtrack.";
  });
  updateButtons();
  requestAnimationFrame(tick);
})();
