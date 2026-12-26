(function () {
  const PALETTE = ["#00f5d4", "#ff2a85", "#ffbe0b", "#9b5de5", "#ff6b35"];
  const KATAKANA = ["ヴ", "ェ", "イ", "パ", "ー", "★", "✦", "⚡", "▓", "9", "9"];

  /* =========================================================================
     TOASTS & SCROLL PROGRESS & VISITOR COUNTER & VHS CLOCK
     ========================================================================= */
  const toastStack = document.getElementById("toast-stack");
  function showToast(msg) {
    if (!toastStack) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "opacity 0.22s ease, transform 0.22s ease";
      setTimeout(() => el.remove(), 240);
    }, 2600);
  }
  window.showToast = showToast;

  const progressBar = document.getElementById("scroll-progress");
  let scrollBoost = 0;
  let lastScrollY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      scrollBoost = Math.min(2.5, Math.abs(y - lastScrollY) * 0.04);
      lastScrollY = y;
      if (progressBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (docH > 0 ? Math.min(100, (y / docH) * 100) : 0) + "%";
      }
    },
    { passive: true }
  );

  // Retro 1999 Visitor Counter
  const vcDigits = document.getElementById("visitor-digits");
  if (vcDigits) {
    let count = parseInt(localStorage.getItem("vapor_visitors") || "42068", 10) + 1;
    localStorage.setItem("vapor_visitors", String(count));
    vcDigits.textContent = String(count).padStart(7, "0");
    setInterval(() => {
      if (Math.random() > 0.65) {
        count++;
        vcDigits.textContent = String(count).padStart(7, "0");
      }
    }, 4500);
  }

  // VHS Clock
  const vhsClock = document.getElementById("vhs-clock");
  if (vhsClock) {
    const updateClock = () => {
      const now = new Date();
      const t = now.toTimeString().slice(0, 8);
      vhsClock.textContent = `DEC 26 1999 ${t}`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* =========================================================================
     3D OUTRUN RETROWAVE CANVAS ENGINE
     - Striped synthwave sun
     - 3D scrolling neon wireframe mountains
     - Infinite 3D perspective highway grid
     - Real 3D-projected rotating polyhedra in the sky
     - Katakana cursor comet trail + click plasma fireworks
     ========================================================================= */
  const canvas = document.getElementById("bg-canvas");
  let hyperdrive = false;
  const sparks = [];
  const trails = [];

  function spawnBurst(x, y, count = 28) {
    if (document.documentElement.getAttribute("data-fx") === "off") return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 2.4 + Math.random() * 6.5;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 2.5 + Math.random() * 4,
        life: 1,
        decay: 0.016 + Math.random() * 0.02,
        color: PALETTE[i % PALETTE.length],
        glyph: Math.random() > 0.72 ? KATAKANA[Math.floor(Math.random() * KATAKANA.length)] : null,
      });
    }
  }
  window.spawnBurst = spawnBurst;

  function launchConfettiCannon() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.2, h * 0.45, 42);
    spawnBurst(w * 0.5, h * 0.32, 60);
    spawnBurst(w * 0.8, h * 0.45, 42);
  }

  if (canvas) {
    const ctx = canvas.getContext("2d");
    let W = 0;
    let H = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let gridOffset = 0;
    let t = 0;

    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.58,
      r: 0.6 + Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
    }));

    // 3D Octahedron vertices & edges
    const octaVerts = [
      [0, 1.35, 0],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, 0, -1],
      [0, -1.35, 0],
    ];
    const octaEdges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];

    // 3D Cube vertices & edges
    const cubeVerts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    function project3D(v, cx, cy, scale, rx, ry) {
      let [x, y, z] = v;
      // Rotate Y
      const cyr = Math.cos(ry);
      const syr = Math.sin(ry);
      let x1 = x * cyr - z * syr;
      let z1 = x * syr + z * cyr;
      // Rotate X
      const cxr = Math.cos(rx);
      const sxr = Math.sin(rx);
      let y2 = y * cxr - z1 * sxr;
      let z2 = y * sxr + z1 * cxr;
      const fov = 4.2 / (4.2 + z2);
      return [cx + x1 * scale * fov, cy + y2 * scale * fov];
    }

    function drawWireframe(verts, edges, cx, cy, scale, rx, ry, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (const [a, b] of edges) {
        const [x1, y1] = project3D(verts[a], cx, cy, scale, rx, ry);
        const [x2, y2] = project3D(verts[b], cx, cy, scale, rx, ry);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    let lastTrail = 0;
    window.addEventListener("pointermove", (e) => {
      mouseX = e.clientX / Math.max(1, W);
      mouseY = e.clientY / Math.max(1, H);
      const now = performance.now();
      if (now - lastTrail > 28 && document.documentElement.getAttribute("data-fx") !== "off") {
        lastTrail = now;
        trails.push({
          x: e.clientX,
          y: e.clientY,
          vy: -0.6 - Math.random() * 0.8,
          life: 1,
          char: KATAKANA[Math.floor(Math.random() * KATAKANA.length)],
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        });
      }
    });

    window.addEventListener("click", (e) => {
      if (e.target.closest("button, a, input, canvas")) return;
      spawnBurst(e.clientX, e.clientY, 22);
    });

    function frame() {
      requestAnimationFrame(frame);
      if (document.documentElement.getAttribute("data-fx") === "off") return;

      t += hyperdrive ? 0.055 : 0.014;
      scrollBoost *= 0.92;
      const speed = (hyperdrive ? 0.085 : 0.016) + scrollBoost * 0.015;
      gridOffset = (gridOffset + speed) % 1;

      const horizonY = H * 0.56;
      const vanishX = W * 0.5 + (mouseX - 0.5) * W * 0.14;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#050112");
      sky.addColorStop(0.55, "#1e0542");
      sky.addColorStop(0.88, "#5d0c5c");
      sky.addColorStop(1, "#ff2a85");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY);

      // Stars
      for (const s of stars) {
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + s.twinkle));
        ctx.fillStyle = `rgba(255, 240, 255, ${alpha})`;
        ctx.fillRect(s.x * W, s.y * H, s.r, s.r);
      }

      // Giant Striped Synthwave Sun
      const sunR = Math.min(W, H) * (hyperdrive ? 0.21 : 0.18);
      const sunX = vanishX;
      const sunY = horizonY - sunR * 0.22;

      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.clip();

      const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
      sunGrad.addColorStop(0, "#fff275");
      sunGrad.addColorStop(0.45, "#ff7b3a");
      sunGrad.addColorStop(0.8, "#ff2a85");
      sunGrad.addColorStop(1, "#9b5de5");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);

      // Sun horizontal cutout stripes
      ctx.fillStyle = "#1a0538";
      for (let i = 0; i < 8; i++) {
        const stripeY = sunY + sunR * 0.04 + i * (sunR * 0.125) + ((t * 14) % (sunR * 0.125));
        const stripeH = 2 + i * 1.45;
        ctx.fillRect(sunX - sunR, stripeY, sunR * 2, stripeH);
      }
      ctx.restore();

      // Sun outer glow
      const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.7, sunX, sunY, sunR * 1.7);
      glow.addColorStop(0, "rgba(255, 42, 133, 0.35)");
      glow.addColorStop(1, "rgba(255, 42, 133, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(sunX - sunR * 1.7, sunY - sunR * 1.7, sunR * 3.4, sunR * 3.4);

      // Floating 3D Polyhedra in the sky
      drawWireframe(octaVerts, octaEdges, W * 0.16, H * 0.25 + Math.sin(t * 1.4) * 14, 42, t * 0.9, t * 1.3, "#00f5d4");
      drawWireframe(cubeVerts, cubeEdges, W * 0.84, H * 0.24 + Math.cos(t * 1.2) * 14, 34, t * 1.1, -t * 0.8, "#ffbe0b");

      // Neon Wireframe Mountain Range along Horizon
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const peaks = 26;
      for (let i = 0; i <= peaks; i++) {
        const px = (i / peaks) * W;
        const distFromCenter = Math.abs(i / peaks - 0.5);
        const h =
          distFromCenter < 0.14
            ? 8
            : (Math.sin(i * 1.7 + 0.5) * 0.5 + 0.5) * 65 * (0.45 + distFromCenter) +
              (Math.cos(i * 3.1) * 0.5 + 0.5) * 28;
        ctx.lineTo(px, horizonY - h);
      }
      ctx.lineTo(W, horizonY);
      ctx.closePath();
      ctx.fillStyle = "#12042b";
      ctx.fill();
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff2a85";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Ground plane
      const ground = ctx.createLinearGradient(0, horizonY, 0, H);
      ground.addColorStop(0, "#19043a");
      ground.addColorStop(0.35, "#0d0224");
      ground.addColorStop(1, "#040010");
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Perspective Neon Highway Grid
      ctx.strokeStyle = hyperdrive ? "#ffbe0b" : "rgba(0, 245, 212, 0.55)";
      ctx.lineWidth = 1.2;

      // Vertical receding lines
      const numV = 22;
      for (let i = -numV; i <= numV; i++) {
        const bottomX = vanishX + i * (W * 0.095);
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 6, horizonY);
        ctx.lineTo(bottomX, H);
        ctx.stroke();
      }

      // Horizontal scrolling depth lines (exponential perspective)
      ctx.strokeStyle = "rgba(255, 42, 133, 0.62)";
      const numH = 16;
      for (let i = 0; i < numH; i++) {
        const progress = (i + gridOffset) / numH;
        const y = horizonY + Math.pow(progress, 2.35) * (H - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Horizon neon laser line
      ctx.strokeStyle = "#00f5d4";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#00f5d4";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Katakana cursor trail
      ctx.font = "bold 16px 'JetBrains Mono', monospace";
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        tr.y += tr.vy;
        tr.life -= 0.032;
        if (tr.life <= 0) {
          trails.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = tr.life;
        ctx.fillStyle = tr.color;
        ctx.fillText(tr.char, tr.x, tr.y);
      }

      // Click sparks / confetti
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.14;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        if (s.glyph) {
          ctx.fillText(s.glyph, s.x, s.y);
        } else {
          ctx.fillRect(s.x, s.y, s.size * 1.4, s.size);
        }
      }
      ctx.globalAlpha = 1;
    }
    frame();
  }

  /* =========================================================================
     WEB AUDIO API + ENDLESS PROCEDURAL VAPORWAVE RADIO + OSCILLOSCOPE
     ========================================================================= */
  let audioCtx = null;
  let analyser = null;
  function getAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playBeep(freq, duration = 0.24, wave = "sawtooth", vol = 0.16) {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + duration);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(analyser || ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playKick(vol = 0.36) {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.18);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(analyser || ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  function playSnare(vol = 0.22) {
    const ctx = getAudio();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1350;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(analyser || ctx.destination);
    noise.start();
  }

  // Procedural Vaporwave Radio Engine (slowed ~82 BPM dreamy Fm9 -> DbMaj7 -> Bbm9 -> C7)
  let radioOn = false;
  let radioTimer = null;
  let radioStep = 0;
  const CHORDS = [
    { name: "MIDNIGHT MALL PLAZA // Fm9", bass: 87.31, notes: [174.61, 207.65, 261.63, 311.13, 392.0] },
    { name: "NEON PALM ESCALATOR // DbMaj7", bass: 69.3, notes: [138.59, 174.61, 207.65, 261.63, 349.23] },
    { name: "VHS MEMORIES 1994 // Bbm9", bass: 58.27, notes: [116.54, 138.59, 174.61, 207.65, 261.63] },
    { name: "CHROME SUNSET DRIVE // C7sus4", bass: 65.41, notes: [130.81, 174.61, 196.0, 233.08, 293.66] },
  ];

  function playVaporChord(notes, duration) {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.linearRampToValueAtTime(1650, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(600, now + duration);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.065, now + 0.28);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    filter.connect(masterGain);
    masterGain.connect(analyser || ctx.destination);

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i - 2) * 8, now); // lush vaporwave chorus detune
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  function toggleRadio() {
    const btnHeader = document.getElementById("radio-toggle");
    const btnDeck = document.getElementById("deck-radio");
    const btnMain = document.getElementById("radio-play-main");
    const reels = document.getElementById("cassette-reels");
    const trackName = document.getElementById("radio-track-name");

    radioOn = !radioOn;
    [btnHeader, btnDeck].forEach((b) => b && b.classList.toggle("is-active", radioOn));
    if (reels) reels.classList.toggle("is-spinning", radioOn);
    if (btnMain) btnMain.textContent = radioOn ? "■ Stop Radio" : "▶ Play Radio";

    if (!radioOn) {
      clearInterval(radioTimer);
      radioTimer = null;
      if (trackName) trackName.textContent = "OFF AIR — CLICK PLAY FOR ENDLESS PROCEDURAL SYNTHWAVE";
      showToast("📻 Vapor Radio stopped");
      return;
    }

    getAudio();
    radioStep = 0;
    showToast("♫ FM 199.9 VAPOR RADIO — ON AIR");

    const tickRadio = () => {
      const chordIdx = Math.floor(radioStep / 8) % CHORDS.length;
      const barStep = radioStep % 8;
      const chord = CHORDS[chordIdx];

      if (barStep === 0) {
        playVaporChord(chord.notes, 2.9);
        if (trackName) trackName.textContent = `NOW PLAYING: ${chord.name}`;
      }
      if (barStep === 0 || barStep === 3 || barStep === 6) {
        playBeep(chord.bass, 0.34, "sawtooth", 0.14);
      }
      if (barStep === 0 || barStep === 4) playKick(0.3);
      if (barStep === 2 || barStep === 6) playSnare(0.16);
      if (barStep % 2 === 1 && Math.random() > 0.3) {
        const arpNote = chord.notes[Math.floor(Math.random() * chord.notes.length)] * 2;
        playBeep(arpNote, 0.22, "triangle", 0.07);
      }
      radioStep++;
    };

    tickRadio();
    radioTimer = setInterval(tickRadio, 365);
  }

  // Oscilloscope visualizer for Radio Deck
  const scopeCanvas = document.getElementById("radio-scope");
  if (scopeCanvas) {
    const sctx = scopeCanvas.getContext("2d");
    const dataArr = new Uint8Array(64);
    function drawScope() {
      requestAnimationFrame(drawScope);
      sctx.fillStyle = "#070114";
      sctx.fillRect(0, 0, scopeCanvas.width, scopeCanvas.height);

      sctx.lineWidth = 2;
      sctx.strokeStyle = radioOn ? "#00f5d4" : "rgba(255, 42, 133, 0.45)";
      sctx.beginPath();

      if (analyser && radioOn) {
        analyser.getByteTimeDomainData(dataArr);
        const slice = scopeCanvas.width / dataArr.length;
        for (let i = 0; i < dataArr.length; i++) {
          const v = dataArr[i] / 128.0;
          const y = (v * scopeCanvas.height) / 2;
          if (i === 0) sctx.moveTo(0, y);
          else sctx.lineTo(i * slice, y);
        }
      } else {
        const mid = scopeCanvas.height / 2;
        const now = performance.now() * 0.004;
        for (let x = 0; x < scopeCanvas.width; x += 6) {
          const y = mid + Math.sin(x * 0.04 + now) * 4;
          if (x === 0) sctx.moveTo(x, y);
          else sctx.lineTo(x, y);
        }
      }
      sctx.stroke();
    }
    drawScope();
  }

  /* =========================================================================
     CHAOS MODES: ACID MELT, VHS, HYPERDRIVE, GLITCH BURST, BSOD
     ========================================================================= */
  let acidMelt = false;
  let acidRaf = null;
  const acidTurb = document.getElementById("acid-turb");

  function toggleAcidMelt() {
    acidMelt = !acidMelt;
    document.body.classList.toggle("acid-melt", acidMelt);
    const btn = document.getElementById("deck-melt");
    if (btn) btn.classList.toggle("is-active", acidMelt);
    showToast(acidMelt ? "🌀 ACID MELT ENGAGED — REALITY IS LIQUID" : "🧊 Reality solidified");

    if (acidMelt && acidTurb) {
      let phase = 0;
      const animateMelt = () => {
        if (!acidMelt) return;
        phase += 0.035;
        const bf1 = (0.01 + Math.sin(phase) * 0.005).toFixed(4);
        const bf2 = (0.02 + Math.cos(phase * 0.8) * 0.008).toFixed(4);
        acidTurb.setAttribute("baseFrequency", `${bf1} ${bf2}`);
        acidRaf = requestAnimationFrame(animateMelt);
      };
      animateMelt();
    } else if (acidRaf) {
      cancelAnimationFrame(acidRaf);
    }
  }

  function toggleVHS() {
    const on = document.body.classList.toggle("vhs-mode");
    const btn = document.getElementById("vhs-toggle");
    if (btn) btn.classList.toggle("is-active", on);
    showToast(on ? "📺 VHS TRACKING: PLAY ▶ SP" : "📺 VHS mode OFF");
  }

  function toggleHyperdrive() {
    hyperdrive = !hyperdrive;
    document.body.classList.toggle("hyperdrive-mode", hyperdrive);
    const b1 = document.getElementById("hyper-toggle");
    const b2 = document.getElementById("deck-hyper");
    if (b1) b1.classList.toggle("is-active", hyperdrive);
    if (b2) b2.classList.toggle("is-active", hyperdrive);
    if (hyperdrive) {
      launchConfettiCannon();
      showToast("🚀 HYPERDRIVE 5X WARP ENGAGED!");
    } else {
      showToast("🚀 Dropped out of hyperspace");
    }
  }

  function triggerGlitchBurst() {
    document.body.classList.remove("glitch-flash");
    void document.body.offsetWidth;
    document.body.classList.add("glitch-flash");
    launchConfettiCannon();
    playSnare(0.28);
    playBeep(110, 0.18, "sawtooth", 0.2);
    spawnGlitchPopup();
  }

  // Fake Vaporwave BSOD
  const bsod = document.getElementById("bsod-overlay");
  function openBSOD() {
    if (!bsod) return;
    bsod.classList.add("is-open");
    playBeep(92, 0.45, "sawtooth", 0.2);
  }
  function closeBSOD() {
    if (!bsod || !bsod.classList.contains("is-open")) return;
    bsod.classList.remove("is-open");
    showToast("✓ Rebooted VAPOR_OS 99 cleanly");
  }
  if (bsod) {
    bsod.addEventListener("click", closeBSOD);
    window.addEventListener("keydown", () => {
      if (bsod.classList.contains("is-open")) closeBSOD();
    });
  }

  /* =========================================================================
     "BREAK PHYSICS" — 2D DOM GRAVITY ENGINE!
     ========================================================================= */
  let physicsBroken = false;
  let physBodies = [];
  let physRaf = null;

  function togglePhysicsBreak() {
    const btn = document.getElementById("deck-gravity");
    if (!physicsBroken) {
      physicsBroken = true;
      if (btn) {
        btn.classList.add("is-active");
        btn.textContent = "🔧 Reassemble Reality";
      }
      const items = Array.from(document.querySelectorAll(".physics-item"));
      physBodies = items.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          origStyle: el.getAttribute("style") || "",
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          vx: (Math.random() - 0.5) * 14,
          vy: -4 - Math.random() * 6,
          rot: 0,
          vrot: (Math.random() - 0.5) * 6,
          dragging: false,
        };
      });

      physBodies.forEach((b) => {
        b.el.classList.add("physics-broken-item");
        b.el.style.position = "fixed";
        b.el.style.left = "0px";
        b.el.style.top = "0px";
        b.el.style.width = b.w + "px";
        b.el.style.margin = "0";
        b.el.style.zIndex = "60";

        b.onDown = (e) => {
          if (!physicsBroken) return;
          b.dragging = true;
          b.dragOffX = e.clientX - b.x;
          b.dragOffY = e.clientY - b.y;
          b.lastX = e.clientX;
          b.lastY = e.clientY;
        };
        b.el.addEventListener("pointerdown", b.onDown);
      });

      const stepPhysics = () => {
        if (!physicsBroken) return;
        const W = window.innerWidth;
        const H = window.innerHeight;
        for (const b of physBodies) {
          if (!b.dragging) {
            b.vy += 0.65;
            b.x += b.vx;
            b.y += b.vy;
            b.rot += b.vrot;
            b.vx *= 0.992;
            b.vrot *= 0.985;

            if (b.y + b.h > H) {
              b.y = H - b.h;
              b.vy *= -0.58;
              b.vx *= 0.85;
              b.vrot *= 0.8;
            }
            if (b.x < 0) {
              b.x = 0;
              b.vx *= -0.7;
            } else if (b.x + b.w > W) {
              b.x = W - b.w;
              b.vx *= -0.7;
            }
          }
          b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rot}deg)`;
        }
        physRaf = requestAnimationFrame(stepPhysics);
      };
      stepPhysics();
      playKick(0.4);
      showToast("💥 DOM PHYSICS BROKEN! Drag & fling the cards!");
    } else {
      physicsBroken = false;
      if (physRaf) cancelAnimationFrame(physRaf);
      physBodies.forEach((b) => {
        b.el.classList.remove("physics-broken-item");
        if (b.onDown) b.el.removeEventListener("pointerdown", b.onDown);
        b.el.setAttribute("style", b.origStyle);
      });
      physBodies = [];
      if (btn) {
        btn.classList.remove("is-active");
        btn.textContent = "💥 Break Physics";
      }
      showToast("🔧 Reality reassembled!");
    }
  }

  window.addEventListener("pointermove", (e) => {
    if (!physicsBroken) return;
    for (const b of physBodies) {
      if (b.dragging) {
        b.vx = (e.clientX - b.lastX) * 0.9;
        b.vy = (e.clientY - b.lastY) * 0.9;
        b.x = e.clientX - b.dragOffX;
        b.y = e.clientY - b.dragOffY;
        b.lastX = e.clientX;
        b.lastY = e.clientY;
      }
    }
  });
  window.addEventListener("pointerup", () => {
    for (const b of physBodies) b.dragging = false;
  });

  /* =========================================================================
     BOUNCING NEON DVD LOGO SPAWNER
     ========================================================================= */
  const dvds = [];
  let dvdRaf = null;
  const DVD_LABELS = ["ELEVENTY", "VAPOR_99", "STATIC!", "AESTHETIC", "NO REACT"];

  function spawnDVD() {
    const el = document.createElement("div");
    el.className = "dvd-logo";
    el.textContent = DVD_LABELS[dvds.length % DVD_LABELS.length];
    const color = PALETTE[dvds.length % PALETTE.length];
    el.style.color = color;
    document.body.appendChild(el);

    const rect = el.getBoundingClientRect();
    dvds.push({
      el,
      x: 40 + Math.random() * Math.max(80, window.innerWidth - rect.width - 80),
      y: 80 + Math.random() * Math.max(80, window.innerHeight - rect.height - 120),
      vx: (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 1.4),
      vy: (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 1.4),
      colorIdx: dvds.length % PALETTE.length,
    });

    showToast(`📀 DVD Logo #${dvds.length} deployed!`);

    if (!dvdRaf) {
      const moveDVDs = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        for (const d of dvds) {
          const r = d.el.getBoundingClientRect();
          d.x += d.vx;
          d.y += d.vy;
          let hitX = false;
          let hitY = false;

          if (d.x <= 0) { d.x = 0; d.vx = Math.abs(d.vx); hitX = true; }
          else if (d.x + r.width >= W) { d.x = W - r.width; d.vx = -Math.abs(d.vx); hitX = true; }

          if (d.y <= 0) { d.y = 0; d.vy = Math.abs(d.vy); hitY = true; }
          else if (d.y + r.height >= H) { d.y = H - r.height; d.vy = -Math.abs(d.vy); hitY = true; }

          if (hitX || hitY) {
            d.colorIdx = (d.colorIdx + 1) % PALETTE.length;
            d.el.style.color = PALETTE[d.colorIdx];
          }
          if (hitX && hitY) {
            launchConfettiCannon();
            playBeep(660, 0.2, "square", 0.2);
            showToast("🏆 CORNER HIT!! LEGENDARY!!");
          }
          d.el.style.transform = `translate3d(${d.x}px, ${d.y}px, 0)`;
        }
        dvdRaf = requestAnimationFrame(moveDVDs);
      };
      moveDVDs();
    }
  }

  /* =========================================================================
     WIN95 DRAGGABLE TERMINAL + GLITCH POPUP CLONES
     ========================================================================= */
  const GLITCH_MSGS = [
    "WARNING: Vibes have exceeded 1999 statutory limits.",
    "Task failed successfully: 100% Static HTML detected.",
    "Downloading more RAM from 1994... 99%",
    "Aesthetic overflow in sector 0xVAPOR.",
    "Tip: Click 'Break Physics' and throw the cards!",
  ];

  function spawnGlitchPopup() {
    const pop = document.createElement("div");
    pop.className = "glitch-popup";
    const x = 30 + Math.random() * Math.max(40, window.innerWidth - 320);
    const y = 90 + Math.random() * Math.max(40, window.innerHeight - 200);
    pop.style.left = x + "px";
    pop.style.top = y + "px";
    const msg = GLITCH_MSGS[Math.floor(Math.random() * GLITCH_MSGS.length)];
    pop.innerHTML = `
      <div class="win95-titlebar">
        <span>⚠ VAPOR_ALERT.EXE</span>
        <button type="button" class="win95-btn close-pop">×</button>
      </div>
      <div class="glitch-popup-body">${msg}</div>
    `;
    pop.querySelector(".close-pop").addEventListener("click", () => pop.remove());
    document.body.appendChild(pop);
  }

  // Draggable Hero Terminal
  const heroTerm = document.getElementById("hero-terminal");
  const dragHandle = document.getElementById("terminal-drag-handle");
  if (heroTerm && dragHandle) {
    let dragging = false;
    let offX = 0;
    let offY = 0;

    dragHandle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const r = heroTerm.getBoundingClientRect();
      heroTerm.classList.add("is-floating");
      heroTerm.style.left = r.left + "px";
      heroTerm.style.top = r.top + "px";
      offX = e.clientX - r.left;
      offY = e.clientY - r.top;
      dragging = true;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      heroTerm.style.left = e.clientX - offX + "px";
      heroTerm.style.top = e.clientY - offY + "px";
    });
    window.addEventListener("pointerup", () => { dragging = false; });

    const resetBtn = document.getElementById("term-reset-pos");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        heroTerm.classList.remove("is-floating");
        heroTerm.style.left = "";
        heroTerm.style.top = "";
      });
    }
    const spawnBtn = document.getElementById("term-spawn-btn");
    if (spawnBtn) spawnBtn.addEventListener("click", spawnGlitchPopup);
    const termBsod = document.getElementById("term-bsod-btn");
    if (termBsod) termBsod.addEventListener("click", openBSOD);
  }

  /* =========================================================================
     INTERACTIVE TERMINAL COMMANDS
     ========================================================================= */
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");
  const termOutput = document.getElementById("terminal-output");

  function termPrint(text, cls = "") {
    if (!termOutput) return;
    const line = document.createElement("div");
    line.className = "term-line " + cls;
    line.textContent = text;
    termOutput.appendChild(line);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function runTerminalCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    termPrint("C:\\> " + raw.trim(), "term-cyan");

    switch (cmd) {
      case "help":
        termPrint("Commands: radio, melt, break, hyperdrive, dvd, vhs, glitch, bsod, confetti, whoami, joke, clear", "term-gold");
        break;
      case "radio":
        toggleRadio();
        termPrint(radioOn ? "♫ FM 199.9 Vapor Radio ON AIR!" : "Radio stopped.", "term-pink");
        break;
      case "melt":
        toggleAcidMelt();
        termPrint(acidMelt ? "🌀 Acid Melt filter ENGAGED." : "Acid Melt OFF.", "term-cyan");
        break;
      case "break":
      case "gravity":
        togglePhysicsBreak();
        termPrint(physicsBroken ? "💥 DOM physics detached! Grab & throw cards!" : "🔧 Reality reassembled.", "term-gold");
        break;
      case "hyperdrive":
      case "warp":
        toggleHyperdrive();
        termPrint(hyperdrive ? "🚀 5X HYPERDRIVE!" : "Cruise speed restored.", "term-pink");
        break;
      case "dvd":
        spawnDVD();
        termPrint("📀 Bouncing neon DVD logo spawned.", "term-cyan");
        break;
      case "vhs":
        toggleVHS();
        termPrint("📺 Toggled VHS tracking HUD.", "term-gold");
        break;
      case "glitch":
        triggerGlitchBurst();
        termPrint("⚡ Glitch burst injected!", "term-pink");
        break;
      case "bsod":
        openBSOD();
        break;
      case "confetti":
        launchConfettiCannon();
        termPrint("✨ Plasma confetti deployed!", "term-pink");
        break;
      case "whoami":
        termPrint("guest@vapor_os — cybernaut, tinkerer, static-site maximalist.");
        break;
      case "joke": {
        const jokes = [
          "No backend, no 3 AM pager alerts, infinite synthwave.",
          "Your React bundle is still hydrating. This page already finished a game of Snake.",
          "100% static HTML. 1000% questionable taste.",
        ];
        termPrint(jokes[Math.floor(Math.random() * jokes.length)], "term-gold");
        break;
      }
      case "clear":
        if (termOutput) termOutput.innerHTML = "";
        break;
      default:
        termPrint(`Bad command or file name: '${cmd}'. Type 'help'.`, "term-muted");
    }
  }

  if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runTerminalCommand(termInput.value);
      termInput.value = "";
    });
    if (termOutput) {
      termOutput.addEventListener("click", (e) => {
        const cmdEl = e.target.closest(".term-cmd");
        if (cmdEl) runTerminalCommand(cmdEl.textContent);
      });
    }
  }

  /* =========================================================================
     WIRE ALL CHAOS BUTTONS
     ========================================================================= */
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  bind("radio-toggle", toggleRadio);
  bind("deck-radio", toggleRadio);
  bind("radio-play-main", toggleRadio);
  bind("vhs-toggle", toggleVHS);
  bind("hyper-toggle", toggleHyperdrive);
  bind("deck-hyper", toggleHyperdrive);
  bind("deck-melt", toggleAcidMelt);
  bind("deck-gravity", togglePhysicsBreak);
  bind("deck-dvd", spawnDVD);
  bind("dvd-btn", spawnDVD);
  bind("deck-glitch", triggerGlitchBurst);
  bind("bsod-btn", openBSOD);
  bind("confetti-btn", () => {
    launchConfettiCannon();
    playBeep(523.25, 0.08, "triangle");
    setTimeout(() => playBeep(659.25, 0.08, "triangle"), 70);
    setTimeout(() => playBeep(783.99, 0.14, "triangle"), 140);
  });

  /* =========================================================================
     3D HOLOGRAPHIC CARD TILT
     ========================================================================= */
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (physicsBroken) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -10;
      const ry = ((x / rect.width) - 0.5) * 10;
      card.style.setProperty("--mx", x + "px");
      card.style.setProperty("--my", y + "px");
      card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      if (!physicsBroken) card.style.transform = "";
    });
  });

  /* =========================================================================
     POCKET SYNTH PAD
     ========================================================================= */
  const vizBars = document.querySelectorAll("#synth-viz span");
  function pulseViz() {
    vizBars.forEach((bar) => {
      bar.style.height = 25 + Math.random() * 75 + "%";
      setTimeout(() => { bar.style.height = 14 + Math.random() * 14 + "%"; }, 150);
    });
  }

  const synthPads = Array.from(document.querySelectorAll(".synth-pad"));
  function triggerPad(pad) {
    if (!pad) return;
    const note = pad.dataset.note;
    const wave = pad.dataset.wave || "sawtooth";
    if (note === "kick") playKick();
    else if (note === "snare") playSnare();
    else playBeep(parseFloat(note), 0.28, wave);

    pad.classList.add("is-hit");
    setTimeout(() => pad.classList.remove("is-hit"), 130);
    pulseViz();
  }

  synthPads.forEach((pad) => pad.addEventListener("pointerdown", () => triggerPad(pad)));

  const jamBtn = document.getElementById("synth-jam");
  let jamInterval = null;
  if (jamBtn && synthPads.length) {
    const pattern = [6, 0, 2, 7, 6, 3, 4, 5, 6, 1, 2, 7, 6, 4, 3, 2];
    let step = 0;
    jamBtn.addEventListener("click", () => {
      if (jamInterval) {
        clearInterval(jamInterval);
        jamInterval = null;
        jamBtn.textContent = "▶ Auto-Arp";
      } else {
        jamBtn.textContent = "■ Stop Arp";
        jamInterval = setInterval(() => {
          triggerPad(synthPads[pattern[step % pattern.length]]);
          step++;
        }, 185);
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key >= "1" && e.key <= "8") {
      const pad = synthPads.find((p) => p.dataset.key === e.key);
      if (pad) triggerPad(pad);
    }
  });

  /* =========================================================================
     OUTRUN SNAKE MINI-GAME (WITH SCREEN SHAKE!)
     ========================================================================= */
  const snakeCanvas = document.getElementById("snake-canvas");
  if (snakeCanvas) {
    const sctx = snakeCanvas.getContext("2d");
    const stage = snakeCanvas.closest(".snake-stage");
    const overlay = document.getElementById("snake-overlay");
    const statusEl = document.getElementById("snake-status");
    const startBtn = document.getElementById("snake-start");
    const scoreEl = document.getElementById("snake-score");
    const bestEl = document.getElementById("snake-best");

    const GRID = 14;
    const CELL = snakeCanvas.width / GRID;
    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 9, y: 7 };
    let score = 0;
    let best = parseInt(localStorage.getItem("snake_best") || "0", 10);
    let running = false;
    let timer = null;

    if (bestEl) bestEl.textContent = String(best);

    function placeFood() {
      do {
        food = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
      } while (snake.some((s) => s.x === food.x && s.y === food.y));
    }

    function drawSnake() {
      sctx.fillStyle = "#080216";
      sctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

      sctx.strokeStyle = "rgba(255, 42, 133, 0.14)";
      sctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        sctx.beginPath(); sctx.moveTo(i * CELL, 0); sctx.lineTo(i * CELL, snakeCanvas.height); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(0, i * CELL); sctx.lineTo(snakeCanvas.width, i * CELL); sctx.stroke();
      }

      sctx.fillStyle = "#ff2a85";
      sctx.shadowColor = "#ff2a85";
      sctx.shadowBlur = 14;
      sctx.beginPath();
      sctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
      sctx.fill();
      sctx.shadowBlur = 0;

      snake.forEach((seg, idx) => {
        sctx.fillStyle = idx === 0 ? "#ffbe0b" : idx % 2 === 0 ? "#00f5d4" : "#9b5de5";
        sctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
    }

    function gameOver() {
      running = false;
      clearInterval(timer);
      playBeep(120, 0.3, "sawtooth", 0.2);
      if (statusEl) statusEl.textContent = `GAME OVER // SCORE ${score}`;
      if (startBtn) startBtn.textContent = "Play Again";
      if (overlay) overlay.classList.remove("is-hidden");
    }

    function step() {
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || snake.some((s) => s.x === head.x && s.y === head.y)) {
        gameOver();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score++;
        if (scoreEl) scoreEl.textContent = String(score);
        if (score > best) {
          best = score;
          localStorage.setItem("snake_best", String(best));
          if (bestEl) bestEl.textContent = String(best);
        }
        playBeep(520 + score * 28, 0.09, "square");
        if (stage) {
          stage.classList.remove("is-shaking");
          void stage.offsetWidth;
          stage.classList.add("is-shaking");
        }
        placeFood();
      } else {
        snake.pop();
      }
      drawSnake();
    }

    function startSnake() {
      snake = [{ x: 5, y: 7 }, { x: 4, y: 7 }, { x: 3, y: 7 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      if (scoreEl) scoreEl.textContent = "0";
      placeFood();
      running = true;
      if (overlay) overlay.classList.add("is-hidden");
      clearInterval(timer);
      drawSnake();
      timer = setInterval(step, 120);
    }

    function setDirection(name) {
      if (!running) return;
      if (name === "up" && dir.y !== 1) nextDir = { x: 0, y: -1 };
      if (name === "down" && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if (name === "left" && dir.x !== 1) nextDir = { x: -1, y: 0 };
      if (name === "right" && dir.x !== -1) nextDir = { x: 1, y: 0 };
    }

    if (startBtn) startBtn.addEventListener("click", startSnake);
    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      btn.addEventListener("click", () => setDirection(btn.dataset.dir));
    });
    window.addEventListener("keydown", (e) => {
      if (!running || e.target.matches("input, textarea")) return;
      const map = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
      if (map[e.key]) {
        e.preventDefault();
        setDirection(map[e.key]);
      }
    });

    snake = [{ x: 5, y: 7 }, { x: 4, y: 7 }, { x: 3, y: 7 }];
    drawSnake();
  }

  /* =========================================================================
     PROJECT TAG FILTERING (/projects/)
     ========================================================================= */
  const filterBar = document.getElementById("project-filters");
  const projectGrid = document.getElementById("project-grid");
  if (filterBar && projectGrid) {
    filterBar.addEventListener("click", (e) => {
      const chip = e.target.closest(".filter-chip");
      if (!chip) return;
      const tag = chip.dataset.filter;
      filterBar.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      projectGrid.querySelectorAll(".card").forEach((card) => {
        const tags = (card.dataset.tags || "").trim().split(/\s+/);
        card.classList.toggle("is-hidden", !(tag === "all" || tags.includes(tag)));
      });
    });
  }

  /* =========================================================================
     KONAMI CODE (↑↑↓↓←→←→BA)
     ========================================================================= */
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kIdx = 0;
  window.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[kIdx]) {
      kIdx++;
      if (kIdx === konami.length) {
        kIdx = 0;
        if (!hyperdrive) toggleHyperdrive();
        spawnDVD();
        spawnGlitchPopup();
        showToast("🏆 KONAMI CODE: MAXIMUM VAPOR OVERDRIVE!!");
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => playBeep(f, 0.16, "square"), i * 85));
      }
    } else {
      kIdx = key === konami[0] ? 1 : 0;
    }
  });
})();
