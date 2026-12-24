// Industrial & analog film effects engine
(function () {
  const EFFECTS = [
    {
      id: 'raw',
      name: 'RAW',
      swatch: 'linear-gradient(135deg, #3b4252, #88c0d0, #d8dee9)',
      filter: 'contrast(1.02) saturate(1.02)',
      tint: null,
      grain: 8,
      vignette: 14,
      duotone: null,
      pixelMode: null
    },
    {
      id: 'kodak-rust',
      name: 'RUST 400',
      swatch: 'linear-gradient(135deg, #3b1d14, #b85c38, #e8b074)',
      filter: 'contrast(1.12) saturate(1.08) sepia(0.26) hue-rotate(-8deg)',
      tint: 'rgba(255, 110, 40, 0.10)',
      grain: 26,
      vignette: 32
    },
    {
      id: 'tungsten',
      name: 'TUNGSTEN',
      swatch: 'linear-gradient(135deg, #10253f, #2e5d88, #8ecae6)',
      filter: 'contrast(1.14) saturate(0.95) brightness(0.98) hue-rotate(8deg)',
      tint: 'rgba(30, 120, 210, 0.14)',
      grain: 20,
      vignette: 28
    },
    {
      id: 'mono-noir',
      name: 'NOIR BW',
      swatch: 'linear-gradient(135deg, #0b0b0d, #555961, #e6e6e6)',
      filter: 'grayscale(1) contrast(1.38) brightness(0.96)',
      tint: null,
      grain: 28,
      vignette: 42
    },
    {
      id: 'silver-grit',
      name: 'SILVER',
      swatch: 'linear-gradient(135deg, #272b30, #7f8892, #cfd5dc)',
      filter: 'grayscale(1) contrast(1.08) brightness(1.08)',
      tint: 'rgba(180, 195, 210, 0.08)',
      grain: 34,
      vignette: 24
    },
    {
      id: 'amber-crt',
      name: 'AMBER CRT',
      swatch: 'linear-gradient(135deg, #1f1404, #b06c08, #ffc247)',
      filter: 'grayscale(1) contrast(1.22) brightness(1.02) sepia(1) saturate(2.1) hue-rotate(-8deg)',
      tint: 'rgba(255, 174, 0, 0.08)',
      grain: 22,
      vignette: 45,
      scanlines: true
    },
    {
      id: 'cctv-green',
      name: 'CCTV NV',
      swatch: 'linear-gradient(135deg, #061b0e, #1a6635, #57e389)',
      filter: 'grayscale(1) contrast(1.28) brightness(1.04) sepia(0.85) hue-rotate(68deg) saturate(1.8)',
      tint: 'rgba(20, 220, 95, 0.08)',
      grain: 36,
      vignette: 50,
      scanlines: true
    },
    {
      id: 'blueprint',
      name: 'BLUEPRINT',
      swatch: 'linear-gradient(135deg, #071f49, #1b56b3, #b3d4ff)',
      filter: 'grayscale(1) contrast(1.35) brightness(1.02)',
      tint: 'rgba(20, 90, 210, 0.45)',
      blendMode: 'screen',
      grain: 14,
      vignette: 30,
      pixelMode: 'blueprint'
    },
    {
      id: 'hazard-duo',
      name: 'HAZARD',
      swatch: 'linear-gradient(135deg, #111111, #d94e1f, #ffbe0b)',
      filter: 'grayscale(1) contrast(1.42)',
      grain: 22,
      vignette: 26,
      pixelMode: 'duotone',
      duotone: { dark: [18, 18, 22], light: [255, 128, 36] }
    },
    {
      id: 'concrete',
      name: 'CONCRETE',
      swatch: 'linear-gradient(135deg, #2d2f33, #6d7073, #b5b2a8)',
      filter: 'saturate(0.45) contrast(1.08) brightness(1.02) sepia(0.1)',
      tint: 'rgba(130, 126, 118, 0.12)',
      grain: 24,
      vignette: 28
    },
    {
      id: 'vhs-fade',
      name: 'VHS 98',
      swatch: 'linear-gradient(135deg, #2c1e3e, #9c4a6b, #5bc0be)',
      filter: 'contrast(0.95) saturate(1.22) brightness(1.04) hue-rotate(-10deg)',
      tint: 'rgba(160, 70, 150, 0.10)',
      grain: 30,
      vignette: 34,
      scanlines: true
    },
    {
      id: 'chrome-x',
      name: 'CHROME X',
      swatch: 'linear-gradient(135deg, #151b24, #4c647d, #e4edf5)',
      filter: 'saturate(0.28) contrast(1.32) brightness(1.02)',
      tint: 'rgba(180, 210, 240, 0.10)',
      grain: 18,
      vignette: 38
    }
  ];

  // Cached noise tile for fast real-time grain rendering
  let grainTile = null;
  function getGrainTile() {
    if (grainTile) return grainTile;
    grainTile = document.createElement('canvas');
    grainTile.width = 160;
    grainTile.height = 160;
    const gctx = grainTile.getContext('2d');
    const img = gctx.createImageData(160, 160);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
    return grainTile;
  }

  function getEffectById(id) {
    return EFFECTS.find((e) => e.id === id) || EFFECTS[0];
  }

  function buildFilterString(effect, settings) {
    const contrastScale = (settings.contrast ?? 100) / 100;
    const brightScale = (settings.brightness ?? 100) / 100;
    return `${effect.filter} contrast(${contrastScale.toFixed(2)}) brightness(${brightScale.toFixed(2)})`;
  }

  function applyPixelMode(ctx, x, y, w, h, effect) {
    if (!effect.pixelMode) return;
    try {
      const imgData = ctx.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      const d = imgData.data;

      if (effect.pixelMode === 'duotone' && effect.duotone) {
        const dark = effect.duotone.dark;
        const light = effect.duotone.light;
        for (let i = 0; i < d.length; i += 4) {
          const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          const t = Math.min(1, Math.max(0, (lum - 0.12) / 0.78));
          d[i] = dark[0] + (light[0] - dark[0]) * t;
          d[i + 1] = dark[1] + (light[1] - dark[1]) * t;
          d[i + 2] = dark[2] + (light[2] - dark[2]) * t;
        }
      } else if (effect.pixelMode === 'blueprint') {
        for (let i = 0; i < d.length; i += 4) {
          const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          const t = Math.min(1, Math.max(0, lum));
          d[i] = 10 + t * 185;
          d[i + 1] = 44 + t * 185;
          d[i + 2] = 112 + t * 140;
        }
      }

      ctx.putImageData(imgData, Math.round(x), Math.round(y));
    } catch (e) {
      // Ignore cross-origin or zero-size errors gracefully
    }
  }

  function applyOverlays(ctx, x, y, w, h, effect, settings) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Color tint overlay
    if (effect.tint && effect.pixelMode !== 'duotone' && effect.pixelMode !== 'blueprint') {
      ctx.globalCompositeOperation = effect.blendMode || 'source-over';
      ctx.fillStyle = effect.tint;
      ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Film grain
    const grainAmount = settings.grain ?? effect.grain ?? 0;
    if (grainAmount > 0) {
      const tile = getGrainTile();
      ctx.globalAlpha = (grainAmount / 100) * 0.24;
      ctx.globalCompositeOperation = 'overlay';
      const ox = Math.floor(Math.random() * 80);
      const oy = Math.floor(Math.random() * 80);
      for (let gx = x - ox; gx < x + w; gx += tile.width) {
        for (let gy = y - oy; gy < y + h; gy += tile.height) {
          ctx.drawImage(tile, gx, gy);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    // Scanlines
    if (settings.scanlines || effect.scanlines) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      const step = Math.max(3, Math.round(h / 110));
      for (let sy = y; sy < y + h; sy += step) {
        ctx.fillRect(x, sy, w, Math.max(1, Math.floor(step * 0.42)));
      }
    }

    // Vignette
    const vigAmount = settings.vignette ?? effect.vignette ?? 0;
    if (vigAmount > 0) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rOuter = Math.hypot(w, h) * 0.56;
      const rInner = Math.min(w, h) * 0.28;
      const grad = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(vigAmount / 100) * 0.78})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }

    // Vintage amber date stamp
    if (settings.dateStamp) {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yy = String(now.getFullYear()).slice(-2);
      const stampText = `'${yy} ${mm} ${dd}`;
      const fontSize = Math.max(11, Math.round(w * 0.036));
      ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(255, 118, 28, 0.92)';
      ctx.shadowColor = 'rgba(255, 80, 0, 0.75)';
      ctx.shadowBlur = 8;
      ctx.fillText(stampText, x + w - fontSize * 0.9, y + h - fontSize * 0.7);
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // Draw an image/video with object-fit: cover and apply effect
  function drawFilteredCover(ctx, source, x, y, w, h, effectId, settings = {}, options = {}) {
    const effect = getEffectById(effectId);
    const sw = source.videoWidth || source.naturalWidth || source.width;
    const sh = source.videoHeight || source.naturalHeight || source.height;
    if (!sw || !sh) return;

    const sRatio = sw / sh;
    const dRatio = w / h;
    let sx = 0, sy = 0, sWidth = sw, sHeight = sh;

    if (sRatio > dRatio) {
      sWidth = sh * dRatio;
      sx = (sw - sWidth) / 2;
    } else {
      sHeight = sw / dRatio;
      sy = (sh - sHeight) / 2;
    }

    ctx.save();
    if (options.mirror) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.filter = buildFilterString(effect, settings);
      ctx.drawImage(source, sx, sy, sWidth, sHeight, 0, 0, w, h);
    } else {
      ctx.filter = buildFilterString(effect, settings);
      ctx.drawImage(source, sx, sy, sWidth, sHeight, x, y, w, h);
    }
    ctx.filter = 'none';
    ctx.restore();

    if (effect.pixelMode && options.allowPixelMode !== false) {
      applyPixelMode(ctx, x, y, w, h, effect);
    }

    if (window.StudioOverlays && (
      settings.overlays?.length ||
      (settings.tattooId && settings.tattooId !== 'none') ||
      (settings.headgearId && settings.headgearId !== 'none')
    )) {
      const sourceAspect = sw / sh;
      window.StudioOverlays.drawAllOverlays(ctx, x, y, w, h, {
        ...settings,
        sourceAspect
      });
    }

    applyOverlays(ctx, x, y, w, h, effect, settings);
  }

  window.StudioEffects = {
    EFFECTS,
    getEffectById,
    drawFilteredCover
  };
})();
