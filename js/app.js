// Main controller for POTOBOK.KODOL Industrial Photobooth
(function () {
  const GALLERY_KEY = 'potobok_kodol_gallery_v1';

  const state = {
    mode: 'camera', // 'camera' | 'upload' | 'gallery'
    activeTab: 'effects',
    effectId: 'raw',
    cardId: 'strip-04',
    themeId: 'carbon',
    stampId: 'passed',
    timer: 3,
    mirror: true,
    grid: true,
    facingMode: 'user',
    grain: 18,
    vignette: 25,
    contrast: 105,
    brightness: 100,
    scanlines: false,
    dateStamp: true,
    overlays: [],
    headgearId: 'none',
    tattooId: 'none',
    tattooPos: 'cheek-r',
    tattooColor: '#ff5e1a',
    tattooScale: 100,
    tattooOpacity: 85,
    arEnabled: true,
    showBarcode: true,
    showCropMarks: true,
    showCardDate: true,
    title: 'POTOBOK.KODOL',
    subtitle: 'UNIT 04 // INDUSTRIAL ZONE',
    operator: 'OPERATOR-01',
    serial: makeSerial(),
    shots: [null, null, null, null], // dataURL strings
    shotImages: [null, null, null, null], // cached HTMLImageElement
    shotAnchors: [null, null, null, null], // detected face anchors per slot
    targetSlot: 0,
    cameraActive: false,
    demoActive: false,
    isCountingDown: false,
    isBurstRunning: false,
    stream: null
  };

  let rafId = null;
  let demoCanvas = null;

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const el = {};

  function cacheElements() {
    [
      'statusLed', 'statusText', 'headerClock',
      'modeCameraBtn', 'modeUploadBtn', 'modeGalleryBtn', 'galleryCount',
      'audioToggleBtn', 'audioOnIcon', 'audioOffIcon', 'openPreviewBtn',
      'studioView', 'galleryView',
      'activeCardBadge', 'activeEffectBadge', 'slotProgressBadge',
      'arToggleBtn', 'gridToggleBtn', 'mirrorToggleBtn', 'camSwitchBtn',
      'videoEl', 'liveCanvas', 'vfGrid', 'vfRes', 'vfFaceHud', 'vfSerial', 'vfTimerHud',
      'countdownOverlay', 'countdownNum', 'countdownSub', 'flashOverlay',
      'standbyOverlay', 'standbyTitle', 'standbyDesc', 'startCamBtn', 'demoModeBtn', 'quickUploadInput',
      'uploadDropOverlay', 'dropFrame', 'dropSlotCount', 'bulkUploadInput', 'uploadDemoBtn',
      'timerGroup', 'shutterBtn', 'autoBurstBtn', 'resetShotsBtn',
      'shotQueue', 'slotUploadInput', 'activeSlotText',
      'effectsGrid', 'resetFiltersBtn',
      'overlayFiltersGrid', 'clearOverlaysBtn',
      'headgearGrid', 'activeHeadgearName',
      'tattooGrid', 'activeTattooName', 'tattooPosGrid', 'tattooColorSwatches',
      'rangeTattooScale', 'valTattooScale', 'rangeTattooOpacity', 'valTattooOpacity',
      'rangeGrain', 'rangeVignette', 'rangeContrast', 'rangeBrightness',
      'valGrain', 'valVignette', 'valContrast', 'valBrightness',
      'chkScanlines', 'chkDateStamp',
      'cardsGrid', 'themeSwatches', 'themeNameText',
      'inputTitle', 'inputSubtitle', 'inputOperator', 'regenSerialBtn',
      'stampChips', 'chkBarcode', 'chkCropMarks', 'chkCardDate',
      'miniPreviewBtn', 'miniCardCanvas', 'miniCardName', 'miniCardMeta', 'generateCardBtn',
      'galleryGrid', 'galleryEmpty', 'backToStudioBtn', 'emptyBackBtn', 'clearGalleryBtn',
      'resultModal', 'modalCardTag', 'closeModalBtn', 'finalCardCanvas',
      'specTemplate', 'specEffect', 'specSerial', 'specRes',
      'downloadPngBtn', 'copyImageBtn', 'saveGalleryBtn', 'printCardBtn', 'newSessionBtn',
      'toastContainer'
    ].forEach((id) => { el[id] = $(id); });
  }

  function makeSerial() {
    const yr = new Date().getFullYear();
    const num = String(Math.floor(1000 + Math.random() * 8999));
    return `KDL-${yr}-${num}`;
  }

  function toast(msg) {
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    el.toastContainer.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.2s ease';
      setTimeout(() => div.remove(), 220);
    }, 2300);
  }

  function updateClock() {
    const now = new Date();
    el.headerClock.textContent = now.toTimeString().slice(0, 8);
  }

  function getActiveCard() {
    return window.StudioCards.getCardById(state.cardId);
  }

  function getSlotCount() {
    return getActiveCard().slots;
  }

  function ensureShotArrayLength() {
    const needed = getSlotCount();
    while (state.shots.length < 4) state.shots.push(null);
    while (state.shotImages.length < 4) state.shotImages.push(null);
    if (state.targetSlot >= needed) {
      state.targetSlot = findFirstEmptySlot();
    }
  }

  function findFirstEmptySlot() {
    const count = getSlotCount();
    for (let i = 0; i < count; i++) {
      if (!state.shots[i]) return i;
    }
    return 0;
  }

  // Generate stylish synthetic industrial portrait demo scenes
  function buildDemoScene(variant = 0) {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 720;
    const ctx = c.getContext('2d');

    const palettes = [
      ['#1a1f28', '#ff5e1a', '#f2b705'],
      ['#13222e', '#2ec4b6', '#ff9f1c'],
      ['#261918', '#e76f51', '#f4a261'],
      ['#1e231c', '#a3b18a', '#ffd166']
    ];
    const [bg, p1, p2] = palettes[variant % palettes.length];

    // Background gradient
    const grad = ctx.createRadialGradient(480, 320, 60, 480, 360, 600);
    grad.addColorStop(0, p1 + '44');
    grad.addColorStop(0.55, bg);
    grad.addColorStop(1, '#090b0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Industrial backdrop bars
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < 960; x += 64) {
      ctx.fillRect(x, 0, 2, 720);
    }
    for (let y = 0; y < 720; y += 64) {
      ctx.fillRect(0, y, 960, 2);
    }

    // Diagonal light beam
    ctx.save();
    ctx.translate(480, 360);
    ctx.rotate(-0.35 + variant * 0.22);
    const beam = ctx.createLinearGradient(-400, 0, 400, 0);
    beam.addColorStop(0, 'transparent');
    beam.addColorStop(0.5, p2 + '28');
    beam.addColorStop(1, 'transparent');
    ctx.fillStyle = beam;
    ctx.fillRect(-450, -90, 900, 180);
    ctx.restore();

    // Stylized silhouette subject (two playful poses depending on variant)
    ctx.save();
    ctx.translate(480 + (variant % 2 === 0 ? -12 : 12), 400);

    // Shoulders / jacket
    ctx.fillStyle = '#0e1116';
    ctx.beginPath();
    ctx.moveTo(-210, 320);
    ctx.quadraticCurveTo(-190, 110, -70, 82);
    ctx.lineTo(70, 82);
    ctx.quadraticCurveTo(190, 110, 210, 320);
    ctx.closePath();
    ctx.fill();

    // Jacket accent stripe
    ctx.strokeStyle = p1;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-125, 320);
    ctx.lineTo(-92, 118);
    ctx.moveTo(125, 320);
    ctx.lineTo(92, 118);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#141820';
    ctx.beginPath();
    ctx.arc(0, -35, 96, 0, Math.PI * 2);
    ctx.fill();

    // Rim light halo on head
    ctx.strokeStyle = p2;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -35, 96, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();

    // Visor / glasses industrial motif
    ctx.fillStyle = p1;
    ctx.fillRect(-62, -58, 124, 28);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-54, -52, 42, 7);
    ctx.globalAlpha = 1;

    // Industrial badge label
    ctx.fillStyle = p2;
    ctx.font = '800 26px "Barlow Condensed", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DEMO POSE 0${(variant % 4) + 1}`, 0, 178);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText(`POTOBOK.KODOL // TEST FRAME`, 0, 206);
    ctx.restore();

    return c;
  }

  function startDemoFeed() {
    state.demoActive = true;
    state.cameraActive = false;
    stopStream();
    el.standbyOverlay.classList.add('hidden');
    el.uploadDropOverlay.classList.add('hidden');
    setStatus('demo', 'DEMO FEED // UNIT-04');
    el.vfRes.textContent = 'SIM';
    demoCanvas = buildDemoScene(0);
    if (!rafId) renderLoop();
    toast('Mode demo aktif — silakan jepret atau isi otomatis!');
  }

  function fillAllSlotsWithDemo() {
    const count = getSlotCount();
    const promises = [];
    for (let i = 0; i < count; i++) {
      const c = buildDemoScene(i);
      const dataUrl = c.toDataURL('image/jpeg', 0.92);
      state.shotAnchors[i] = window.StudioFaceTrack ? window.StudioFaceTrack.getDemoAnchor() : null;
      promises.push(setSlotImage(i, dataUrl));
    }
    Promise.all(promises).then(() => {
      updateQueueUI();
      renderMiniCard();
      toast(`${count} foto demo dimuat ke kartu!`);
      window.StudioAudio.printDone();
    });
  }

  function setStatus(kind, text) {
    el.statusLed.className = `status-led ${kind}`;
    el.statusText.textContent = text;
  }

  function stopStream() {
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      el.standbyTitle.textContent = 'KAMERA TIDAK DIDUKUNG';
      el.standbyDesc.textContent = 'Browser ini tidak mendukung akses webcam. Gunakan upload foto atau mode demo.';
      toast('Kamera tidak tersedia, gunakan upload / demo.');
      return;
    }
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: state.facingMode,
          width: { ideal: 1280 },
          height: { ideal: 960 }
        },
        audio: false
      });
      state.stream = stream;
      state.cameraActive = true;
      state.demoActive = false;
      el.videoEl.srcObject = stream;
      await el.videoEl.play();

      const track = stream.getVideoTracks()[0];
      const settings = track.getSettings ? track.getSettings() : {};
      el.vfRes.textContent = settings.height ? `${settings.height}P` : 'HD';

      el.standbyOverlay.classList.add('hidden');
      el.uploadDropOverlay.classList.add('hidden');
      setStatus('live', 'LIVE // UNIT-04');
      if (state.arEnabled && window.StudioFaceTrack) {
        el.vfFaceHud.textContent = 'AR: LOADING AI...';
        window.StudioFaceTrack.init().then((ok) => {
          el.vfFaceHud.textContent = ok ? 'AR: READY' : 'AR: OFFLINE';
        });
      }
      if (!rafId) renderLoop();
      toast('Kamera aktif!');
    } catch (err) {
      console.warn('Camera error:', err);
      el.standbyOverlay.classList.remove('hidden');
      el.standbyTitle.textContent = 'IZIN KAMERA DITOLAK / SIBUK';
      el.standbyDesc.textContent = 'Pastikan izin kamera diizinkan di browser, atau lanjutkan pakai Upload Foto / Foto Demo.';
      setStatus('standby', 'STANDBY // NO SIGNAL');
      toast('Gagal membuka kamera. Pakai demo atau upload.');
    }
  }

  function renderLoop() {
    const canvas = el.liveCanvas;
    const ctx = canvas.getContext('2d');
    const targetW = 960;
    const targetH = 720;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    let liveAnchor = null;
    if (state.arEnabled && window.StudioFaceTrack) {
      if (state.cameraActive && el.videoEl.readyState >= 2) {
        if (window.StudioFaceTrack.status === 'ready') {
          liveAnchor = window.StudioFaceTrack.detectVideo(el.videoEl, state.mirror);
          el.vfFaceHud.textContent = liveAnchor ? 'AR: FACE LOCKED' : 'AR: SEARCHING...';
        } else if (window.StudioFaceTrack.status === 'loading') {
          el.vfFaceHud.textContent = 'AR: LOADING AI...';
        }
      } else if (state.demoActive) {
        liveAnchor = window.StudioFaceTrack.getDemoAnchor();
        el.vfFaceHud.textContent = 'AR: DEMO LOCK';
      } else {
        el.vfFaceHud.textContent = 'AR: STANDBY';
      }
    } else {
      el.vfFaceHud.textContent = 'AR: OFF';
    }

    const fxSettings = {
      grain: state.grain,
      vignette: state.vignette,
      contrast: state.contrast,
      brightness: state.brightness,
      scanlines: state.scanlines,
      dateStamp: state.dateStamp,
      overlays: state.overlays,
      headgearId: state.headgearId,
      tattooId: state.tattooId,
      tattooPos: state.tattooPos,
      tattooColor: state.tattooColor,
      tattooScale: state.tattooScale,
      tattooOpacity: state.tattooOpacity,
      faceAnchor: liveAnchor
    };

    if (state.cameraActive && el.videoEl.readyState >= 2) {
      window.StudioEffects.drawFilteredCover(
        ctx, el.videoEl, 0, 0, targetW, targetH, state.effectId, fxSettings,
        { mirror: state.mirror, allowPixelMode: true }
      );
    } else if (state.demoActive && demoCanvas) {
      window.StudioEffects.drawFilteredCover(
        ctx, demoCanvas, 0, 0, targetW, targetH, state.effectId, fxSettings,
        { mirror: state.mirror, allowPixelMode: true }
      );
    } else {
      ctx.fillStyle = '#0e1013';
      ctx.fillRect(0, 0, targetW, targetH);
    }

    rafId = requestAnimationFrame(renderLoop);
  }

  function setSlotImage(index, dataUrl) {
    return new Promise((resolve) => {
      state.shots[index] = dataUrl;
      if (!dataUrl) {
        state.shotImages[index] = null;
        resolve();
        return;
      }
      const img = new Image();
      img.onload = () => {
        state.shotImages[index] = img;
        resolve();
      };
      img.onerror = () => {
        state.shotImages[index] = null;
        resolve();
      };
      img.src = dataUrl;
    });
  }

  function triggerFlash() {
    el.flashOverlay.classList.add('flash');
    setTimeout(() => el.flashOverlay.classList.remove('flash'), 60);
  }

  async function captureRawFrame() {
    // Capture clean frame (no double-baked effect so user can change filter anytime)
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 720;
    const ctx = c.getContext('2d');

    if (state.cameraActive && el.videoEl.readyState >= 2) {
      const vw = el.videoEl.videoWidth;
      const vh = el.videoEl.videoHeight;
      const sRatio = vw / vh;
      const dRatio = c.width / c.height;
      let sx = 0, sy = 0, sw = vw, sh = vh;
      if (sRatio > dRatio) {
        sw = vh * dRatio;
        sx = (vw - sw) / 2;
      } else {
        sh = vw / dRatio;
        sy = (vh - sh) / 2;
      }
      if (state.mirror) {
        ctx.translate(c.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(el.videoEl, sx, sy, sw, sh, 0, 0, c.width, c.height);
    } else {
      // Demo mode rotates through poses
      const src = buildDemoScene(state.targetSlot);
      demoCanvas = src;
      ctx.drawImage(src, 0, 0, c.width, c.height);
    }

    return c.toDataURL('image/jpeg', 0.92);
  }

  function runCountdown(seconds) {
    return new Promise((resolve) => {
      if (seconds <= 0) {
        resolve();
        return;
      }
      state.isCountingDown = true;
      el.countdownOverlay.classList.remove('hidden');
      let remaining = seconds;

      const tick = () => {
        el.countdownNum.textContent = String(remaining);
        el.countdownSub.textContent = remaining === 1 ? 'SENYUM!' : 'SIAP-SIAP';
        window.StudioAudio.countdownTick(remaining === 1);
        if (remaining <= 0) {
          el.countdownOverlay.classList.add('hidden');
          state.isCountingDown = false;
          resolve();
          return;
        }
        remaining--;
        setTimeout(tick, 900);
      };
      tick();
    });
  }

  async function takeSingleShot() {
    if (state.isCountingDown) return;
    if (!state.cameraActive && !state.demoActive) {
      toast('Aktifkan kamera atau klik Pakai Foto Demo dulu.');
      return;
    }

    el.shutterBtn.disabled = true;
    await runCountdown(state.timer);

    triggerFlash();
    window.StudioAudio.shutter();
    const dataUrl = await captureRawFrame();
    const slot = state.targetSlot;
    // Save face anchor at capture time so AR headgear & tattoos follow the face on the final card!
    if (state.arEnabled && window.StudioFaceTrack) {
      if (state.cameraActive && window.StudioFaceTrack.lastAnchor) {
        state.shotAnchors[slot] = JSON.parse(JSON.stringify(window.StudioFaceTrack.lastAnchor));
      } else if (state.demoActive) {
        state.shotAnchors[slot] = window.StudioFaceTrack.getDemoAnchor();
      } else {
        state.shotAnchors[slot] = null;
      }
    } else {
      state.shotAnchors[slot] = null;
    }
    await setSlotImage(slot, dataUrl);

    const count = getSlotCount();
    if (slot < count - 1) {
      state.targetSlot = slot + 1;
    } else {
      state.targetSlot = findFirstEmptySlot();
    }

    el.shutterBtn.disabled = false;
    updateQueueUI();
    renderMiniCard();
    toast(`Slot 0${slot + 1} tersimpan!`);

    // Check if all slots filled -> open preview automatically
    const filled = state.shots.slice(0, count).filter(Boolean).length;
    if (filled === count && !state.isBurstRunning) {
      setTimeout(() => openResultModal(), 480);
    }
  }

  async function runAutoBurst() {
    if (state.isCountingDown || state.isBurstRunning) return;
    if (!state.cameraActive && !state.demoActive) {
      startDemoFeed();
    }
    state.isBurstRunning = true;
    const count = getSlotCount();
    for (let i = 0; i < count; i++) {
      state.targetSlot = i;
      updateQueueUI();
      await runCountdown(state.timer > 0 ? Math.min(state.timer, 3) : 1);
      triggerFlash();
      window.StudioAudio.shutter();
      const dataUrl = await captureRawFrame();
      if (state.arEnabled && window.StudioFaceTrack) {
        if (state.cameraActive && window.StudioFaceTrack.lastAnchor) {
          state.shotAnchors[i] = JSON.parse(JSON.stringify(window.StudioFaceTrack.lastAnchor));
        } else if (state.demoActive) {
          state.shotAnchors[i] = window.StudioFaceTrack.getDemoAnchor();
        } else {
          state.shotAnchors[i] = null;
        }
      } else {
        state.shotAnchors[i] = null;
      }
      await setSlotImage(i, dataUrl);
      updateQueueUI();
      renderMiniCard();
      await new Promise((r) => setTimeout(r, 420));
    }
    state.isBurstRunning = false;
    window.StudioAudio.printDone();
    toast('Semua slot selesai! Membuka hasil cetak...');
    setTimeout(() => openResultModal(), 360);
  }

  function handleFileList(files, startSlot = null) {
    const arr = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) return;
    const maxSlots = getSlotCount();
    const start = startSlot !== null ? startSlot : state.targetSlot;
    let idx = start;
    const tasks = [];

    for (const file of arr) {
      if (idx >= maxSlots) break;
      const target = idx;
      tasks.push(
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = async (ev) => {
            await setSlotImage(target, ev.target.result);
            state.shotAnchors[target] = null;
            if (state.arEnabled && window.StudioFaceTrack && state.shotImages[target]) {
              const detected = await window.StudioFaceTrack.detectImage(state.shotImages[target]);
              if (detected) {
                state.shotAnchors[target] = detected;
                renderMiniCard();
              }
            }
            resolve();
          };
          reader.readAsDataURL(file);
        })
      );
      idx++;
    }

    Promise.all(tasks).then(() => {
      state.targetSlot = findFirstEmptySlot();
      updateQueueUI();
      renderMiniCard();
      if (state.mode === 'upload' && state.shots.slice(0, maxSlots).filter(Boolean).length >= maxSlots) {
        toast('Semua slot terisi! Siap dicetak.');
      } else {
        toast(`${tasks.length} foto berhasil diupload.`);
      }
      window.StudioAudio.click();
    });
  }

  // UI Builders
  function buildEffectsGrid() {
    el.effectsGrid.innerHTML = window.StudioEffects.EFFECTS.map((fx) => `
      <button type="button" class="effect-card ${fx.id === state.effectId ? 'active' : ''}" data-fx="${fx.id}">
        <div class="effect-swatch" style="background:${fx.swatch}"></div>
        <span class="effect-name">${fx.name}</span>
      </button>
    `).join('');

    el.effectsGrid.querySelectorAll('.effect-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fx = window.StudioEffects.getEffectById(btn.dataset.fx);
        state.effectId = fx.id;
        state.grain = fx.grain ?? 18;
        state.vignette = fx.vignette ?? 25;
        state.scanlines = Boolean(fx.scanlines);
        syncFilterInputs();
        el.effectsGrid.querySelectorAll('.effect-card').forEach((b) => b.classList.toggle('active', b.dataset.fx === fx.id));
        el.activeEffectBadge.textContent = `FX: ${fx.name}`;
        renderMiniCard();
        window.StudioAudio.click();
      });
    });
  }

  function buildCardsGrid() {
    el.cardsGrid.innerHTML = window.StudioCards.CARDS.map((card) => `
      <button type="button" class="card-option ${card.id === state.cardId ? 'active' : ''}" data-card="${card.id}">
        <div class="card-wireframe">${card.wireframe}</div>
        <div class="card-option-name">${card.name}</div>
        <div class="card-option-meta">${card.meta}</div>
      </button>
    `).join('');

    el.cardsGrid.querySelectorAll('.card-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cardId = btn.dataset.card;
        ensureShotArrayLength();
        el.cardsGrid.querySelectorAll('.card-option').forEach((b) => b.classList.toggle('active', b.dataset.card === state.cardId));
        updateCardMetaUI();
        updateQueueUI();
        renderMiniCard();
        window.StudioAudio.click();
      });
    });
  }

  function buildThemeSwatches() {
    el.themeSwatches.innerHTML = window.StudioCards.CARD_THEMES.map((t) => `
      <button type="button" class="theme-swatch-btn ${t.id === state.themeId ? 'active' : ''}"
        data-theme="${t.id}" title="${t.name}" style="background:${t.swatch}"></button>
    `).join('');

    el.themeSwatches.querySelectorAll('.theme-swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.themeId = btn.dataset.theme;
        el.themeSwatches.querySelectorAll('.theme-swatch-btn').forEach((b) => b.classList.toggle('active', b.dataset.theme === state.themeId));
        updateCardMetaUI();
        renderMiniCard();
        window.StudioAudio.click();
      });
    });
  }

  function buildStampChips() {
    el.stampChips.innerHTML = window.StudioCards.STAMPS.map((s) => `
      <button type="button" class="stamp-chip ${s.id === state.stampId ? 'active' : ''}" data-stamp="${s.id}">${s.label}</button>
    `).join('');

    el.stampChips.querySelectorAll('.stamp-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stampId = btn.dataset.stamp;
        el.stampChips.querySelectorAll('.stamp-chip').forEach((b) => b.classList.toggle('active', b.dataset.stamp === state.stampId));
        renderMiniCard();
        window.StudioAudio.click();
      });
    });
  }

  function buildTattooAndOverlayControls() {
    if (!window.StudioOverlays) return;

    // AR Headgear & face prop selector
    el.headgearGrid.innerHTML = (window.StudioOverlays.HEADGEAR || []).map((hg) => `
      <button type="button" class="tattoo-btn ${state.headgearId === hg.id ? 'active' : ''}" data-hg="${hg.id}">
        <span class="tattoo-glyph">${hg.glyph}</span>
        <span class="tattoo-label">${hg.name}</span>
      </button>
    `).join('');

    el.headgearGrid.querySelectorAll('.tattoo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.hg;
        state.headgearId = id;
        const found = window.StudioOverlays.HEADGEAR.find((x) => x.id === id);
        el.activeHeadgearName.textContent = found ? found.name : 'TANPA';
        el.headgearGrid.querySelectorAll('.tattoo-btn').forEach((b) => b.classList.toggle('active', b.dataset.hg === id));
        if (id !== 'none' && state.cameraActive && state.arEnabled && window.StudioFaceTrack) {
          window.StudioFaceTrack.init();
        }
        renderMiniCard();
        window.StudioAudio.click();
      });
    });

    // Multi-toggle industrial overlay filters
    el.overlayFiltersGrid.innerHTML = window.StudioOverlays.OVERLAY_FILTERS.map((ov) => `
      <button type="button" class="overlay-chip ${state.overlays.includes(ov.id) ? 'active' : ''}" data-ov="${ov.id}" title="${ov.desc}">
        <span class="overlay-chip-name">${ov.name}</span>
        <span class="overlay-chip-desc">${ov.desc}</span>
      </button>
    `).join('');

    el.overlayFiltersGrid.querySelectorAll('.overlay-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ov;
        if (state.overlays.includes(id)) {
          state.overlays = state.overlays.filter((x) => x !== id);
        } else {
          state.overlays.push(id);
        }
        btn.classList.toggle('active', state.overlays.includes(id));
        renderMiniCard();
        window.StudioAudio.click();
      });
    });

    // Tattoo decal selector
    el.tattooGrid.innerHTML = window.StudioOverlays.TATTOOS.map((t) => `
      <button type="button" class="tattoo-btn ${state.tattooId === t.id ? 'active' : ''}" data-tattoo="${t.id}">
        <span class="tattoo-glyph">${t.preview}</span>
        <span class="tattoo-label">${t.name}</span>
      </button>
    `).join('');

    el.tattooGrid.querySelectorAll('.tattoo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tattoo;
        state.tattooId = id;
        const found = window.StudioOverlays.TATTOOS.find((x) => x.id === id);
        el.activeTattooName.textContent = found ? found.name : 'TANPA';
        el.tattooGrid.querySelectorAll('.tattoo-btn').forEach((b) => b.classList.toggle('active', b.dataset.tattoo === id));
        renderMiniCard();
        window.StudioAudio.click();
      });
    });

    // Tattoo position selector
    el.tattooPosGrid.innerHTML = window.StudioOverlays.TATTOO_POSITIONS.map((p) => `
      <button type="button" class="pos-btn ${state.tattooPos === p.id ? 'active' : ''}" data-pos="${p.id}">${p.label}</button>
    `).join('');

    el.tattooPosGrid.querySelectorAll('.pos-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tattooPos = btn.dataset.pos;
        el.tattooPosGrid.querySelectorAll('.pos-btn').forEach((b) => b.classList.toggle('active', b.dataset.pos === state.tattooPos));
        renderMiniCard();
        window.StudioAudio.click();
      });
    });
  }

  function syncFilterInputs() {
    el.rangeGrain.value = state.grain;
    el.rangeVignette.value = state.vignette;
    el.rangeContrast.value = state.contrast;
    el.rangeBrightness.value = state.brightness;
    el.valGrain.textContent = `${state.grain}%`;
    el.valVignette.textContent = `${state.vignette}%`;
    el.valContrast.textContent = `${state.contrast}%`;
    el.valBrightness.textContent = `${state.brightness}%`;
    el.chkScanlines.checked = state.scanlines;
    el.chkDateStamp.checked = state.dateStamp;
  }

  function updateCardMetaUI() {
    const card = getActiveCard();
    const theme = window.StudioCards.getThemeById(state.themeId);
    el.activeCardBadge.textContent = card.name;
    el.miniCardName.textContent = card.name;
    el.miniCardMeta.textContent = `${card.slots} SLOT • ${theme.name}`;
    el.themeNameText.textContent = theme.name;
    el.dropSlotCount.textContent = String(card.slots);
  }

  function updateQueueUI() {
    const count = getSlotCount();
    const filled = state.shots.slice(0, count).filter(Boolean).length;
    el.slotProgressBadge.textContent = `${filled} / ${count} SLOT`;
    el.activeSlotText.textContent = `TARGET: SLOT 0${state.targetSlot + 1}`;
    el.shotQueue.style.gridTemplateColumns = `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`;

    let html = '';
    for (let i = 0; i < count; i++) {
      const src = state.shots[i];
      const isTarget = i === state.targetSlot;
      html += `
        <div class="shot-slot ${src ? 'filled' : ''} ${isTarget ? 'target' : ''}" data-slot="${i}">
          <span class="slot-badge">0${i + 1}</span>
          ${src
            ? `<img src="${src}" alt="Slot ${i + 1}" /><button type="button" class="slot-clear" data-clear="${i}" title="Hapus slot">×</button>`
            : `<span class="slot-empty-label">KOSONG</span>`
          }
        </div>
      `;
    }
    el.shotQueue.innerHTML = html;

    el.shotQueue.querySelectorAll('.shot-slot').forEach((slotEl) => {
      slotEl.addEventListener('click', (e) => {
        if (e.target.closest('.slot-clear')) return;
        state.targetSlot = Number(slotEl.dataset.slot);
        updateQueueUI();
        window.StudioAudio.click();
      });
    });

    el.shotQueue.querySelectorAll('.slot-clear').forEach((clrBtn) => {
      clrBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(clrBtn.dataset.clear);
        setSlotImage(idx, null).then(() => {
          state.targetSlot = idx;
          updateQueueUI();
          renderMiniCard();
          toast(`Slot 0${idx + 1} dikosongkan.`);
        });
      });
    });
  }

  function renderMiniCard() {
    window.StudioCards.renderCard(el.miniCardCanvas, state, state.shotImages);
  }

  function openResultModal() {
    const card = getActiveCard();
    const fx = window.StudioEffects.getEffectById(state.effectId);
    window.StudioCards.renderCard(el.finalCardCanvas, state, state.shotImages);

    el.modalCardTag.textContent = card.name;
    el.specTemplate.textContent = card.name;
    el.specEffect.textContent = fx.name;
    el.specSerial.textContent = state.serial;
    el.specRes.textContent = `${card.width}×${card.height}`;

    el.resultModal.classList.remove('hidden');
  }

  function closeResultModal() {
    el.resultModal.classList.add('hidden');
  }

  function switchMode(mode) {
    state.mode = mode;
    el.modeCameraBtn.classList.toggle('active', mode === 'camera');
    el.modeUploadBtn.classList.toggle('active', mode === 'upload');
    el.modeGalleryBtn.classList.toggle('active', mode === 'gallery');

    if (mode === 'gallery') {
      el.studioView.classList.add('hidden');
      el.galleryView.classList.remove('hidden');
      renderGallery();
      return;
    }

    el.galleryView.classList.add('hidden');
    el.studioView.classList.remove('hidden');

    if (mode === 'upload') {
      el.standbyOverlay.classList.add('hidden');
      el.uploadDropOverlay.classList.remove('hidden');
    } else {
      el.uploadDropOverlay.classList.add('hidden');
      if (!state.cameraActive && !state.demoActive) {
        el.standbyOverlay.classList.remove('hidden');
      }
    }
  }

  // Gallery (localStorage)
  function loadGallery() {
    try {
      return JSON.parse(localStorage.getItem(GALLERY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveGallery(items) {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(items));
      el.galleryCount.textContent = String(items.length);
      return true;
    } catch {
      toast('Memori browser penuh! Hapus sebagian arsip galeri.');
      return false;
    }
  }

  function saveCurrentCardToGallery() {
    if (!el.finalCardCanvas || el.finalCardCanvas.width === 0) {
      toast('Kartu belum siap disimpan.');
      return;
    }
    const dataUrl = el.finalCardCanvas.toDataURL('image/jpeg', 0.82);
    const items = loadGallery();
    items.unshift({
      id: Date.now(),
      serial: state.serial,
      cardName: getActiveCard().name,
      date: new Date().toLocaleDateString('id-ID'),
      img: dataUrl
    });
    if (items.length > 18) items.pop();
    if (saveGallery(items)) {
      window.StudioAudio.printDone();
      toast('Kartu disimpan ke galeri!');
    }
  }

  function renderGallery() {
    const items = loadGallery();
    el.galleryCount.textContent = String(items.length);
    if (!items.length) {
      el.galleryGrid.innerHTML = '';
      el.galleryEmpty.classList.remove('hidden');
      return;
    }
    el.galleryEmpty.classList.add('hidden');
    el.galleryGrid.innerHTML = items.map((item) => `
      <div class="gallery-item">
        <div class="gallery-img-wrap">
          <img src="${item.img}" alt="${item.serial}" />
        </div>
        <div class="gallery-meta">
          <strong>${item.cardName}</strong>
          <span>${item.date}</span>
        </div>
        <div class="gallery-item-actions">
          <button type="button" class="btn-steel" data-dl="${item.id}">UNDUH</button>
          <button type="button" class="btn-steel danger-outline" data-del="${item.id}">HAPUS</button>
        </div>
      </div>
    `).join('');

    el.galleryGrid.querySelectorAll('[data-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = items.find((x) => String(x.id) === btn.dataset.dl);
        if (!found) return;
        const a = document.createElement('a');
        a.href = found.img;
        a.download = `potobok-kodol-${found.serial}.jpg`;
        a.click();
      });
    });

    el.galleryGrid.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = items.filter((x) => String(x.id) !== btn.dataset.del);
        saveGallery(next);
        renderGallery();
        toast('Item dihapus dari galeri.');
      });
    });
  }

  function bindEvents() {
    // Mode switches
    el.modeCameraBtn.addEventListener('click', () => switchMode('camera'));
    el.modeUploadBtn.addEventListener('click', () => switchMode('upload'));
    el.modeGalleryBtn.addEventListener('click', () => switchMode('gallery'));
    el.backToStudioBtn.addEventListener('click', () => switchMode('camera'));
    el.emptyBackBtn.addEventListener('click', () => switchMode('camera'));

    // Audio toggle
    el.audioToggleBtn.addEventListener('click', () => {
      const next = !window.StudioAudio.enabled;
      window.StudioAudio.setEnabled(next);
      el.audioOnIcon.classList.toggle('hidden', !next);
      el.audioOffIcon.classList.toggle('hidden', next);
      toast(next ? 'Efek suara aktif' : 'Efek suara dimatikan');
    });

    // Camera & demo buttons
    el.startCamBtn.addEventListener('click', startCamera);
    el.demoModeBtn.addEventListener('click', startDemoFeed);
    el.uploadDemoBtn.addEventListener('click', () => {
      fillAllSlotsWithDemo();
      switchMode('camera');
      startDemoFeed();
    });

    el.camSwitchBtn.addEventListener('click', () => {
      state.facingMode = state.facingMode === 'user' ? 'environment' : 'user';
      if (state.cameraActive) startCamera();
      else toast(`Kamera berikutnya: ${state.facingMode}`);
    });

    el.arToggleBtn.addEventListener('click', () => {
      state.arEnabled = !state.arEnabled;
      el.arToggleBtn.classList.toggle('active', state.arEnabled);
      el.arToggleBtn.textContent = state.arEnabled ? 'AR: ON' : 'AR: OFF';
      if (state.arEnabled && state.cameraActive && window.StudioFaceTrack) {
        window.StudioFaceTrack.init();
      }
      toast(state.arEnabled ? 'AI Face Tracking aktif!' : 'AI Face Tracking dimatikan.');
    });

    el.gridToggleBtn.addEventListener('click', () => {
      state.grid = !state.grid;
      el.gridToggleBtn.classList.toggle('active', state.grid);
      el.vfGrid.classList.toggle('off', !state.grid);
    });

    el.mirrorToggleBtn.addEventListener('click', () => {
      state.mirror = !state.mirror;
      el.mirrorToggleBtn.classList.toggle('active', state.mirror);
    });

    // File uploads
    el.quickUploadInput.addEventListener('change', (e) => {
      handleFileList(e.target.files, 0);
      e.target.value = '';
    });
    el.bulkUploadInput.addEventListener('change', (e) => {
      handleFileList(e.target.files, 0);
      e.target.value = '';
    });
    el.slotUploadInput.addEventListener('change', (e) => {
      handleFileList(e.target.files, state.targetSlot);
      e.target.value = '';
    });

    // Drag and drop upload
    ['dragenter', 'dragover'].forEach((evtName) => {
      el.dropFrame.addEventListener(evtName, (e) => {
        e.preventDefault();
        el.dropFrame.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evtName) => {
      el.dropFrame.addEventListener(evtName, (e) => {
        e.preventDefault();
        el.dropFrame.classList.remove('dragover');
      });
    });
    el.dropFrame.addEventListener('drop', (e) => {
      handleFileList(e.dataTransfer.files, 0);
    });

    // Timer buttons
    el.timerGroup.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.timer = Number(btn.dataset.timer);
        el.timerGroup.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        el.vfTimerHud.textContent = `TMR: ${state.timer}S`;
        window.StudioAudio.click();
      });
    });

    // Shutter & deck actions
    el.shutterBtn.addEventListener('click', takeSingleShot);
    el.autoBurstBtn.addEventListener('click', runAutoBurst);
    el.resetShotsBtn.addEventListener('click', () => {
      Promise.all([0, 1, 2, 3].map((i) => setSlotImage(i, null))).then(() => {
        state.shotAnchors = [null, null, null, null];
        state.targetSlot = 0;
        updateQueueUI();
        renderMiniCard();
        toast('Semua foto sesi telah direset.');
      });
    });

    // Rack tabs
    document.querySelectorAll('.rack-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const name = tab.dataset.tab;
        state.activeTab = name;
        document.querySelectorAll('.rack-tab').forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `tab-${name}`));
        window.StudioAudio.click();
      });
    });

    // Filter sliders
    el.rangeGrain.addEventListener('input', () => {
      state.grain = Number(el.rangeGrain.value);
      el.valGrain.textContent = `${state.grain}%`;
      renderMiniCard();
    });
    el.rangeVignette.addEventListener('input', () => {
      state.vignette = Number(el.rangeVignette.value);
      el.valVignette.textContent = `${state.vignette}%`;
      renderMiniCard();
    });
    el.rangeContrast.addEventListener('input', () => {
      state.contrast = Number(el.rangeContrast.value);
      el.valContrast.textContent = `${state.contrast}%`;
      renderMiniCard();
    });
    el.rangeBrightness.addEventListener('input', () => {
      state.brightness = Number(el.rangeBrightness.value);
      el.valBrightness.textContent = `${state.brightness}%`;
      renderMiniCard();
    });
    el.chkScanlines.addEventListener('change', () => {
      state.scanlines = el.chkScanlines.checked;
      renderMiniCard();
    });
    el.chkDateStamp.addEventListener('change', () => {
      state.dateStamp = el.chkDateStamp.checked;
      renderMiniCard();
    });

    // Tattoo & overlay controls
    el.clearOverlaysBtn.addEventListener('click', () => {
      state.overlays = [];
      state.headgearId = 'none';
      state.tattooId = 'none';
      el.overlayFiltersGrid.querySelectorAll('.overlay-chip').forEach((b) => b.classList.remove('active'));
      el.headgearGrid.querySelectorAll('.tattoo-btn').forEach((b) => b.classList.toggle('active', b.dataset.hg === 'none'));
      el.activeHeadgearName.textContent = 'TANPA';
      el.tattooGrid.querySelectorAll('.tattoo-btn').forEach((b) => b.classList.toggle('active', b.dataset.tattoo === 'none'));
      el.activeTattooName.textContent = 'TANPA';
      renderMiniCard();
      toast('Semua helm, tato & overlay dibersihkan.');
    });

    el.tattooColorSwatches.querySelectorAll('.ink-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tattooColor = btn.dataset.ink;
        el.tattooColorSwatches.querySelectorAll('.ink-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderMiniCard();
        window.StudioAudio.click();
      });
    });

    el.rangeTattooScale.addEventListener('input', () => {
      state.tattooScale = Number(el.rangeTattooScale.value);
      el.valTattooScale.textContent = `${state.tattooScale}%`;
      renderMiniCard();
    });

    el.rangeTattooOpacity.addEventListener('input', () => {
      state.tattooOpacity = Number(el.rangeTattooOpacity.value);
      el.valTattooOpacity.textContent = `${state.tattooOpacity}%`;
      renderMiniCard();
    });
    el.resetFiltersBtn.addEventListener('click', () => {
      state.effectId = 'raw';
      state.grain = 18;
      state.vignette = 25;
      state.contrast = 105;
      state.brightness = 100;
      state.scanlines = false;
      state.dateStamp = true;
      syncFilterInputs();
      el.effectsGrid.querySelectorAll('.effect-card').forEach((b) => b.classList.toggle('active', b.dataset.fx === 'raw'));
      el.activeEffectBadge.textContent = 'FX: RAW';
      renderMiniCard();
      toast('Filter dikembalikan ke standar.');
    });

    // Stamp & card text inputs
    el.inputTitle.addEventListener('input', () => { state.title = el.inputTitle.value; renderMiniCard(); });
    el.inputSubtitle.addEventListener('input', () => { state.subtitle = el.inputSubtitle.value; renderMiniCard(); });
    el.inputOperator.addEventListener('input', () => { state.operator = el.inputOperator.value; renderMiniCard(); });
    el.regenSerialBtn.addEventListener('click', () => {
      state.serial = makeSerial();
      el.vfSerial.textContent = `SN: ${state.serial}`;
      renderMiniCard();
      toast(`Serial baru: ${state.serial}`);
    });
    el.chkBarcode.addEventListener('change', () => { state.showBarcode = el.chkBarcode.checked; renderMiniCard(); });
    el.chkCropMarks.addEventListener('change', () => { state.showCropMarks = el.chkCropMarks.checked; renderMiniCard(); });
    el.chkCardDate.addEventListener('change', () => { state.showCardDate = el.chkCardDate.checked; renderMiniCard(); });

    // Preview & modal actions
    el.openPreviewBtn.addEventListener('click', openResultModal);
    el.generateCardBtn.addEventListener('click', openResultModal);
    el.miniPreviewBtn.addEventListener('click', openResultModal);
    el.closeModalBtn.addEventListener('click', closeResultModal);
    el.resultModal.addEventListener('click', (e) => {
      if (e.target === el.resultModal) closeResultModal();
    });

    el.downloadPngBtn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.download = `potobok-kodol-${state.cardId}-${state.serial}.png`;
      a.href = el.finalCardCanvas.toDataURL('image/png');
      a.click();
      window.StudioAudio.printDone();
      toast('Kartu HD PNG berhasil diunduh!');
    });

    el.copyImageBtn.addEventListener('click', () => {
      if (!navigator.clipboard || !window.ClipboardItem) {
        toast('Salin gambar tidak didukung browser ini.');
        return;
      }
      el.finalCardCanvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          toast('Gambar kartu disalin ke clipboard!');
        } catch {
          toast('Gagal menyalin gambar.');
        }
      }, 'image/png');
    });

    el.saveGalleryBtn.addEventListener('click', saveCurrentCardToGallery);
    el.printCardBtn.addEventListener('click', () => window.print());
    el.newSessionBtn.addEventListener('click', () => {
      Promise.all([0, 1, 2, 3].map((i) => setSlotImage(i, null))).then(() => {
        state.shotAnchors = [null, null, null, null];
        state.targetSlot = 0;
        state.serial = makeSerial();
        el.vfSerial.textContent = `SN: ${state.serial}`;
        updateQueueUI();
        renderMiniCard();
        closeResultModal();
        toast('Sesi baru siap!');
      });
    });

    // Clear gallery
    el.clearGalleryBtn.addEventListener('click', () => {
      saveGallery([]);
      renderGallery();
      toast('Semua arsip galeri dihapus.');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.code === 'Space' && state.mode === 'camera' && el.resultModal.classList.contains('hidden')) {
        e.preventDefault();
        takeSingleShot();
      } else if (e.code === 'Escape' && !el.resultModal.classList.contains('hidden')) {
        closeResultModal();
      }
    });
  }

  function init() {
    cacheElements();
    updateClock();
    setInterval(updateClock, 1000);
    el.vfSerial.textContent = `SN: ${state.serial}`;
    el.galleryCount.textContent = String(loadGallery().length);

    buildEffectsGrid();
    buildTattooAndOverlayControls();
    buildCardsGrid();
    buildThemeSwatches();
    buildStampChips();
    syncFilterInputs();
    updateCardMetaUI();
    updateQueueUI();
    renderMiniCard();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
