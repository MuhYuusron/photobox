// Industrial tattoo, stencil, sticker & surface overlay filters
(function () {
  // Combinable photo overlay filters (drawn over each photo)
  const OVERLAY_FILTERS = [
    { id: 'hazard-tape', name: 'PITA HAZARD', desc: 'Lakban kuning-hitam sudut' },
    { id: 'scratches', name: 'GORESAN PLAT', desc: 'Tekstur baret & debu film' },
    { id: 'rust-edge', name: 'KARAT TEPI', desc: 'Efek korosi pinggir foto' },
    { id: 'light-leak', name: 'LIGHT LEAK', desc: 'Sorotan lampu pabrik oranye' },
    { id: 'hud-lock', name: 'HUD TARGET', desc: 'Crosshair & data telemetri' },
    { id: 'rivet-frame', name: 'PLAT & BAUT', desc: 'Bingkai rivet sudut baja' },
    { id: 'warning-tag', name: 'LABEL DANGER', desc: 'Stiker High Voltage' },
    { id: 'stencil-num', name: 'STENSIL 04', desc: 'Angka pabrik transparan' },
    { id: 'chain-edge', name: 'GARIS KLEM', desc: 'Aksen jahitan / klem tepi' }
  ];

  // Industrial tattoo / stamp decals (single selectable with position, scale, opacity)
  const TATTOOS = [
    { id: 'none', name: 'TANPA', preview: '—' },
    { id: 'barcode', name: 'BARCODE', preview: '|||' },
    { id: 'gear', name: 'GEAR', preview: '⚙' },
    { id: 'crosshair', name: 'TARGET', preview: '⊕' },
    { id: 'biohazard', name: 'HAZARD', preview: '⚠' },
    { id: 'cross-ink', name: 'IRON X', preview: '✕' },
    { id: 'stencil-kdl', name: 'KDL-04', preview: '04' },
    { id: 'lightning', name: 'VOLT', preview: '⚡' },
    { id: 'wire-star', name: 'STAR', preview: '✦' }
  ];

  const TATTOO_POSITIONS = [
    { id: 'cheek-l', label: 'PIPI KIRI' },
    { id: 'cheek-r', label: 'PIPI KANAN' },
    { id: 'forehead', label: 'DAHI' },
    { id: 'under-eye-l', label: 'BWH MATA KIRI' },
    { id: 'under-eye-r', label: 'BWH MATA KANAN' },
    { id: 'chin', label: 'DAGU' },
    { id: 'tl', label: 'KIRI ATAS' },
    { id: 'tr', label: 'KANAN ATAS' },
    { id: 'center', label: 'TENGAH' },
    { id: 'bl', label: 'KIRI BAWAH' },
    { id: 'br', label: 'KANAN BAWAH' }
  ];

  // AR Headgear & Face Props (auto-follow detected head/face landmarks)
  const HEADGEAR = [
    { id: 'none', name: 'TANPA', glyph: '—' },
    { id: 'hardhat', name: 'HELM PROYEK', glyph: '⛑' },
    { id: 'goggles', name: 'LAS GOGGLES', glyph: '🥽' },
    { id: 'visor', name: 'VISOR HUD', glyph: '▭' },
    { id: 'respirator', name: 'MASKER GAS', glyph: '◉' },
    { id: 'welding-mask', name: 'TOPENG LAS', glyph: '⛨' },
    { id: 'beanie', name: 'KUPLUK', glyph: '⌓' },
    { id: 'headset', name: 'HEADSET', glyph: '🎧' }
  ];

  function drawHazardCorner(ctx, x, y, w, h, angleDeg, len, bandH) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.rect(-len / 2, -bandH / 2, len, bandH);
    ctx.clip();

    ctx.fillStyle = '#f2b705';
    ctx.fillRect(-len / 2, -bandH / 2, len, bandH);

    ctx.fillStyle = '#141414';
    const sw = Math.max(8, bandH * 0.55);
    for (let sx = -len / 2 - bandH; sx < len / 2 + bandH; sx += sw * 2) {
      ctx.beginPath();
      ctx.moveTo(sx, bandH / 2);
      ctx.lineTo(sx + sw, bandH / 2);
      ctx.lineTo(sx + sw + bandH, -bandH / 2);
      ctx.lineTo(sx + bandH, -bandH / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOverlayFilter(ctx, id, x, y, w, h) {
    const s = Math.min(w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    if (id === 'hazard-tape') {
      const bandH = Math.max(14, s * 0.055);
      drawHazardCorner(ctx, x + w * 0.11, y + h * 0.09, w, h, -38, w * 0.48, bandH);
      drawHazardCorner(ctx, x + w * 0.89, y + h * 0.91, w, h, -38, w * 0.48, bandH);
    } else if (id === 'scratches') {
      // Deterministic scratches so live preview doesn't strobe harshly
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
      ctx.lineWidth = Math.max(1, s * 0.0024);
      const seeds = [0.08, 0.21, 0.37, 0.54, 0.71, 0.86];
      seeds.forEach((f, idx) => {
        ctx.beginPath();
        const sx = x + w * f;
        const drift = (idx % 2 === 0 ? 1 : -1) * w * 0.015;
        ctx.moveTo(sx, y);
        ctx.quadraticCurveTo(sx + drift, y + h * 0.5, sx - drift * 0.5, y + h);
        ctx.stroke();
      });
      // Dust specks
      ctx.fillStyle = 'rgba(255, 245, 230, 0.28)';
      for (let i = 0; i < 18; i++) {
        const px = x + ((i * 73.13) % 100) / 100 * w;
        const py = y + ((i * 41.79) % 100) / 100 * h;
        const r = (i % 3 === 0 ? 2.2 : 1.1) * (s / 600);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, r), 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle horizontal abrasion
      ctx.strokeStyle = 'rgba(20, 20, 20, 0.2)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.1, y + h * 0.32);
      ctx.lineTo(x + w * 0.44, y + h * 0.31);
      ctx.moveTo(x + w * 0.58, y + h * 0.76);
      ctx.lineTo(x + w * 0.92, y + h * 0.78);
      ctx.stroke();
    } else if (id === 'rust-edge') {
      const grad = ctx.createRadialGradient(
        x + w / 2, y + h / 2, s * 0.28,
        x + w / 2, y + h / 2, Math.hypot(w, h) * 0.56
      );
      grad.addColorStop(0, 'rgba(120, 42, 16, 0)');
      grad.addColorStop(0.7, 'rgba(138, 48, 18, 0.18)');
      grad.addColorStop(1, 'rgba(72, 24, 10, 0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(184, 78, 32, 0.38)';
      ctx.lineWidth = Math.max(3, s * 0.012);
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    } else if (id === 'light-leak') {
      const g1 = ctx.createLinearGradient(x, y, x + w * 0.5, y + h * 0.35);
      g1.addColorStop(0, 'rgba(255, 94, 26, 0.52)');
      g1.addColorStop(0.45, 'rgba(255, 168, 40, 0.18)');
      g1.addColorStop(1, 'rgba(255, 94, 26, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = g1;
      ctx.fillRect(x, y, w, h);

      const g2 = ctx.createRadialGradient(x + w * 0.95, y + h * 0.85, 0, x + w * 0.95, y + h * 0.85, w * 0.55);
      g2.addColorStop(0, 'rgba(255, 65, 20, 0.42)');
      g2.addColorStop(1, 'rgba(255, 65, 20, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(x, y, w, h);
      ctx.globalCompositeOperation = 'source-over';
    } else if (id === 'hud-lock') {
      const pad = s * 0.06;
      const len = s * 0.09;
      ctx.strokeStyle = 'rgba(255, 102, 34, 0.82)';
      ctx.lineWidth = Math.max(1.5, s * 0.004);
      // Corners
      const corners = [
        [x + pad, y + pad, 1, 1],
        [x + w - pad, y + pad, -1, 1],
        [x + pad, y + h - pad, 1, -1],
        [x + w - pad, y + h - pad, -1, -1]
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * len);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * len, cy);
        ctx.stroke();
      });
      // Center reticle circle
      const r = s * 0.11;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = Math.max(1, s * 0.0025);
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - r * 1.4, y + h / 2);
      ctx.lineTo(x + w / 2 - r * 0.65, y + h / 2);
      ctx.moveTo(x + w / 2 + r * 0.65, y + h / 2);
      ctx.lineTo(x + w / 2 + r * 1.4, y + h / 2);
      ctx.moveTo(x + w / 2, y + h / 2 - r * 1.4);
      ctx.lineTo(x + w / 2, y + h / 2 - r * 0.65);
      ctx.moveTo(x + w / 2, y + h / 2 + r * 0.65);
      ctx.lineTo(x + w / 2, y + h / 2 + r * 1.4);
      ctx.stroke();
      // Telemetry text
      const fs = Math.max(10, Math.round(s * 0.025));
      ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
      ctx.fillStyle = 'rgba(255, 118, 42, 0.9)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('TARGET LOCK // 04', x + pad + 6, y + pad + 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(240, 239, 233, 0.72)';
      ctx.fillText('F2.8  1/125  ISO400', x + w - pad - 6, y + pad + 6);
    } else if (id === 'rivet-frame') {
      const b = Math.max(8, s * 0.032);
      ctx.strokeStyle = 'rgba(220, 224, 232, 0.35)';
      ctx.lineWidth = Math.max(2, b * 0.25);
      ctx.strokeRect(x + b * 0.5, y + b * 0.5, w - b, h - b);
      ctx.strokeStyle = 'rgba(15, 18, 22, 0.65)';
      ctx.lineWidth = b;
      ctx.strokeRect(x + b * 0.5, y + b * 0.5, w - b, h - b);

      const rivets = [
        [x + b, y + b],
        [x + w - b, y + b],
        [x + b, y + h - b],
        [x + w - b, y + h - b],
        [x + w / 2, y + b],
        [x + w / 2, y + h - b],
        [x + b, y + h / 2],
        [x + w - b, y + h / 2]
      ];
      const rr = Math.max(3.5, s * 0.012);
      rivets.forEach(([rx, ry]) => {
        ctx.fillStyle = '#5f6875';
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111418';
        ctx.lineWidth = Math.max(1, rr * 0.25);
        ctx.stroke();
        ctx.fillStyle = '#aeb6c2';
        ctx.beginPath();
        ctx.arc(rx - rr * 0.28, ry - rr * 0.28, rr * 0.28, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'warning-tag') {
      const tw = Math.max(110, w * 0.28);
      const th = tw * 0.42;
      ctx.save();
      ctx.translate(x + w - tw * 0.58, y + th * 0.85);
      ctx.rotate(0.08);
      ctx.fillStyle = '#f2b705';
      ctx.fillRect(-tw / 2, -th / 2, tw, th);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = Math.max(2, tw * 0.025);
      ctx.strokeRect(-tw / 2 + 2, -th / 2 + 2, tw - 4, th - 4);
      ctx.fillStyle = '#111';
      ctx.fillRect(-tw / 2 + 5, -th / 2 + 5, tw - 10, th * 0.44);
      ctx.fillStyle = '#f2b705';
      ctx.font = `800 ${Math.round(th * 0.34)}px "Barlow Condensed", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠ DANGER', 0, -th / 2 + 5 + th * 0.23);
      ctx.fillStyle = '#111';
      ctx.font = `700 ${Math.round(th * 0.22)}px "JetBrains Mono", monospace`;
      ctx.fillText('HIGH VOLTAGE', 0, th * 0.22);
      ctx.restore();
    } else if (id === 'stencil-num') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.font = `800 ${Math.round(s * 0.46)}px "Barlow Condensed", Impact, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('04', x + w - s * 0.04, y + h + s * 0.02);
      ctx.strokeStyle = 'rgba(255, 94, 26, 0.48)';
      ctx.lineWidth = Math.max(1.5, s * 0.004);
      ctx.strokeText('04', x + w - s * 0.04, y + h + s * 0.02);
      ctx.restore();
    } else if (id === 'chain-edge') {
      ctx.strokeStyle = 'rgba(255, 94, 26, 0.65)';
      ctx.lineWidth = Math.max(2, s * 0.006);
      ctx.setLineDash([s * 0.032, s * 0.022]);
      const p = s * 0.035;
      ctx.strokeRect(x + p, y + p, w - p * 2, h - p * 2);
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawTattooGlyph(ctx, tattooId, radius, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';

    if (tattooId === 'barcode') {
      const bw = radius * 2.1;
      const bh = radius * 0.82;
      const pattern = [4, 2, 2, 3, 6, 2, 2, 2, 5, 3, 2, 4, 2, 6, 2, 3, 2, 4];
      const total = pattern.reduce((a, b) => a + b, 0);
      let cx = -bw / 2;
      pattern.forEach((p, idx) => {
        const segW = (p / total) * bw;
        if (idx % 2 === 0) {
          ctx.fillRect(cx, -bh / 2, segW, bh);
        }
        cx += segW;
      });
      ctx.font = `700 ${Math.max(8, radius * 0.24)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('KDL-0409-X', 0, bh / 2 + radius * 0.08);
    } else if (tattooId === 'gear') {
      const teeth = 8;
      const rOut = radius * 0.92;
      const rIn = radius * 0.72;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i * Math.PI) / teeth;
        const r = i % 2 === 0 ? rOut : rIn;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = Math.max(2, radius * 0.14);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tattooId === 'crosshair') {
      ctx.lineWidth = Math.max(2, radius * 0.1);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-radius, 0); ctx.lineTo(-radius * 0.45, 0);
      ctx.moveTo(radius * 0.45, 0); ctx.lineTo(radius, 0);
      ctx.moveTo(0, -radius); ctx.lineTo(0, -radius * 0.45);
      ctx.moveTo(0, radius * 0.45); ctx.lineTo(0, radius);
      ctx.stroke();
    } else if (tattooId === 'biohazard') {
      const h = radius * 1.45;
      ctx.lineWidth = Math.max(2.5, radius * 0.11);
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.56);
      ctx.lineTo(h * 0.62, h * 0.48);
      ctx.lineTo(-h * 0.62, h * 0.48);
      ctx.closePath();
      ctx.stroke();
      ctx.fillRect(-radius * 0.09, -radius * 0.34, radius * 0.18, radius * 0.52);
      ctx.beginPath();
      ctx.arc(0, radius * 0.38, radius * 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else if (tattooId === 'cross-ink') {
      ctx.lineWidth = Math.max(3, radius * 0.16);
      ctx.beginPath();
      ctx.moveTo(-radius * 0.68, -radius * 0.68);
      ctx.lineTo(radius * 0.68, radius * 0.68);
      ctx.moveTo(radius * 0.68, -radius * 0.68);
      ctx.lineTo(-radius * 0.68, radius * 0.68);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.5, radius * 0.07);
      ctx.strokeRect(-radius * 0.78, -radius * 0.78, radius * 1.56, radius * 1.56);
    } else if (tattooId === 'stencil-kdl') {
      ctx.font = `800 ${Math.round(radius * 1.05)}px "Barlow Condensed", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KDL-04', 0, 0);
      ctx.lineWidth = Math.max(1.5, radius * 0.07);
      ctx.beginPath();
      ctx.moveTo(-radius * 1.15, -radius * 0.52);
      ctx.lineTo(radius * 1.15, -radius * 0.52);
      ctx.moveTo(-radius * 1.15, radius * 0.52);
      ctx.lineTo(radius * 1.15, radius * 0.52);
      ctx.stroke();
    } else if (tattooId === 'lightning') {
      ctx.beginPath();
      ctx.moveTo(radius * 0.18, -radius * 0.95);
      ctx.lineTo(-radius * 0.52, radius * 0.08);
      ctx.lineTo(radius * 0.06, radius * 0.08);
      ctx.lineTo(-radius * 0.22, radius * 0.95);
      ctx.lineTo(radius * 0.54, -radius * 0.12);
      ctx.lineTo(-radius * 0.06, -radius * 0.12);
      ctx.closePath();
      ctx.fill();
    } else if (tattooId === 'wire-star') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const r = i % 2 === 0 ? radius * 0.95 : radius * 0.24;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawHeadgearProp(ctx, propId, mapped) {
    if (!propId || propId === 'none' || !mapped) return;
    const fw = mapped.faceWidth;
    const fh = mapped.faceHeight;
    const roll = mapped.roll || 0;

    ctx.save();
    if (propId === 'hardhat') {
      const cx = mapped.headTop.x;
      const cy = mapped.headTop.y + fh * 0.04;
      const hw = fw * 1.48;
      const hh = fh * 0.68;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Shadow underside of brim
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, hh * 0.12, hw * 0.62, hh * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main dome
      const domeGrad = ctx.createLinearGradient(-hw / 2, -hh, hw / 2, 0);
      domeGrad.addColorStop(0, '#ffd43b');
      domeGrad.addColorStop(0.5, '#f2b705');
      domeGrad.addColorStop(1, '#c98900');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.ellipse(0, hh * 0.02, hw * 0.5, hh * 0.85, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3b2b00';
      ctx.lineWidth = Math.max(2, fw * 0.018);
      ctx.stroke();

      // Center reinforcement ridge
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.roundRect(-hw * 0.1, -hh * 0.82, hw * 0.2, hh * 0.72, hw * 0.05);
      ctx.fill();
      ctx.stroke();

      // Hazard badge on front of helmet
      ctx.fillStyle = '#141414';
      ctx.fillRect(-hw * 0.18, -hh * 0.32, hw * 0.36, hh * 0.22);
      ctx.fillStyle = '#ff5e1a';
      ctx.font = `800 ${Math.max(10, Math.round(hh * 0.16))}px "Barlow Condensed", Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PK-04', 0, -hh * 0.2);

      // Front brim
      ctx.fillStyle = '#e0a800';
      ctx.beginPath();
      ctx.ellipse(0, hh * 0.05, hw * 0.58, hh * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b2b00';
      ctx.stroke();
    } else if (propId === 'beanie') {
      const cx = mapped.headTop.x;
      const cy = mapped.headTop.y + fh * 0.08;
      const hw = fw * 1.24;
      const hh = fh * 0.65;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Knit dome
      ctx.fillStyle = '#1f2329';
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.52, hh * 0.9, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0e1013';
      ctx.lineWidth = Math.max(2, fw * 0.015);
      ctx.stroke();

      // Ribbed lines on dome
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * hw * 0.095, -hh * 0.05);
        ctx.quadraticCurveTo(i * hw * 0.08, -hh * 0.55, i * hw * 0.03, -hh * 0.85);
        ctx.stroke();
      }

      // Folded cuff
      ctx.fillStyle = '#292e36';
      ctx.beginPath();
      ctx.roundRect(-hw * 0.54, -hh * 0.14, hw * 1.08, hh * 0.34, hh * 0.08);
      ctx.fill();
      ctx.strokeStyle = '#0e1013';
      ctx.stroke();

      // Hazard orange woven patch
      ctx.fillStyle = '#ff5e1a';
      ctx.fillRect(hw * 0.12, -hh * 0.06, hw * 0.24, hh * 0.18);
      ctx.fillStyle = '#111';
      ctx.font = `800 ${Math.max(9, Math.round(hh * 0.12))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KDL', hw * 0.24, hh * 0.035);
    } else if (propId === 'goggles') {
      const cx = mapped.eyeCenter.x;
      const cy = mapped.eyeCenter.y;
      const eyeDist = Math.hypot(mapped.rightEye.x - mapped.leftEye.x, mapped.rightEye.y - mapped.leftEye.y);
      const r = Math.max(16, eyeDist * 0.42);
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Head strap
      ctx.strokeStyle = '#1a1d22';
      ctx.lineWidth = r * 0.55;
      ctx.beginPath();
      ctx.moveTo(-fw * 0.58, 0);
      ctx.lineTo(fw * 0.58, 0);
      ctx.stroke();

      // Bridge
      ctx.strokeStyle = '#7e8794';
      ctx.lineWidth = r * 0.26;
      ctx.beginPath();
      ctx.moveTo(-eyeDist * 0.5, 0);
      ctx.lineTo(eyeDist * 0.5, 0);
      ctx.stroke();

      [-eyeDist * 0.5, eyeDist * 0.5].forEach((ox) => {
        // Steel outer cup
        ctx.fillStyle = '#383f4a';
        ctx.beginPath();
        ctx.arc(ox, 0, r * 1.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111418';
        ctx.lineWidth = r * 0.12;
        ctx.stroke();

        // Brass inner ring
        ctx.strokeStyle = '#d49a2a';
        ctx.lineWidth = r * 0.14;
        ctx.beginPath();
        ctx.arc(ox, 0, r * 0.9, 0, Math.PI * 2);
        ctx.stroke();

        // Glowing amber lens
        const lGrad = ctx.createRadialGradient(ox - r * 0.25, -r * 0.25, r * 0.1, ox, 0, r * 0.85);
        lGrad.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
        lGrad.addColorStop(0.55, 'rgba(255, 110, 26, 0.78)');
        lGrad.addColorStop(1, 'rgba(60, 20, 5, 0.92)');
        ctx.fillStyle = lGrad;
        ctx.beginPath();
        ctx.arc(ox, 0, r * 0.82, 0, Math.PI * 2);
        ctx.fill();

        // Specular reflection
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(ox - r * 0.28, -r * 0.3, r * 0.25, r * 0.12, -0.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (propId === 'visor') {
      const cx = mapped.eyeCenter.x;
      const cy = mapped.eyeCenter.y;
      const vw = fw * 1.14;
      const vh = fh * 0.27;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Visor glass
      const vGrad = ctx.createLinearGradient(-vw / 2, -vh / 2, vw / 2, vh / 2);
      vGrad.addColorStop(0, 'rgba(255, 94, 26, 0.72)');
      vGrad.addColorStop(0.5, 'rgba(255, 165, 50, 0.42)');
      vGrad.addColorStop(1, 'rgba(255, 70, 10, 0.78)');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(-vw / 2, -vh * 0.45);
      ctx.lineTo(vw / 2, -vh * 0.45);
      ctx.lineTo(vw * 0.44, vh * 0.48);
      ctx.lineTo(0, vh * 0.24);
      ctx.lineTo(-vw * 0.44, vh * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ff9c6e';
      ctx.lineWidth = Math.max(2, fw * 0.015);
      ctx.stroke();

      // Top heavy rim
      ctx.fillStyle = '#181b21';
      ctx.fillRect(-vw * 0.52, -vh * 0.56, vw * 1.04, vh * 0.22);
      ctx.fillStyle = '#ff5e1a';
      ctx.fillRect(-vw * 0.44, -vh * 0.5, vw * 0.16, vh * 0.09);

      // HUD telemetry inside visor
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.font = `700 ${Math.max(8, Math.round(vh * 0.22))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.fillText('LOCK:04', vw * 0.4, -vh * 0.05);
    } else if (propId === 'respirator') {
      const cx = mapped.mouthCenter.x;
      const cy = mapped.mouthCenter.y - fh * 0.02;
      const mw = fw * 0.78;
      const mh = fh * 0.42;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Straps
      ctx.strokeStyle = '#1b1e23';
      ctx.lineWidth = Math.max(4, mw * 0.06);
      ctx.beginPath();
      ctx.moveTo(-mw * 0.4, -mh * 0.25);
      ctx.lineTo(-fw * 0.56, -mh * 0.48);
      ctx.moveTo(mw * 0.4, -mh * 0.25);
      ctx.lineTo(fw * 0.56, -mh * 0.48);
      ctx.stroke();

      // Main mask body
      ctx.fillStyle = '#242930';
      ctx.beginPath();
      ctx.moveTo(0, -mh * 0.65);
      ctx.quadraticCurveTo(mw * 0.52, -mh * 0.3, mw * 0.42, mh * 0.45);
      ctx.quadraticCurveTo(0, mh * 0.72, -mw * 0.42, mh * 0.45);
      ctx.quadraticCurveTo(-mw * 0.52, -mh * 0.3, 0, -mh * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f1216';
      ctx.lineWidth = Math.max(2, mw * 0.025);
      ctx.stroke();

      // Center exhaust valve
      ctx.fillStyle = '#15181d';
      ctx.beginPath();
      ctx.arc(0, mh * 0.08, mw * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff5e1a';
      ctx.lineWidth = Math.max(2, mw * 0.022);
      ctx.stroke();

      // Dual side filter canisters
      [-mw * 0.44, mw * 0.44].forEach((ox, idx) => {
        ctx.save();
        ctx.translate(ox, mh * 0.12);
        ctx.rotate(idx === 0 ? 0.22 : -0.22);
        ctx.fillStyle = '#1d2127';
        ctx.beginPath();
        ctx.ellipse(0, 0, mw * 0.22, mh * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f2b705';
        ctx.lineWidth = Math.max(2, mw * 0.028);
        ctx.stroke();
        ctx.fillStyle = '#ff5e1a';
        ctx.beginPath();
        ctx.arc(0, 0, mw * 0.07, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (propId === 'welding-mask') {
      // Flipped-up heavy industrial welding hood on forehead
      const cx = mapped.headTop.x;
      const cy = mapped.headTop.y + fh * 0.06;
      const hw = fw * 1.28;
      const hh = fh * 0.68;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      ctx.fillStyle = '#2c313a';
      ctx.beginPath();
      ctx.roundRect(-hw * 0.5, -hh * 0.85, hw, hh * 0.9, hw * 0.14);
      ctx.fill();
      ctx.strokeStyle = '#0f1216';
      ctx.lineWidth = Math.max(2, fw * 0.018);
      ctx.stroke();

      // Flip visor dark lens
      ctx.fillStyle = '#0b1912';
      ctx.fillRect(-hw * 0.36, -hh * 0.56, hw * 0.72, hh * 0.34);
      ctx.strokeStyle = '#ff5e1a';
      ctx.lineWidth = Math.max(2, fw * 0.015);
      ctx.strokeRect(-hw * 0.36, -hh * 0.56, hw * 0.72, hh * 0.34);

      // Subtle green tint reflection
      ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.fillRect(-hw * 0.32, -hh * 0.52, hw * 0.24, hh * 0.26);

      // Side hinge bolts
      [-hw * 0.52, hw * 0.52].forEach((bx) => {
        ctx.fillStyle = '#f2b705';
        ctx.beginPath();
        ctx.arc(bx, -hh * 0.15, hw * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111';
        ctx.stroke();
      });
    } else if (propId === 'headset') {
      const cx = mapped.eyeCenter.x;
      const cy = mapped.eyeCenter.y;
      const hw = fw * 1.18;
      const hh = fh * 0.92;
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      // Over-head steel arc
      ctx.strokeStyle = '#1c2026';
      ctx.lineWidth = Math.max(8, fw * 0.09);
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.52, hh * 0.62, 0, Math.PI * 1.04, -Math.PI * 0.04, false);
      ctx.stroke();
      ctx.strokeStyle = '#ff5e1a';
      ctx.lineWidth = Math.max(2, fw * 0.02);
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.52, hh * 0.62, 0, Math.PI * 1.32, -Math.PI * 0.32, false);
      ctx.stroke();

      // Ear defender cups
      [-hw * 0.53, hw * 0.53].forEach((ox) => {
        ctx.fillStyle = '#262b33';
        ctx.beginPath();
        ctx.roundRect(ox - fw * 0.11, -fh * 0.16, fw * 0.22, fh * 0.38, fw * 0.08);
        ctx.fill();
        ctx.strokeStyle = '#ff5e1a';
        ctx.lineWidth = Math.max(2, fw * 0.018);
        ctx.stroke();
      });

      // Mic boom toward mouth
      ctx.strokeStyle = '#171a20';
      ctx.lineWidth = Math.max(3, fw * 0.03);
      ctx.beginPath();
      ctx.moveTo(hw * 0.5, fh * 0.18);
      ctx.quadraticCurveTo(hw * 0.36, fh * 0.38, hw * 0.1, fh * 0.36);
      ctx.stroke();
      ctx.fillStyle = '#ff5e1a';
      ctx.beginPath();
      ctx.arc(hw * 0.1, fh * 0.36, Math.max(4, fw * 0.042), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function getTattooCoords(pos, x, y, w, h, mappedAnchor) {
    if (mappedAnchor) {
      const r = mappedAnchor.roll || 0;
      if (pos === 'cheek-l') return [mappedAnchor.cheekL.x, mappedAnchor.cheekL.y, r - 0.12, mappedAnchor.faceWidth * 0.19];
      if (pos === 'cheek-r') return [mappedAnchor.cheekR.x, mappedAnchor.cheekR.y, r + 0.12, mappedAnchor.faceWidth * 0.19];
      if (pos === 'forehead') return [mappedAnchor.forehead.x, mappedAnchor.forehead.y, r, mappedAnchor.faceWidth * 0.22];
      if (pos === 'under-eye-l') return [mappedAnchor.underEyeL.x, mappedAnchor.underEyeL.y, r - 0.06, mappedAnchor.faceWidth * 0.15];
      if (pos === 'under-eye-r') return [mappedAnchor.underEyeR.x, mappedAnchor.underEyeR.y, r + 0.06, mappedAnchor.faceWidth * 0.15];
      if (pos === 'chin') return [mappedAnchor.chin.x, mappedAnchor.chin.y - mappedAnchor.faceHeight * 0.06, r, mappedAnchor.faceWidth * 0.17];
    }

    switch (pos) {
      case 'tl': return [x + w * 0.18, y + h * 0.2, -0.08, null];
      case 'tr': return [x + w * 0.82, y + h * 0.2, 0.08, null];
      case 'bl': return [x + w * 0.18, y + h * 0.8, -0.05, null];
      case 'br': return [x + w * 0.82, y + h * 0.8, 0.06, null];
      case 'forehead': return [x + w * 0.5, y + h * 0.38, 0, null];
      case 'under-eye-l': return [x + w * 0.42, y + h * 0.49, -0.08, null];
      case 'under-eye-r': return [x + w * 0.58, y + h * 0.49, 0.08, null];
      case 'chin': return [x + w * 0.5, y + h * 0.63, 0, null];
      case 'cheek-l': return [x + w * 0.36, y + h * 0.54, -0.14, null];
      case 'cheek-r': return [x + w * 0.64, y + h * 0.54, 0.14, null];
      case 'center':
      default:
        return [x + w * 0.5, y + h * 0.5, 0, null];
    }
  }

  function drawTattoo(ctx, x, y, w, h, settings, mappedAnchor) {
    const id = settings.tattooId;
    if (!id || id === 'none') return;

    const s = Math.min(w, h);
    const scale = (settings.tattooScale ?? 100) / 100;
    const opacity = (settings.tattooOpacity ?? 82) / 100;
    const color = settings.tattooColor || '#111111';
    const [tx, ty, rot, trackedRadius] = getTattooCoords(settings.tattooPos || 'cheek-r', x, y, w, h, mappedAnchor);
    const radius = (trackedRadius || s * 0.095) * scale;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.globalAlpha = opacity;
    // Slight multiply look for dark ink tattoos so it blends like real skin ink
    if (color === '#111111' || color === '#0c0c0e') {
      ctx.globalCompositeOperation = 'multiply';
    }
    drawTattooGlyph(ctx, id, radius, color);
    ctx.restore();
  }

  function drawAllOverlays(ctx, x, y, w, h, settings = {}) {
    const active = Array.isArray(settings.overlays) ? settings.overlays : [];
    active.forEach((id) => drawOverlayFilter(ctx, id, x, y, w, h));

    // Map face anchor to this draw rect if present
    let mappedAnchor = null;
    if (settings.faceAnchor && window.StudioFaceTrack) {
      mappedAnchor = window.StudioFaceTrack.mapToRect(
        settings.faceAnchor,
        x, y, w, h,
        settings.sourceAspect || 4 / 3
      );
    }

    if (settings.headgearId && settings.headgearId !== 'none' && mappedAnchor) {
      drawHeadgearProp(ctx, settings.headgearId, mappedAnchor);
    }

    drawTattoo(ctx, x, y, w, h, settings, mappedAnchor);
  }

  window.StudioOverlays = {
    OVERLAY_FILTERS,
    TATTOOS,
    TATTOO_POSITIONS,
    HEADGEAR,
    drawAllOverlays
  };
})();
