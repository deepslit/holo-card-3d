/* PRISMA 3D Foil Booster Pack: persistent half-tear state, diagonal rip, silver foil lining & animated overflowing rainbow ribbons. */
(function (global) {
  "use strict";

  const HoloPack = (global.HoloPack = global.HoloPack || {});

  const Z_FACTORS = [0.492, 0.433, 0.321, 0.171, 0.0, -0.171, -0.321, -0.433, -0.492];
  const WIDTHS = [4.87, 6.5, 7.83, 8.7, 9.0, 8.7, 7.83, 6.5, 4.87];
  const RIM_LIGHT_MIX = [45, 36, 26, 15, 4, 0, 0, 0, 0];
  const RIM_DARK_MIX = [0, 0, 0, 0, 6, 16, 26, 38, 50];
  const PLY_COUNT = 12;

  function buildProceduralShineSvg() {
    let rects = "";
    for (let i = 0; i < 45; i++) {
      const x = (Math.random() * 96 + 2).toFixed(2);
      const w = (0.55 + Math.random() * 2.0).toFixed(2);
      const h = (3.4 + Math.random() * 5.2).toFixed(2);
      const op = (0.09 + Math.random() * 0.33).toFixed(2);
      rects += `<rect x='${x}' y='6.8' width='${w}' height='${h}' fill='url(%23g)' fill-opacity='${op}'/>`;
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23fff' stop-opacity='.7'/><stop offset='1' stop-color='%23fff' stop-opacity='0'/></linearGradient><filter id='b'><feGaussianBlur stdDeviation='.28 .5'/></filter></defs><g filter='url(%23b)'>${rects}</g></svg>`;
    return `url("data:image/svg+xml,${svg}")`;
  }

  function buildProceduralShadeSvg() {
    let paths = "";
    for (let i = 0; i < 18; i++) {
      const x0 = (i * 5.5 + Math.random() * 2).toFixed(1);
      const cx = (parseFloat(x0) + 2.5 + Math.random() * 2).toFixed(1);
      const x1 = (parseFloat(x0) + 5.8).toFixed(1);
      const cy = (86.8 + Math.random() * 5.2).toFixed(1);
      paths += `<path d='M${x0} 93.4 Q${cx} ${cy} ${x1} 93.4 Z' fill='%23000' fill-opacity='.1'/>`;
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs><filter id='f'><feGaussianBlur stdDeviation='.35 .24'/></filter></defs><g filter='url(%23f)'>${paths}</g></svg>`;
    return `url("data:image/svg+xml,${svg}")`;
  }

  function buildAstrolabeSvg() {
    return `<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="rgba(255,255,255,0.42)" stroke-width="0.9">
        <rect x="10" y="10" width="220" height="260" rx="2"/>
        <line x1="10" y1="10" x2="230" y2="270" stroke-opacity="0.35"/>
        <line x1="230" y1="10" x2="10" y2="270" stroke-opacity="0.35"/>
        <line x1="120" y1="0" x2="120" y2="280" stroke-opacity="0.45"/>
        <line x1="0" y1="136" x2="240" y2="136" stroke-opacity="0.45"/>
        <circle cx="120" cy="136" r="98"/>
        <circle cx="120" cy="136" r="84" stroke-dasharray="3 4" stroke-opacity="0.65"/>
        <circle cx="120" cy="136" r="68"/>
        <ellipse cx="120" cy="136" rx="94" ry="74" transform="rotate(-18 120 136)" stroke-opacity="0.5"/>
        <ellipse cx="120" cy="136" rx="94" ry="74" transform="rotate(24 120 136)" stroke-opacity="0.5"/>
        <polygon points="120,26 220,136 120,246 20,136" stroke-opacity="0.35"/>
      </g>
    </svg>`;
  }

  function buildRimClipPath(side, sliceIdx) {
    const t = sliceIdx / (Z_FACTORS.length - 1);
    const topY = 10 + t * 2.2;
    const botY = 90 - t * 2.2;
    const pts = [];
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = topY + (botY - topY) * u;
      const pinch = Math.sin(u * Math.PI) * 18;
      const x = side === "l" ? pinch : 100 - pinch;
      pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const y = topY + (botY - topY) * u;
      const x = side === "l" ? 100 : 0;
      pts.push(`${x}% ${y.toFixed(1)}%`);
    }
    return `polygon(${pts.join(",")})`;
  }

  function detectLiteMode() {
    if (global.__XHS_MINITOOL__ || HoloPack.isLite) return true;
    try {
      return Boolean(global.matchMedia && global.matchMedia("(pointer: coarse)").matches);
    } catch (e) {
      return false;
    }
  }

  function buildRaysSvg(specialGold, lite) {
    const palette = specialGold
      ? [
          ["#fff5b8", "#ffbe2e"],
          ["#ffe382", "#ff7744"],
          ["#ff9be0", "#ff3ba7"],
          ["#92e9ff", "#1eb8ff"],
          ["#fff4b2", "#ffd233"],
          ["#c0a6ff", "#7b52ff"],
          ["#a8ffdf", "#1cd89b"],
        ]
      : [
          ["#ff66b2", "#ff2e93"],
          ["#ff9b42", "#ff5e3a"],
          ["#ffe652", "#ffd02b"],
          ["#7bffbd", "#25e28d"],
          ["#70e8ff", "#00b8ff"],
          ["#b69cff", "#7d5cff"],
          ["#ffa6eb", "#ff5ed4"],
        ];

    let defs = `
      <radialGradient id="rayFade" cx="38" cy="100" r="95" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/>
        <stop offset="0.62" stop-color="#fff" stop-opacity="0.95"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <mask id="rayMask"><rect x="-35" y="-35" width="175" height="140" fill="url(#rayFade)"/></mask>
    `;
    if (!lite) {
      defs += `
      <filter id="rayBloom" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="2.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      `;
    }
    palette.forEach((pair, idx) => {
      defs += `<linearGradient id="rg${idx}" x1="0" y1="1" x2="0.45" y2="0"><stop offset="0" stop-color="${pair[0]}" stop-opacity="0.98"/><stop offset="1" stop-color="${pair[1]}" stop-opacity="0.88"/></linearGradient>`;
    });

    let bands = "";
    const count = lite ? 12 : 28;
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const bx = 4 + f * 76;
      const tx = 14 + f * 108;
      const w = lite ? (8.6 + (i % 2) * 1.4) : (4.6 + (i % 3) * 0.9);
      const c1x = bx + (tx - bx) * 0.34 - 8 + Math.sin(i * 1.1) * 4;
      const c2x = bx + (tx - bx) * 0.72 + 10 + Math.cos(i * 0.9) * 4;
      const gIdx = i % palette.length;
      bands += `<path d="M${(bx - w * 0.36).toFixed(1)} 92 C${c1x.toFixed(1)} 62, ${c2x.toFixed(1)} 32, ${(tx - w).toFixed(1)} -8 L${(tx + w).toFixed(1)} -8 C${(c2x + w * 0.75).toFixed(1)} 32, ${(c1x + w * 0.5).toFixed(1)} 62, ${(bx + w * 0.36).toFixed(1)} 92 Z" fill="url(#rg${gIdx})" opacity="0.92"/>`;
    }

    let motes = "";
    const moteCount = lite ? 10 : 26;
    for (let m = 0; m < moteCount; m++) {
      const cx = (8 + Math.random() * 96).toFixed(1);
      const cy = (4 + Math.random() * 76).toFixed(1);
      const r = (0.9 + Math.random() * 1.5).toFixed(2);
      motes += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity="${(0.55 + Math.random() * 0.45).toFixed(2)}"/>`;
    }

    const filterAttr = lite ? "" : ` filter="url(#rayBloom)"`;
    return `<svg viewBox="0 0 100 92" preserveAspectRatio="none"><defs>${defs}</defs><g mask="url(#rayMask)"${filterAttr}>${bands}${motes}</g></svg>`;
  }

  function createConfettiSystem(canvas, lite) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let rings = [];
    let raf = 0;
    let dpr = 1;
    canvas.style.display = "none";

    function resize() {
      dpr = lite ? 1 : Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(global.innerWidth * dpr);
      canvas.height = Math.floor(global.innerHeight * dpr);
    }
    resize();
    global.addEventListener("resize", resize);

    function burst(cx, cy, accentColor, isGold, isSar) {
      if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      canvas.style.display = "block";
      const colors = isSar
        ? ["#ffe68c", "#ffd14d", "#ff9be0", "#7ee8ff", "#ffffff", "#c2a6ff"]
        : isGold
        ? ["#ffd54f", "#fff1a8", "#ff9e44", "#ffffff", "#ff6ea8", "#6ee7ff"]
        : ["#ffffff", accentColor || "#76a7ff", "#ff6ea8", "#ffd44c", "#5be6a9", "#9b8cff"];

      particles = [];
      rings = [];
      if (isSar) {
        rings.push({
          x: cx,
          y: cy,
          r: 14,
          vr: 11,
          lineW: 4,
          alpha: 0.78,
          decay: 0.024,
          col: "#ffe394",
        });
      }
      const total = lite ? (isSar ? 48 : 36) : (isSar ? 280 : 240);
      for (let i = 0; i < total; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.45;
        const speed = 5 + Math.random() * 16;
        particles.push({
          shape: isSar && i % 5 === 0 ? "star" : "strip",
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 4,
          w: isSar && i % 5 === 0 ? 5 + Math.random() * 4 : 5 + Math.random() * 6,
          h: 3 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28,
          tilt: Math.random() * Math.PI,
          vt: 0.08 + Math.random() * 0.16,
          grav: 0.34,
          col: colors[i % colors.length],
          life: 1.0,
          decay: lite ? (0.015 + Math.random() * 0.008) : (0.008 + Math.random() * 0.007),
        });
      }
      if (!raf) loop();
    }

    function burstMemorial(cx, cy) {
      if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      canvas.style.display = "block";
      const goldColors = ["#ffe58a", "#ffd042", "#fff5c8", "#ff9be0", "#7fe8ff", "#c4a8ff"];
      const emberColors = ["#fff4b8", "#ffcf56", "#ff9ee5", "#9beeff"];

      rings.push({
        x: cx,
        y: cy,
        r: 18,
        vr: 14,
        lineW: 5,
        alpha: 0.92,
        decay: 0.024,
        col: "#ffe28a",
      });
      setTimeout(function () {
        canvas.style.display = "block";
        rings.push({
          x: cx,
          y: cy,
          r: 22,
          vr: 10.5,
          lineW: 3.2,
          alpha: 0.72,
          decay: 0.022,
          col: "#92e8ff",
        });
        if (!raf) loop();
      }, 110);

      const starCnt = lite ? 12 : 36;
      const stripCnt = lite ? 20 : 70;
      const emberCnt = lite ? 10 : 35;

      for (let i = 0; i < starCnt; i++) {
        const ang = (i / starCnt) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const sp = 5.5 + Math.random() * 11.5;
        particles.push({
          shape: "star",
          x: cx + Math.cos(ang) * 14,
          y: cy + Math.sin(ang) * 14,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 1.2,
          w: 6 + Math.random() * 6,
          h: 6,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.18,
          tilt: 0,
          vt: 0.09,
          grav: 0.12,
          col: goldColors[i % goldColors.length],
          life: 1.0,
          decay: lite ? (0.013 + Math.random() * 0.008) : (0.011 + Math.random() * 0.007),
        });
      }

      for (let j = 0; j < stripCnt; j++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.9;
        const sp = 6 + Math.random() * 14;
        particles.push({
          shape: "strip",
          x: cx + (Math.random() - 0.5) * 70,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 2.2,
          w: 5.5 + Math.random() * 6,
          h: 3 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.26,
          tilt: Math.random() * Math.PI,
          vt: 0.1 + Math.random() * 0.15,
          grav: 0.28,
          col: goldColors[j % goldColors.length],
          life: 1.0,
          decay: lite ? (0.012 + Math.random() * 0.008) : (0.009 + Math.random() * 0.006),
        });
      }

      for (let e = 0; e < emberCnt; e++) {
        particles.push({
          shape: "ember",
          x: cx + (Math.random() - 0.5) * 180,
          y: cy + (Math.random() - 0.5) * 150,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -1.6 - Math.random() * 2.8,
          w: 2.2 + Math.random() * 2.6,
          h: 2.2,
          rot: 0,
          vr: 0,
          tilt: Math.random() * Math.PI,
          vt: 0.12,
          grav: -0.025,
          col: emberColors[e % emberColors.length],
          life: 1.0,
          decay: lite ? (0.012 + Math.random() * 0.008) : (0.009 + Math.random() * 0.006),
        });
      }

      if (!raf) loop();
    }

    function drawFourPointStar(r) {
      const inner = r * 0.28;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(inner, -inner);
      ctx.lineTo(r, 0);
      ctx.lineTo(inner, inner);
      ctx.lineTo(0, r);
      ctx.lineTo(-inner, inner);
      ctx.lineTo(-r, 0);
      ctx.lineTo(-inner, -inner);
      ctx.closePath();
      ctx.fill();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);
      let alive = 0;

      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const rg = rings[rIdx];
        if (rg.alpha <= 0.01) continue;
        alive++;
        rg.r += rg.vr;
        rg.vr *= 0.965;
        rg.alpha -= rg.decay;
        if (rg.alpha > 0.01) {
          ctx.save();
          ctx.strokeStyle = rg.col;
          ctx.globalAlpha = Math.max(0, rg.alpha * 0.28);
          ctx.lineWidth = Math.max(2, rg.lineW * rg.alpha * 2.8);
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = Math.max(0, rg.alpha);
          ctx.lineWidth = Math.max(1, rg.lineW * rg.alpha);
          ctx.stroke();
          ctx.restore();
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.life <= 0) continue;
        alive++;
        p.vy += p.grav !== undefined ? p.grav : 0.34;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.tilt += p.vt;
        p.life -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
        ctx.translate(p.x, p.y);
        ctx.fillStyle = p.col;
        if (p.shape === "star") {
          ctx.rotate(p.rot);
          const sc = 0.65 + 0.35 * Math.cos(p.tilt);
          ctx.scale(sc, sc);
          drawFourPointStar(p.w);
        } else if (p.shape === "ember") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * (0.7 + 0.3 * Math.sin(p.tilt)), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      ctx.restore();
      if (alive > 0 && (particles.length > 0 || rings.length > 0)) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
        particles = [];
        rings = [];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.display = "none";
      }
    }

    return { burst, burstMemorial };
  }

  function createPackController(opts) {
    const packEl = opts.packEl;
    const groundEl = opts.groundEl;
    const fxCanvas = opts.fxCanvas;
    const mascotUrl = opts.mascotUrl;
    const onOpen = opts.onOpen;
    const onHalfTear = opts.onHalfTear;
    const getText = opts.getText;

    const isLite = detectLiteMode();
    const plyCount = isLite ? 0 : PLY_COUNT;
    const confetti = createConfettiSystem(fxCanvas, isLite);
    if (isLite) packEl.classList.add("lite-pack");

    packEl.innerHTML = `
      <div class="flow" id="packFlow"></div>
      <div class="pack-inner-foil"></div>
      <div class="pack-body" id="packBody">
        <div class="rim-wrap" id="rimWrap"></div>
        <div class="skin back">
          <div class="pack-fin"></div>
          <div class="pack-print">
            <div class="pack-header">
              <span class="pack-brand">PRISMA</span>
              <span class="pack-series">ARCHIVE</span>
            </div>
            <div class="pack-blurb" data-i18n="packBlurb">5 collectible cards<br>Hit guaranteed in every pack</div>
            <div class="pack-code"></div>
          </div>
        </div>
        <div class="skin front">
          <div class="pack-print">
            <div class="pack-tear-line">
              <span class="pack-tear-dash"></span>
              <span class="pack-tear-lbl" data-i18n="tearHere">TEAR ✂</span>
            </div>
            <div class="pack-header">
              <span class="pack-brand">PRISMA</span>
              <span class="pack-series" id="packSeries">VOL. 01–02</span>
            </div>
            <div class="pack-foil-art">${buildAstrolabeSvg()}</div>
            <div class="pack-prism">
              <img id="packMascotImg" alt="PRISMA Crystal Emblem" src="${mascotUrl}">
            </div>
            <div class="pack-foot-left" data-i18n="fiveCollectible">5 COLLECTIBLE CARDS</div>
            <div class="pack-serial-vert">SERIAL INDEX</div>
          </div>
        </div>
      </div>
      <div class="flap" id="packFlap"></div>
      <button class="hit" id="packHit" type="button"></button>
    `;

    const rimWrap = packEl.querySelector("#rimWrap");
    const packBody = packEl.querySelector("#packBody");
    const frontSkin = packEl.querySelector("#packBody .skin.front");
    const packFlow = packEl.querySelector("#packFlow");
    const packFlap = packEl.querySelector("#packFlap");
    const packHit = packEl.querySelector("#packHit");
    const packSeries = packEl.querySelector("#packSeries");

    if (!isLite) {
      ["l", "r"].forEach((side) => {
        Z_FACTORS.forEach((zf, idx) => {
          const div = document.createElement("div");
          div.className = `rim ${side}`;
          const w = WIDTHS[idx];
          div.style.width = `${w}px`;
          div.style.clipPath = buildRimClipPath(side, idx);
          div.style.transform = `translateZ(calc(var(--d) * ${zf}))`;
          const mixCol = side === "l" && RIM_LIGHT_MIX[idx] > 0
            ? `color-mix(in srgb, var(--pack), #fff ${RIM_LIGHT_MIX[idx]}%)`
            : `color-mix(in srgb, var(--pack), #000 ${RIM_DARK_MIX[idx]}%)`;
          div.style.setProperty("--rim-col", mixCol);
          rimWrap.appendChild(div);
        });
      });
    }

    function jagYAt(i, dir) {
      const u = dir > 0 ? i / PLY_COUNT : (PLY_COUNT - i) / PLY_COUNT;
      return 11.2 + u * 5.2 + Math.sin(i * 2.35) * 1.15;
    }

    const plies = [];
    let liteStrip = null;
    if (isLite) {
      liteStrip = document.createElement("div");
      liteStrip.className = "lite-tear-strip";
      liteStrip.innerHTML =
        "<div class=\"pack-tear-line\"><span class=\"pack-tear-dash\"></span><span class=\"pack-tear-lbl\" data-i18n=\"tearHere\">TEAR ✂</span></div>" +
        "<div class=\"lite-tear-foil\"></div>";
      packFlap.appendChild(liteStrip);
    } else {
      for (let i = 0; i < plyCount; i++) {
        const ply = document.createElement("div");
        ply.className = "ply";
        const x0 = (i / plyCount) * 100;
        const x1 = ((i + 1) / plyCount) * 100;
        const jag0 = jagYAt(i, 1);
        const jag1 = jagYAt(i + 1, 1);
        const poly = `polygon(${(x0 - 0.15).toFixed(2)}% 0%, ${(x1 + 0.15).toFixed(2)}% 0%, ${(x1 + 0.15).toFixed(2)}% ${jag1.toFixed(2)}%, ${(x0 - 0.15).toFixed(2)}% ${jag0.toFixed(2)}%)`;
        const lipPoly = `polygon(${(x0 - 0.15).toFixed(2)}% ${(jag0 - 1.35).toFixed(2)}%, ${(x1 + 0.15).toFixed(2)}% ${(jag1 - 1.35).toFixed(2)}%, ${(x1 + 0.15).toFixed(2)}% ${(jag1 + 0.65).toFixed(2)}%, ${(x0 - 0.15).toFixed(2)}% ${(jag0 + 0.65).toFixed(2)}%)`;

        ply.innerHTML = `
          <div class="skin front" style="clip-path:${poly}"></div>
          <div class="skin foil" style="clip-path:${poly}"></div>
          <div class="lip"><div class="lip-inner" style="clip-path:${lipPoly}"></div></div>
        `;
        packFlap.appendChild(ply);
        plies.push({ el: ply, x0, x1 });
      }
    }

    let currentTheme = { key: "OBSIDIAN", seriesLabel: "VOL. 01–02", color: "#1e273b", accent: "#9ec5ff" };
    let hasBigHit = false;
    let hasSarHit = false;
    let isOpened = false;
    let isAnimatingOpen = false;
    let tearProgress = 0;
    let tornProgress = 0;
    let tearDirty = false;
    let tearDir = 1;
    let dragging = false;
    let dragMode = "none";
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let pointerMoved = false;
    let dragBaseTear = 0;

    let rx = 0, ry = 0, rz = 0, ty = 0;
    let vrx = 0, vry = 0, vrz = 0, vty = 0;
    let targetRx = 0, targetRy = 0, targetRz = 0, targetTy = 0;
    let idlePhase = 0;
    let rafId = 0;
    let lastTs = performance.now();
    let packGyroUnsub = null;

    function stopPackGyro() {
      if (packGyroUnsub) {
        packGyroUnsub();
        packGyroUnsub = null;
      }
    }

    function applyTearVisual(p) {
      tearProgress = Math.max(0, Math.min(1, p));

      if (isLite) {
        if (tearProgress <= 0.01) {
          packEl.classList.remove("hurt", "torn-any");
          if (liteStrip) {
            liteStrip.style.transform = "translate3d(0px, 0px, 0px) rotateZ(0deg)";
            liteStrip.style.opacity = "1";
          }
          packFlow.classList.remove("on");
          packFlow.style.opacity = "0";
          packFlow.style.visibility = "hidden";
          packFlow.style.transform = "translate3d(0px, 26px, 0px) scale(0.3, 0.15)";
          return;
        }
        packEl.classList.add("torn-any");
        if (liteStrip) {
          liteStrip.style.transformOrigin = tearDir > 0 ? "96% 85%" : "4% 85%";
          liteStrip.style.transform =
            "translate3d(" + (tearDir * tearProgress * 22).toFixed(1) + "px, " +
            (-tearProgress * 34).toFixed(1) + "px, 0px) rotateZ(" +
            (-tearDir * tearProgress * 26).toFixed(1) + "deg)";
          liteStrip.style.opacity = tearProgress > 0.84 ? Math.max(0, 1 - (tearProgress - 0.84) * 6).toFixed(2) : "1";
        }
        if (tearProgress > 0.12) {
          const u = Math.min(1, (tearProgress - 0.12) / 0.88);
          packFlow.classList.add("on");
          packFlow.style.visibility = "visible";
          packFlow.style.opacity = Math.min(0.95, u * 1.15).toFixed(3);
          packFlow.style.transformOrigin = tearDir > 0 ? "22% 100%" : "78% 100%";
          packFlow.style.transform =
            "translate3d(" + (tearDir * (u - 0.5) * 14).toFixed(1) + "px, " +
            ((1 - u) * 24).toFixed(1) + "px, 0px) scale(" +
            (0.35 + u * 0.65).toFixed(3) + ", " + (0.28 + u * 0.72).toFixed(3) + ")";
        } else {
          packFlow.classList.remove("on");
          packFlow.style.opacity = "0";
          packFlow.style.visibility = "hidden";
        }
        return;
      }

      if (tearProgress <= 0.01) {
        packEl.classList.remove("hurt", "torn-any");
        packFlap.classList.remove("on");
        packFlap.style.transform = "";
        packFlap.style.transformOrigin = "";
        for (let k = 0; k < plies.length; k++) {
          plies[k].el.style.opacity = "0";
          plies[k].el.style.transform = "";
        }
        packFlow.classList.remove("on");
        packFlow.style.opacity = "0";
        packFlow.style.visibility = "hidden";
        packFlow.style.webkitMaskImage = "";
        packFlow.style.maskImage = "";
        frontSkin.style.clipPath = "";
        return;
      }

      packEl.classList.add("torn-any");
      packFlap.classList.add("on");

      // Soft feathered gradient mask applied BEFORE revealing .flow so rainbow ribbons never flash unmasked
      if (tearProgress > 0.12) {
        if (tearDir > 0) {
          const edgePct = Math.min(96, tearProgress * 78 + 14);
          const featherMask = `linear-gradient(90deg, #000 0%, #000 ${Math.max(4, edgePct - 12).toFixed(1)}%, transparent ${(edgePct + 14).toFixed(1)}%)`;
          packFlow.style.webkitMaskImage = featherMask;
          packFlow.style.maskImage = featherMask;
        } else {
          const edgePct = Math.max(4, 100 - (tearProgress * 78 + 14));
          const featherMask = `linear-gradient(90deg, transparent ${Math.max(0, edgePct - 14).toFixed(1)}%, #000 ${Math.min(96, edgePct + 12).toFixed(1)}%, #000 100%)`;
          packFlow.style.webkitMaskImage = featherMask;
          packFlow.style.maskImage = featherMask;
        }
        packFlow.classList.add("on");
        packFlow.style.visibility = "visible";
        packFlow.style.opacity = Math.min(1, (tearProgress - 0.12) * 1.65).toFixed(3);
      } else {
        packFlow.classList.remove("on");
        packFlow.style.opacity = "0";
        packFlow.style.visibility = "hidden";
        packFlow.style.webkitMaskImage = "";
        packFlow.style.maskImage = "";
      }

      const cutPct = tearProgress * 100;
      const pts = [];
      if (tearDir > 0) {
        pts.push(`0% ${jagYAt(0, 1).toFixed(1)}%`);
        const steps = Math.max(1, Math.round(tearProgress * plyCount));
        for (let i = 1; i <= steps; i++) {
          const x = Math.min(cutPct, (i / plyCount) * 100);
          const y = jagYAt(i, 1);
          pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
        }
        pts.push(`${cutPct.toFixed(1)}% 0%`, "100% 0%", "100% 100%", "0% 100%");
      } else {
        const startX = 100 - cutPct;
        pts.push("0% 0%", `${startX.toFixed(1)}% 0%`);
        const steps = Math.max(1, Math.round(tearProgress * plyCount));
        for (let i = plyCount - steps; i <= plyCount; i++) {
          const x = Math.max(startX, (i / plyCount) * 100);
          const y = jagYAt(i, 1);
          pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
        }
        pts.push("100% 100%", "0% 100%");
      }
      frontSkin.style.clipPath = `polygon(${pts.join(",")})`;

      const origX = tearDir > 0 ? Math.min(92, cutPct * 0.92) : Math.max(8, 100 - cutPct * 0.92);
      packFlap.style.transformOrigin = `${origX.toFixed(1)}% 13%`;
      packFlap.style.transform = `rotateZ(${(-tearDir * tearProgress * 10).toFixed(2)}deg) rotateX(${(-tearProgress * 18).toFixed(2)}deg) translateY(${(-tearProgress * 6).toFixed(1)}px)`;

      const sliceW = 100 / plyCount;
      const slicePx = (packEl.clientWidth || 290) / plyCount;
      const hingeIdx = tearDir > 0
        ? Math.min(plyCount - 1, Math.floor(tearProgress * plyCount))
        : Math.max(0, plyCount - 1 - Math.floor(tearProgress * plyCount));

      if (tearDir > 0) {
        let px = plies[hingeIdx].x1;
        let pz = 0;
        for (let idx = hingeIdx; idx >= 0; idx--) {
          const pl = plies[idx];
          const sliceFrac = idx / plyCount;
          if (tearProgress <= sliceFrac) {
            pl.el.style.opacity = "0";
            continue;
          }
          pl.el.style.opacity = "1";
          const distFromHinge = (hingeIdx - idx) + 0.5;
          const ang = Math.min(135, distFromHinge * 15 * Math.min(1, tearProgress * 1.4));
          const rad = (ang * Math.PI) / 180;
          const dx = px - pl.x1;
          pl.el.style.transformOrigin = `${pl.x1.toFixed(2)}% 6%`;
          pl.el.style.transform = `translate3d(${dx.toFixed(2)}%, 0px, ${pz.toFixed(2)}px) rotateY(${(-ang).toFixed(1)}deg)`;
          px -= sliceW * Math.cos(rad);
          pz += slicePx * Math.sin(rad);
        }
      } else {
        let px = plies[hingeIdx].x0;
        let pz = 0;
        for (let idx = hingeIdx; idx < plyCount; idx++) {
          const pl = plies[idx];
          const sliceFrac = (plyCount - 1 - idx) / plyCount;
          if (tearProgress <= sliceFrac) {
            pl.el.style.opacity = "0";
            continue;
          }
          pl.el.style.opacity = "1";
          const distFromHinge = (idx - hingeIdx) + 0.5;
          const ang = Math.min(135, distFromHinge * 15 * Math.min(1, tearProgress * 1.4));
          const rad = (ang * Math.PI) / 180;
          const dx = px - pl.x0;
          pl.el.style.transformOrigin = `${pl.x0.toFixed(2)}% 6%`;
          pl.el.style.transform = `translate3d(${dx.toFixed(2)}%, 0px, ${pz.toFixed(2)}px) rotateY(${ang.toFixed(1)}deg)`;
          px += sliceW * Math.cos(rad);
          pz += slicePx * Math.sin(rad);
        }
      }
    }

    let cachedPackRect = null;
    function getPackRect() {
      if (cachedPackRect && cachedPackRect.width) return cachedPackRect;
      cachedPackRect = packEl.getBoundingClientRect();
      return cachedPackRect;
    }
    global.addEventListener("resize", () => { cachedPackRect = null; });

    function stepLoop(now) {
      rafId = 0;
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      if (isOpened) return;

      if (tearDirty) {
        tearDirty = false;
        applyTearVisual(tornProgress);
      }

      let idleFloat = 0;
      let idleRy = 0;
      if (!isLite) {
        idlePhase += dt * 1.9;
        idleFloat = dragging ? 0 : Math.sin(idlePhase) * 5;
        idleRy = dragging ? 0 : Math.sin(idlePhase * 0.65) * 3.5;
      }

      const k = 190;
      const c = isLite ? 22 : 18;
      vrx += ((targetRx - rx) * k - vrx * c) * dt;
      vry += ((targetRy + idleRy - ry) * k - vry * c) * dt;
      vrz += ((targetRz - rz) * k - vrz * c) * dt;
      vty += ((targetTy + idleFloat - ty) * k - vty * c) * dt;

      rx += vrx * dt;
      ry += vry * dt;
      rz += vrz * dt;
      ty += vty * dt;

      if (
        isLite &&
        !dragging &&
        !tearDirty &&
        Math.abs(targetRx - rx) < 0.05 &&
        Math.abs(targetRy - ry) < 0.05 &&
        Math.abs(targetRz - rz) < 0.05 &&
        Math.abs(targetTy - ty) < 0.05 &&
        Math.abs(vrx) < 0.1 &&
        Math.abs(vry) < 0.1 &&
        Math.abs(vty) < 0.1
      ) {
        rx = targetRx; ry = targetRy; rz = targetRz; ty = targetTy;
        vrx = vry = vrz = vty = 0;
        packEl.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        const gScale = 1 - ty * 0.002;
        groundEl.style.transform = `translate3d(${(ry * 0.9).toFixed(1)}px, calc(var(--ph) * 0.56), 0px) scale(${gScale.toFixed(3)})`;
        groundEl.style.opacity = isOpened ? "0" : "1";
        return;
      }

      packEl.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      const gScale = 1 - ty * 0.002;
      groundEl.style.transform = `translate3d(${(ry * 0.9).toFixed(1)}px, calc(var(--ph) * 0.56), 0px) scale(${gScale.toFixed(3)})`;
      groundEl.style.opacity = isOpened ? "0" : "1";

      rafId = requestAnimationFrame(stepLoop);
    }

    function ensureLoop() {
      if (!rafId && !isOpened) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(stepLoop);
      }
    }

    function completeOpen() {
      if (isOpened || isAnimatingOpen) return;
      stopPackGyro();
      isAnimatingOpen = true;
      dragging = false;
      tearDirty = false;

      const stepStart = tearProgress;
      const t0 = performance.now();
      const dur = isLite ? Math.max(110, (1 - stepStart) * 190) : Math.max(160, (1 - stepStart) * 340);

      function animTear(now) {
        const u = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - u, 3);
        const p = stepStart + (1 - stepStart) * eased;
        applyTearVisual(p);
        HoloPack.audio.playTearStep(p, 1.1);
        if (u < 1) {
          requestAnimationFrame(animTear);
        } else {
          isOpened = true;
          isAnimatingOpen = false;
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          HoloPack.audio.playPop(hasBigHit);
          if (typeof HoloPack.haptic === "function") {
            HoloPack.haptic(hasBigHit ? "heavy" : "medium");
          }

          const rect = getPackRect();
          confetti.burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.16, currentTheme.accent, hasBigHit, hasSarHit);

          packEl.classList.remove("held", "hurt");
          packEl.classList.add("dropping");
          packEl.style.transform = isLite
            ? "translate3d(0px, 220px, 0px) scale(0.88)"
            : `translate3d(0px, 340px, -140px) rotateX(-16deg) rotateZ(${tearDir * 12}deg) scale(0.86)`;
          groundEl.style.opacity = "0";
          packHit.disabled = true;

          setTimeout(() => {
            packEl.style.display = "none";
            groundEl.style.display = "none";
            if (typeof onOpen === "function") onOpen();
          }, isLite ? 170 : 260);
        }
      }
      requestAnimationFrame(animTear);
    }

    function updateLightingFromPointer(clientX, clientY) {
      if (isLite) return;
      const rect = getPackRect();
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));
      if (!dragging) {
        targetRy = nx * 16;
        targetRx = -ny * 12;
        targetRz = nx * 1.4;
        ensureLoop();
      }
      packEl.style.setProperty("--gx", (nx * 4.5).toFixed(2));
      packEl.style.setProperty("--gl", (0.72 + (1 - Math.abs(nx)) * 0.28).toFixed(2));
      packEl.style.setProperty("--gm", (50 + nx * 42).toFixed(1));
      packEl.style.setProperty("--gt", (0.78 + (1 - Math.abs(ny)) * 0.22).toFixed(2));
      packEl.style.setProperty("--sh", (nx * 14).toFixed(1));
    }

    packHit.addEventListener("pointermove", (e) => {
      if (isOpened || isAnimatingOpen) return;
      updateLightingFromPointer(e.clientX, e.clientY);

      if (!dragging) {
        if (!isLite) HoloPack.audio.playRustle(0.22);
        return;
      }

      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 6) pointerMoved = true;

      if (dragMode === "tear") {
        const rect = getPackRect();
        if (tornProgress <= 0.02) {
          tearDir = dx >= 0 ? 1 : -1;
        }
        const span = Math.max(130, rect.width * 0.82);
        const deltaProg = (tearDir * dx) / span;
        const prog = Math.max(tornProgress, Math.min(1, dragBaseTear + Math.max(0, deltaProg)));
        tornProgress = prog;
        const vel = Math.abs(e.clientX - lastDragX) / 14;
        lastDragX = e.clientX;

        packEl.classList.add("hurt");
        if (isLite) {
          tearDirty = true;
        } else {
          applyTearVisual(prog);
        }
        targetRy = tearDir * 8 + (prog * tearDir * 6);
        targetRx = -10;
        targetRz = -tearDir * prog * 4;
        ensureLoop();
        HoloPack.audio.playTearStep(prog, vel);
        if (prog >= 0.72) {
          completeOpen();
        }
      } else if (dragMode === "tilt") {
        const rect = getPackRect();
        const nx = Math.max(-1.2, Math.min(1.2, dx / (rect.width * 0.5)));
        const ny = Math.max(-1.2, Math.min(1.2, dy / (rect.height * 0.5)));
        targetRy = nx * 24;
        targetRx = -ny * 18;
        targetRz = nx * 4;
        ensureLoop();
      }
    });

    packHit.addEventListener("pointerleave", () => {
      if (!dragging && !isOpened && !isAnimatingOpen) {
        targetRx = 0;
        targetRy = 0;
        targetRz = 0;
        ensureLoop();
      }
    });

    packHit.addEventListener("pointerdown", (e) => {
      if (isOpened || isAnimatingOpen) return;
      HoloPack.audio.ensureCtx();
      packHit.setPointerCapture(e.pointerId);
      cachedPackRect = packEl.getBoundingClientRect();
      dragging = true;
      pointerMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      dragBaseTear = tornProgress;
      packEl.classList.add("held");

      const rect = cachedPackRect;
      const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
      dragMode = relY < 0.36 ? "tear" : "tilt";
      if (dragMode === "tear" && tornProgress <= 0.02) {
        tearDir = (e.clientX - rect.left) < rect.width * 0.5 ? 1 : -1;
      }
      ensureLoop();
      HoloPack.audio.playRustle(0.5);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      tearDirty = false;
      packEl.classList.remove("held", "hurt");
      try { packHit.releasePointerCapture(e.pointerId); } catch (err) {}

      if (isOpened || isAnimatingOpen) return;

      if (!pointerMoved) {
        if (tornProgress <= 0.02) tearDir = 1;
        completeOpen();
        return;
      }

      if (dragMode === "tear") {
        if (tornProgress >= 0.72) {
          completeOpen();
        } else if (tornProgress >= 0.10) {
          applyTearVisual(tornProgress);
          targetRx = 0;
          targetRy = tearDir * 6;
          targetRz = 0;
          ensureLoop();
          if (typeof onHalfTear === "function") onHalfTear(tornProgress);
        } else {
          tornProgress = 0;
          applyTearVisual(0);
          targetRx = 0;
          targetRy = 0;
          targetRz = 0;
          ensureLoop();
        }
      } else {
        targetRx = 0;
        targetRy = 0;
        targetRz = 0;
        ensureLoop();
      }
      dragMode = "none";
    }

    packHit.addEventListener("pointerup", endDrag);
    packHit.addEventListener("pointercancel", endDrag);

    packHit.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        HoloPack.audio.ensureCtx();
        if (tornProgress <= 0.02) tearDir = 1;
        completeOpen();
      }
    });

    function reset(theme, packHasBigHit, packHasSarHit) {
      stopPackGyro();
      currentTheme = theme || currentTheme;
      hasBigHit = Boolean(packHasBigHit);
      hasSarHit = Boolean(packHasSarHit);
      isOpened = false;
      isAnimatingOpen = false;
      dragging = false;
      tearDirty = false;
      cachedPackRect = null;
      tearProgress = 0;
      tornProgress = 0;
      targetRx = targetRy = targetRz = targetTy = 0;
      rx = ry = rz = 0;
      ty = 0;
      vrx = vry = vrz = vty = 0;

      packEl.style.display = "";
      groundEl.style.display = "";
      groundEl.style.opacity = "1";
      packHit.disabled = false;
      packEl.classList.remove("dropping", "held", "hurt", "torn-any", "spawning");
      void packEl.offsetWidth;
      packEl.classList.add("spawning");

      packEl.style.setProperty("--pack", currentTheme.color);
      if (isLite) {
        packEl.style.setProperty("--shine", "none");
        packEl.style.setProperty("--shade", "none");
        packFlow.innerHTML = "";
        packFlow.classList.toggle("lite-gold", hasBigHit || Boolean(currentTheme.special));
      } else {
        packEl.style.setProperty("--shine", buildProceduralShineSvg());
        packEl.style.setProperty("--shade", buildProceduralShadeSvg());
        packFlow.innerHTML = buildRaysSvg(hasBigHit || Boolean(currentTheme.special), false);
      }
      packSeries.textContent = currentTheme.seriesLabel || currentTheme.key;
      applyTearVisual(0);
      applyI18n();
      if (HoloPack.gyro && typeof HoloPack.gyro.isSupported === "function" && HoloPack.gyro.isSupported()) {
        HoloPack.gyro.reset();
        packGyroUnsub = HoloPack.gyro.subscribe(function (g) {
          if (isOpened || isAnimatingOpen || dragging || tornProgress > 0.02) return;
          if (global.document && global.document.querySelector(".modal-backdrop.open, .drawer-backdrop.open")) return;
          var mag = Math.hypot(g.nx, g.ny);
          if (mag < 0.03) {
            targetRx = 0;
            targetRy = 0;
            targetRz = 0;
          } else {
            targetRy = g.nx * 18;
            targetRx = -g.ny * 13;
            targetRz = g.nx * 2.2;
          }
          packEl.style.setProperty("--gm", (50 + g.nx * 40).toFixed(1));
          packEl.style.setProperty("--sh", (g.nx * 14).toFixed(1));
          ensureLoop();
        });
      }
      ensureLoop();
    }

    function applyI18n() {
      if (typeof getText !== "function") return;
      const tr = getText();
      packEl.querySelectorAll("[data-i18n]").forEach((el) => {
        const k = el.getAttribute("data-i18n");
        if (tr[k] !== undefined) el.innerHTML = tr[k];
      });
      packHit.setAttribute("aria-label", tr.packAria || "Card pack. Drag across the top to tear open, or click to open.");
    }

    function celebrateMemorial(cx, cy) {
      confetti.burstMemorial(cx, cy);
    }

    function openNow() {
      if (isOpened || isAnimatingOpen) return false;
      HoloPack.audio.ensureCtx();
      if (tornProgress <= 0.02) tearDir = 1;
      completeOpen();
      return true;
    }

    return {
      reset,
      applyI18n,
      celebrateMemorial,
      openNow,
      isOpened: () => isOpened || isAnimatingOpen,
      getTearProgress: () => tornProgress,
    };
  }

  HoloPack.pack = { createPackController };
})(window);
