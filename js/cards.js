// Industrial photobooth card & frame templates renderer
(function () {
  const CARD_THEMES = [
    {
      id: 'carbon',
      name: 'CARBON',
      swatch: '#16181d',
      bg: '#16181d',
      panel: '#1f232b',
      text: '#f1efe9',
      dim: '#8f96a3',
      border: '#343b47',
      accent: '#ff5e1a',
      slotBg: '#0c0e11'
    },
    {
      id: 'concrete',
      name: 'CONCRETE',
      swatch: '#d6d4ce',
      bg: '#d9d7d1',
      panel: '#ceccc5',
      text: '#16181c',
      dim: '#545860',
      border: '#9d9a92',
      accent: '#ff5514',
      slotBg: '#1c1e22'
    },
    {
      id: 'hazard',
      name: 'HAZARD',
      swatch: '#f2b705',
      bg: '#f2b705',
      panel: '#171717',
      text: '#141414',
      dim: '#3b3312',
      border: '#141414',
      accent: '#141414',
      slotBg: '#111111'
    },
    {
      id: 'rust',
      name: 'OXIDE',
      swatch: '#7d3421',
      bg: '#241714',
      panel: '#311e1a',
      text: '#f5e7e0',
      dim: '#b8948a',
      border: '#5c362c',
      accent: '#ff6f38',
      slotBg: '#120b09'
    },
    {
      id: 'olive',
      name: 'CARGO',
      swatch: '#4c5741',
      bg: '#272c22',
      panel: '#32382c',
      text: '#eff1e8',
      dim: '#9fa694',
      border: '#535e48',
      accent: '#f0b429',
      slotBg: '#141712'
    },
    {
      id: 'blueprint',
      name: 'BLUEPRINT',
      swatch: '#134696',
      bg: '#0d3169',
      panel: '#113c80',
      text: '#f0f6ff',
      dim: '#8fb4ea',
      border: '#3b73c9',
      accent: '#ffd166',
      slotBg: '#081e42'
    }
  ];

  const STAMPS = [
    { id: 'none', label: 'TANPA' },
    { id: 'passed', label: 'QC PASSED' },
    { id: 'classified', label: 'CLASSIFIED' },
    { id: 'approved', label: 'APPROVED' },
    { id: 'unit04', label: 'UNIT-04' },
    { id: 'kodol', label: 'KODOL LTD' }
  ];

  const CARDS = [
    {
      id: 'strip-04',
      name: 'STRIP-04',
      meta: '1×4 Strip Vertikal',
      slots: 4,
      width: 600,
      height: 1760,
      wireframe: `<svg viewBox="0 0 32 52" fill="none"><rect x="6" y="2" width="20" height="48" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="9" y="6" width="14" height="8" fill="currentColor" opacity="0.45"/><rect x="9" y="16" width="14" height="8" fill="currentColor" opacity="0.45"/><rect x="9" y="26" width="14" height="8" fill="currentColor" opacity="0.45"/><rect x="9" y="36" width="14" height="8" fill="currentColor" opacity="0.45"/></svg>`
    },
    {
      id: 'grid-2x2',
      name: 'GRID-2×2',
      meta: '4 Foto Kotak 2×2',
      slots: 4,
      width: 1080,
      height: 1320,
      wireframe: `<svg viewBox="0 0 44 52" fill="none"><rect x="4" y="3" width="36" height="46" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="8" y="8" width="13" height="16" fill="currentColor" opacity="0.45"/><rect x="23" y="8" width="13" height="16" fill="currentColor" opacity="0.45"/><rect x="8" y="26" width="13" height="16" fill="currentColor" opacity="0.45"/><rect x="23" y="26" width="13" height="16" fill="currentColor" opacity="0.45"/></svg>`
    },
    {
      id: 'polaroid',
      name: 'STEEL-ID',
      meta: '1 Foto Kartu Lebar',
      slots: 1,
      width: 960,
      height: 1180,
      wireframe: `<svg viewBox="0 0 44 52" fill="none"><rect x="5" y="3" width="34" height="46" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="9" y="8" width="26" height="28" fill="currentColor" opacity="0.45"/><line x1="9" y1="41" x2="26" y2="41" stroke="currentColor" stroke-width="2"/><line x1="9" y1="45" x2="18" y2="45" stroke="currentColor" stroke-width="1.2" opacity="0.6"/></svg>`
    },
    {
      id: 'contact-sheet',
      name: 'FILM-SHEET',
      meta: 'Contact Sheet 35mm',
      slots: 4,
      width: 1120,
      height: 1400,
      wireframe: `<svg viewBox="0 0 48 52" fill="none"><rect x="3" y="4" width="42" height="44" rx="1.5" stroke="currentColor" stroke-width="1.5"/><line x1="8" y1="4" x2="8" y2="48" stroke="currentColor" stroke-dasharray="2 2"/><line x1="40" y1="4" x2="40" y2="48" stroke="currentColor" stroke-dasharray="2 2"/><rect x="11" y="9" width="12" height="14" fill="currentColor" opacity="0.45"/><rect x="25" y="9" width="12" height="14" fill="currentColor" opacity="0.45"/><rect x="11" y="27" width="12" height="14" fill="currentColor" opacity="0.45"/><rect x="25" y="27" width="12" height="14" fill="currentColor" opacity="0.45"/></svg>`
    },
    {
      id: 'badge-id',
      name: 'WORKER-ID',
      meta: 'Kartu Akses Pabrik',
      slots: 1,
      width: 820,
      height: 1220,
      wireframe: `<svg viewBox="0 0 40 52" fill="none"><rect x="6" y="3" width="28" height="46" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="15" y="6" width="10" height="2.5" rx="1" fill="currentColor"/><rect x="10" y="13" width="20" height="20" fill="currentColor" opacity="0.45"/><line x1="10" y1="38" x2="28" y2="38" stroke="currentColor" stroke-width="2"/><rect x="10" y="42" width="20" height="4" fill="currentColor" opacity="0.3"/></svg>`
    },
    {
      id: 'ticket',
      name: 'TICKET-LAB',
      meta: 'Tiket Manifest 3 Foto',
      slots: 3,
      width: 680,
      height: 1620,
      wireframe: `<svg viewBox="0 0 36 52" fill="none"><rect x="5" y="2" width="26" height="48" rx="1.5" stroke="currentColor" stroke-width="1.5"/><line x1="5" y1="37" x2="31" y2="37" stroke="currentColor" stroke-dasharray="2.5 2"/><rect x="9" y="6" width="18" height="8.5" fill="currentColor" opacity="0.45"/><rect x="9" y="16.5" width="18" height="8.5" fill="currentColor" opacity="0.45"/><rect x="9" y="27" width="18" height="8.5" fill="currentColor" opacity="0.45"/><rect x="9" y="41" width="18" height="5" fill="currentColor" opacity="0.3"/></svg>`
    },
    {
      id: 'duo-wide',
      name: 'DUO-SLATE',
      meta: '2 Foto Horizontal',
      slots: 2,
      width: 1200,
      height: 1080,
      wireframe: `<svg viewBox="0 0 52 46" fill="none"><rect x="3" y="4" width="46" height="38" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="11" width="18" height="22" fill="currentColor" opacity="0.45"/><rect x="27" y="11" width="18" height="22" fill="currentColor" opacity="0.45"/><line x1="7" y1="37" x2="26" y2="37" stroke="currentColor" stroke-width="1.5"/></svg>`
    },
    {
      id: 'magazine',
      name: 'COVER-IND',
      meta: 'Cover Poster 1 Foto',
      slots: 1,
      width: 1000,
      height: 1380,
      wireframe: `<svg viewBox="0 0 42 52" fill="none"><rect x="4" y="2" width="34" height="48" rx="1.5" stroke="currentColor" stroke-width="1.5"/><rect x="8" y="6" width="26" height="6" fill="currentColor" opacity="0.7"/><rect x="8" y="14" width="26" height="27" fill="currentColor" opacity="0.38"/><line x1="8" y1="45" x2="24" y2="45" stroke="currentColor" stroke-width="1.5"/></svg>`
    }
  ];

  function getCardById(id) {
    return CARDS.find((c) => c.id === id) || CARDS[0];
  }

  function getThemeById(id) {
    return CARD_THEMES.find((t) => t.id === id) || CARD_THEMES[0];
  }

  function drawHazardStripe(ctx, x, y, w, h, colorA, colorB, stripeW = 14) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = colorB;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = colorA;
    for (let sx = x - h - stripeW; sx < x + w + h; sx += stripeW * 2) {
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + stripeW, y + h);
      ctx.lineTo(sx + stripeW + h, y);
      ctx.lineTo(sx + h, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCropMarks(ctx, w, h, color, len = 26, pad = 16) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    const corners = [
      [pad, pad, 1, 1],
      [w - pad, pad, -1, 1],
      [pad, h - pad, 1, -1],
      [w - pad, h - pad, -1, -1]
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * len, cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBarcode(ctx, x, y, w, h, color, seedStr = 'KDL2026') {
    ctx.save();
    ctx.fillStyle = color;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    let cx = x;
    let idx = 0;
    while (cx < x + w - 2) {
      hash = Math.imul(hash ^ (idx + 17), 16777619) >>> 0;
      const barW = (hash % 4) + 1.5;
      const gap = ((hash >> 3) % 3) + 1.5;
      if (idx % 1 === 0 && cx + barW <= x + w) {
        const barH = (hash % 11 === 0) ? h : h * 0.88;
        ctx.fillRect(cx, y, barW, barH);
      }
      cx += barW + gap;
      idx++;
    }
    ctx.restore();
  }

  function drawStampBadge(ctx, stampId, x, y, accentColor, scale = 1) {
    if (!stampId || stampId === 'none') return;
    const stamp = STAMPS.find((s) => s.id === stampId);
    if (!stamp) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.14);
    ctx.scale(scale, scale);

    ctx.font = '800 22px "Barlow Condensed", Impact, sans-serif';
    const textW = ctx.measureText(stamp.label).width;
    const bw = Math.max(128, textW + 34);
    const bh = 44;

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10);

    ctx.fillStyle = accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stamp.label, 0, 1);

    ctx.restore();
  }

  function drawPhotoSlot(ctx, img, x, y, w, h, slotIndex, theme, effectId, filterSettings, labelOverride, faceAnchor) {
    ctx.save();
    ctx.fillStyle = theme.slotBg;
    ctx.fillRect(x, y, w, h);

    if (img) {
      window.StudioEffects.drawFilteredCover(ctx, img, x, y, w, h, effectId, {
        ...filterSettings,
        faceAnchor: faceAnchor || null
      }, {
        mirror: false,
        allowPixelMode: true
      });
    } else {
      // Industrial empty slot placeholder
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = `700 ${Math.max(14, Math.round(w * 0.045))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelOverride || `SLOT 0${slotIndex + 1}`, x + w / 2, y + h / 2);
    }

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  function getDateFormatted() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${d.getFullYear()}.${mm}.${dd}`;
  }

  function renderCard(canvas, state, images) {
    const card = getCardById(state.cardId);
    const theme = getThemeById(state.themeId);
    const W = card.width;
    const H = card.height;

    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Background fill
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle industrial grid on card background
    ctx.save();
    ctx.strokeStyle = theme.text;
    ctx.globalAlpha = 0.035;
    ctx.lineWidth = 1;
    const gridStep = 40;
    for (let gx = 0; gx < W; gx += gridStep) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += gridStep) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }
    ctx.restore();

    const title = (state.title || 'POTOBOK.KODOL').toUpperCase();
    const subtitle = (state.subtitle || 'UNIT 04 // INDUSTRIAL ZONE').toUpperCase();
    const operator = (state.operator || 'OPERATOR-01').toUpperCase();
    const serial = state.serial || 'KDL-2026-0001';
    const dateStr = getDateFormatted();
    const fxSettings = {
      grain: state.grain,
      vignette: state.vignette,
      contrast: state.contrast,
      brightness: state.brightness,
      scanlines: state.scanlines,
      dateStamp: state.dateStamp,
      overlays: state.overlays || [],
      headgearId: state.headgearId || 'none',
      tattooId: state.tattooId || 'none',
      tattooPos: state.tattooPos || 'cheek-r',
      tattooColor: state.tattooColor || '#ff5e1a',
      tattooScale: state.tattooScale ?? 100,
      tattooOpacity: state.tattooOpacity ?? 85
    };
    const anchors = state.shotAnchors || [];

    // Border frame
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, W - 20, H - 20);

    if (card.id === 'strip-04') {
      drawHazardStripe(ctx, 12, 12, W - 24, 18, theme.accent, '#141414', 14);
      const padX = 44;
      const topY = 58;
      const gap = 22;
      const slotW = W - padX * 2;
      const slotH = 342;
      for (let i = 0; i < 4; i++) {
        drawPhotoSlot(ctx, images[i], padX, topY + i * (slotH + gap), slotW, slotH, i, theme, state.effectId, fxSettings, null, anchors[i]);
      }

      const fy = topY + 4 * slotH + 3 * gap + 46;
      ctx.fillStyle = theme.text;
      ctx.font = '800 54px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, W / 2, fy + 32);

      ctx.fillStyle = theme.dim;
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText(subtitle, W / 2, fy + 64);

      if (state.showBarcode) {
        drawBarcode(ctx, padX + 40, fy + 88, W - padX * 2 - 80, 46, theme.text, serial);
      }
      ctx.fillStyle = theme.dim;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      const metaLine = state.showCardDate ? `${serial}  //  ${dateStr}` : serial;
      ctx.fillText(metaLine, W / 2, fy + 162);

      drawStampBadge(ctx, state.stampId, W - 115, fy - 48, theme.accent, 0.9);
    } else if (card.id === 'grid-2x2') {
      drawHazardStripe(ctx, 12, 12, W - 24, 18, theme.accent, '#141414', 16);
      // Header bar
      ctx.fillStyle = theme.text;
      ctx.font = '800 58px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, 54, 100);
      ctx.fillStyle = theme.accent;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(serial, W - 54, 88);
      if (state.showCardDate) {
        ctx.fillStyle = theme.dim;
        ctx.font = '500 14px "JetBrains Mono", monospace';
        ctx.fillText(dateStr, W - 54, 108);
      }

      const padX = 52;
      const gap = 24;
      const topY = 136;
      const slotW = (W - padX * 2 - gap) / 2;
      const slotH = 468;
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        drawPhotoSlot(
          ctx,
          images[i],
          padX + col * (slotW + gap),
          topY + row * (slotH + gap),
          slotW,
          slotH,
          i,
          theme,
          state.effectId,
          fxSettings,
          null,
          anchors[i]
        );
      }

      const fy = topY + 2 * slotH + gap + 58;
      ctx.fillStyle = theme.dim;
      ctx.font = '600 19px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(subtitle, 54, fy + 26);

      if (state.showBarcode) {
        drawBarcode(ctx, W - 304, fy - 4, 250, 52, theme.text, serial);
      }
      drawStampBadge(ctx, state.stampId, W - 150, topY + slotH - 40, theme.accent, 1.05);
    } else if (card.id === 'polaroid') {
      const padX = 64;
      const topY = 66;
      const slotW = W - padX * 2;
      const slotH = 820;
      drawPhotoSlot(ctx, images[0], padX, topY, slotW, slotH, 0, theme, state.effectId, fxSettings, null, anchors[0]);

      // Corner rivets on frame
      ctx.fillStyle = theme.border;
      [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].forEach(([rx, ry]) => {
        ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.fill();
      });

      const fy = topY + slotH + 54;
      ctx.fillStyle = theme.text;
      ctx.font = '800 66px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, padX, fy + 28);

      ctx.fillStyle = theme.dim;
      ctx.font = '500 19px "JetBrains Mono", monospace';
      ctx.fillText(subtitle, padX, fy + 66);

      if (state.showCardDate) {
        ctx.fillStyle = theme.accent;
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillText(`${operator} // ${dateStr}`, padX, fy + 104);
      }

      if (state.showBarcode) {
        drawBarcode(ctx, W - padX - 240, fy + 18, 240, 56, theme.text, serial);
        ctx.fillStyle = theme.dim;
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(serial, W - padX, fy + 94);
      }

      drawStampBadge(ctx, state.stampId, W - padX - 110, topY + 60, theme.accent, 1.15);
    } else if (card.id === 'contact-sheet') {
      // Sprocket holes along both vertical edges
      const holeW = 24, holeH = 34;
      ctx.fillStyle = theme.text;
      ctx.globalAlpha = 0.2;
      for (let hy = 50; hy < H - 40; hy += 70) {
        ctx.fillRect(28, hy, holeW, holeH);
        ctx.fillRect(W - 28 - holeW, hy, holeW, holeH);
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = theme.accent;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`KODOL 400 // ${title}`, 86, 68);
      ctx.textAlign = 'right';
      ctx.fillStyle = theme.dim;
      ctx.fillText(state.showCardDate ? `${serial} • ${dateStr}` : serial, W - 86, 68);

      const padX = 86;
      const gapX = 28;
      const gapY = 58;
      const slotW = (W - padX * 2 - gapX) / 2;
      const slotH = 500;
      const topY = 104;

      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const sx = padX + col * (slotW + gapX);
        const sy = topY + row * (slotH + gapY);
        drawPhotoSlot(ctx, images[i], sx, sy, slotW, slotH, i, theme, state.effectId, fxSettings, null, anchors[i]);
        ctx.fillStyle = theme.accent;
        ctx.font = '700 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`▲ FRAME 0${i + 1}A`, sx, sy + slotH + 24);
        ctx.fillStyle = theme.dim;
        ctx.textAlign = 'right';
        ctx.fillText(`400TX`, sx + slotW, sy + slotH + 24);
      }

      const fy = H - 110;
      ctx.fillStyle = theme.text;
      ctx.font = '800 36px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(subtitle, padX, fy + 20);
      if (state.showBarcode) {
        drawBarcode(ctx, W - padX - 240, fy - 12, 240, 44, theme.text, serial);
      }
      drawStampBadge(ctx, state.stampId, W / 2, topY + slotH + 29, theme.accent, 0.95);
    } else if (card.id === 'badge-id') {
      // Lanyard punch hole
      ctx.fillStyle = '#090a0c';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 58, 38, 116, 26, 13);
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 3;
      ctx.stroke();

      drawHazardStripe(ctx, 12, 94, W - 24, 24, theme.accent, '#141414', 16);

      ctx.fillStyle = theme.text;
      ctx.font = '800 58px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, W / 2, 184);

      ctx.fillStyle = theme.accent;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText('AUTHORIZED ACCESS PASS', W / 2, 214);

      const pw = 560;
      const ph = 560;
      const px = (W - pw) / 2;
      const py = 250;
      drawPhotoSlot(ctx, images[0], px, py, pw, ph, 0, theme, state.effectId, fxSettings, null, anchors[0]);

      // Nameplate box
      const ny = py + ph + 34;
      ctx.fillStyle = theme.panel;
      ctx.fillRect(px, ny, pw, 152);
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(px, ny, pw, 152);

      ctx.fillStyle = theme.dim;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('PERSONNEL / OPERATOR', px + 24, ny + 34);

      ctx.fillStyle = theme.text;
      ctx.font = '800 52px "Barlow Condensed", Impact, sans-serif';
      ctx.fillText(operator, px + 24, ny + 86);

      ctx.fillStyle = theme.dim;
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText(subtitle, px + 24, ny + 124);

      if (state.showBarcode) {
        drawBarcode(ctx, px, ny + 182, pw - 190, 56, theme.text, serial);
      }
      ctx.fillStyle = theme.text;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(serial, px + pw, ny + 206);
      if (state.showCardDate) {
        ctx.fillStyle = theme.dim;
        ctx.font = '500 14px "JetBrains Mono", monospace';
        ctx.fillText(`ISSUED: ${dateStr}`, px + pw, ny + 232);
      }

      drawStampBadge(ctx, state.stampId, px + pw - 90, py + ph - 50, theme.accent, 1.0);
    } else if (card.id === 'ticket') {
      const padX = 48;
      // Top ticket header
      ctx.fillStyle = theme.panel;
      ctx.fillRect(14, 14, W - 28, 120);
      drawHazardStripe(ctx, 14, 14, W - 28, 16, theme.accent, '#141414', 14);

      ctx.fillStyle = theme.text;
      ctx.font = '800 52px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, padX, 92);
      ctx.fillStyle = theme.accent;
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText(`MANIFEST TICKET // ${serial}`, padX, 118);

      const topY = 166;
      const gap = 22;
      const slotW = W - padX * 2;
      const slotH = 365;
      for (let i = 0; i < 3; i++) {
        drawPhotoSlot(ctx, images[i], padX, topY + i * (slotH + gap), slotW, slotH, i, theme, state.effectId, fxSettings, null, anchors[i]);
      }

      // Dashed tear line
      const tearY = topY + 3 * slotH + 2 * gap + 46;
      ctx.save();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(20, tearY);
      ctx.lineTo(W - 20, tearY);
      ctx.stroke();
      ctx.restore();

      // Side notches
      ctx.fillStyle = '#0a0b0d';
      ctx.beginPath(); ctx.arc(10, tearY, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W - 10, tearY, 18, 0, Math.PI * 2); ctx.fill();

      // Stub footer
      const sy = tearY + 42;
      ctx.fillStyle = theme.dim;
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(subtitle, padX, sy + 20);
      ctx.fillStyle = theme.text;
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText(`OP: ${operator}`, padX, sy + 52);
      if (state.showCardDate) {
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.accent;
        ctx.fillText(dateStr, W - padX, sy + 52);
      }
      if (state.showBarcode) {
        drawBarcode(ctx, padX, sy + 78, W - padX * 2, 74, theme.text, serial);
      }
      ctx.fillStyle = theme.dim;
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`* ${serial} *`, W / 2, sy + 178);

      drawStampBadge(ctx, state.stampId, W - 125, tearY - 56, theme.accent, 0.95);
    } else if (card.id === 'duo-wide') {
      drawHazardStripe(ctx, 12, 12, W - 24, 18, theme.accent, '#141414', 16);
      const padX = 54;
      const gap = 30;
      const slotW = (W - padX * 2 - gap) / 2;
      const slotH = 740;
      const topY = 92;

      drawPhotoSlot(ctx, images[0], padX, topY, slotW, slotH, 0, theme, state.effectId, fxSettings, null, anchors[0]);
      drawPhotoSlot(ctx, images[1], padX + slotW + gap, topY, slotW, slotH, 1, theme, state.effectId, fxSettings, null, anchors[1]);

      const fy = topY + slotH + 56;
      ctx.fillStyle = theme.text;
      ctx.font = '800 62px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, padX, fy + 38);

      ctx.fillStyle = theme.dim;
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(subtitle, padX, fy + 74);

      if (state.showBarcode) {
        drawBarcode(ctx, W - padX - 280, fy + 2, 280, 56, theme.text, serial);
      }
      ctx.fillStyle = theme.accent;
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(state.showCardDate ? `${serial} // ${dateStr}` : serial, W - padX, fy + 80);

      drawStampBadge(ctx, state.stampId, W / 2, topY + slotH - 60, theme.accent, 1.05);
    } else if (card.id === 'magazine') {
      // Industrial magazine cover poster
      drawHazardStripe(ctx, 12, 12, W - 24, 16, theme.accent, '#141414', 16);
      ctx.fillStyle = theme.text;
      ctx.font = '800 124px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, W / 2, 146);

      ctx.fillStyle = theme.accent;
      ctx.fillRect(54, 168, W - 108, 4);

      ctx.fillStyle = theme.dim;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`ISSUE NO. 04 // ${subtitle}`, 54, 198);
      ctx.textAlign = 'right';
      ctx.fillText(state.showCardDate ? dateStr : serial, W - 54, 198);

      const padX = 54;
      const topY = 224;
      const slotW = W - padX * 2;
      const slotH = 980;
      drawPhotoSlot(ctx, images[0], padX, topY, slotW, slotH, 0, theme, state.effectId, fxSettings, null, anchors[0]);

      // Footer bar
      const fy = topY + slotH + 34;
      ctx.fillStyle = theme.text;
      ctx.font = '800 42px "Barlow Condensed", Impact, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`BY ${operator}`, padX, fy + 44);
      ctx.fillStyle = theme.dim;
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(`ARCHIVE // ${serial}`, padX, fy + 76);

      if (state.showBarcode) {
        drawBarcode(ctx, W - padX - 240, fy + 10, 240, 58, theme.text, serial);
      }

      drawStampBadge(ctx, state.stampId, W - padX - 115, topY + 76, theme.accent, 1.2);
    }

    if (state.showCropMarks) {
      drawCropMarks(ctx, W, H, theme.accent, 28, 18);
    }
  }

  window.StudioCards = {
    CARDS,
    CARD_THEMES,
    STAMPS,
    getCardById,
    getThemeById,
    renderCard
  };
})();
