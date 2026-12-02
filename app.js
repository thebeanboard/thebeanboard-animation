(() => {
  const video = document.querySelector("#animation-video");
  const status = document.querySelector("#status");
  const soundButton = document.querySelector("#sound");
  const pauseButton = document.querySelector("#pause");
  const replayButton = document.querySelector("#replay");
  const exportButton = document.querySelector("#export");
  let recording = false;

  function updateControls() {
    soundButton.textContent = video.muted ? "Sound off" : "Sound on";
    soundButton.setAttribute("aria-pressed", String(!video.muted));
    pauseButton.textContent = video.paused ? "Resume" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(video.paused));
  }

  function play() {
    video.play().then(() => {
      status.textContent = video.muted ? "Playing · sound off" : "Playing";
      updateControls();
    }).catch(() => {
      status.textContent = "Ready · press Replay to start";
      updateControls();
    });
  }

  video.addEventListener("loadedmetadata", () => {
    status.textContent = "Ready";
    updateControls();
  });
  video.addEventListener("canplay", () => {
    if (video.paused && video.currentTime === 0) play();
  });
  video.addEventListener("play", updateControls);
  video.addEventListener("pause", () => {
    if (!recording && !video.ended) status.textContent = "Paused";
    updateControls();
  });
  video.addEventListener("ended", () => {
    status.textContent = "Finished · Replay to watch again";
    updateControls();
  });

  soundButton.addEventListener("click", () => {
    video.muted = !video.muted;
    status.textContent = video.muted ? "Playing · sound off" : "Playing";
    updateControls();
  });
  replayButton.addEventListener("click", () => {
    video.currentTime = 0;
    play();
  });
  pauseButton.addEventListener("click", () => {
    if (video.paused) play();
    else video.pause();
  });

  exportButton.addEventListener("click", async () => {
    const capture = video.captureStream || video.mozCaptureStream;
    const mimeType = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ].find(type => window.MediaRecorder && MediaRecorder.isTypeSupported(type));

    if (!capture || !mimeType) {
      status.textContent = "WebM export needs a browser with video capture and MediaRecorder support.";
      return;
    }

    const wasMuted = video.muted;
    recording = true;
    exportButton.disabled = true;
    replayButton.disabled = true;
    pauseButton.disabled = true;
    soundButton.disabled = true;
    exportButton.textContent = "Recording…";
    status.textContent = "Recording the 22.6 second animation…";

    video.pause();
    video.muted = false;
    video.currentTime = 0;
    if (video.readyState < 2) {
      await new Promise(resolve => video.addEventListener("canplay", resolve, { once: true }));
    }

    const stream = capture.call(video);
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
      recording = false;
      video.muted = wasMuted;
      exportButton.disabled = false;
      replayButton.disabled = false;
      pauseButton.disabled = false;
      soundButton.disabled = false;
      exportButton.textContent = "Export WebM";
      status.textContent = "WebM downloaded with the original motion.";
      updateControls();
    }, { once: true });
    video.addEventListener("ended", () => {
      if (recording && recorder.state !== "inactive") recorder.stop();
    }, { once: true });

    recorder.start();
    await video.play();
  });

  updateControls();
})();
