/* 5-Card Fan Arc + 2-1-2 Mobile Layout + 3 Redesigned Tier Frames + True 3D Sibling .pop Parallax + WebGL2 Modal. */
(function (global) {
  "use strict";

  const HoloPack = (global.HoloPack = global.HoloPack || {});

  function rarityRank(r) {
    return r === "sar" ? 3 : r === "gold" ? 2 : r === "rare" ? 1 : 0;
  }

  function rarityDisplayLabel(card, lang) {
    if (card.rarity === "sar") return `★ ${card.badge || "SAR"}`;
    if (card.rarity === "gold") return lang === "zh" ? "★ 金卡 SR" : "★ Gold SR";
    if (card.rarity === "rare") return card.badge === "R+" || card.badge === "Holo Rare"
      ? (lang === "zh" ? "✦✦ 闪耀稀有" : "✦✦ Holo Rare")
      : (lang === "zh" ? "✦ 稀有" : "✦ Rare");
    return lang === "zh" ? "● 普通" : "● Common";
  }

  function commonFrameSvg(accent) {
    const col = accent || "#7b966b";
    return `<svg class="card-svg-frame" viewBox="0 0 250 350" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${col}" stroke-opacity="0.55" stroke-width="0.9">
        <rect x="8" y="8" width="234" height="334" rx="10"/>
        <rect x="12" y="12" width="226" height="326" rx="7" stroke-opacity="0.3"/>
        <path d="M12 18 H18 M15 15 V21 M232 18 H238 M235 15 V21 M12 332 H18 M15 329 V335 M232 332 H238 M235 329 V335" stroke-opacity="0.8"/>
        <path d="M18 145 C14 134, 21 124, 26 130 C21 136, 20 142, 18 145 Z M232 145 C236 134, 229 124, 224 130 C229 136, 230 142, 232 145 Z" stroke-opacity="0.45"/>
      </g>
    </svg>`;
  }

  function rareFrameSvg(accent) {
    const col = accent || "#c8d4ff";
    return `<svg class="card-svg-frame" viewBox="0 0 250 350" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${col}" stroke-opacity="0.65" stroke-width="1">
        <polygon points="18,10 232,10 240,18 240,332 232,340 18,340 10,332 10,18"/>
        <polygon points="22,15 228,15 235,22 235,328 228,335 22,335 15,328 15,22" stroke-opacity="0.32"/>
        <circle cx="125" cy="133" r="88" stroke-opacity="0.28"/>
        <circle cx="125" cy="133" r="98" stroke-dasharray="3 5" stroke-opacity="0.35"/>
        <polygon points="125,33 221,79 221,187 125,233 29,187 29,79" stroke-width="1.3" stroke-opacity="0.72"/>
      </g>
    </svg>`;
  }

  function goldFrameSvg(accent) {
    const col = accent || "#734c10";
    return `<svg class="card-svg-frame" viewBox="0 0 250 350" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${col}" stroke-opacity="0.62" stroke-width="1.1">
        <rect x="8" y="8" width="234" height="334" rx="10"/>
        <rect x="14" y="14" width="222" height="322" rx="6" stroke-dasharray="6 2" stroke-opacity="0.45"/>
        <path d="M14 48 H34 V14 M236 48 H216 V14 M14 302 H34 V336 M236 302 H216 V336" stroke-opacity="0.75"/>
        <circle cx="125" cy="133" r="92" stroke-opacity="0.42"/>
        <circle cx="125" cy="133" r="102" stroke-dasharray="2 4" stroke-opacity="0.5"/>
      </g>
    </svg>`;
  }

  function shortCode(card) {
    const raw = String(card.no || "No. 001/026").replace(/^No\.\s*/i, "");
    return raw.split("/")[0] || "001";
  }

  function buildCardHtml(card, lang) {
    const title = lang === "en" && card.nameEn ? card.nameEn : card.name;
    const rarTxt = rarityDisplayLabel(card, lang);

    if (card.rarity === "sar" || card.kind === "holo_html" || card.kind === "sar_card" || card.kind === "webp_anim" || card.kind === "image_card") {
      var imgSrc = card.mediaUrl || card.thumb || card.sprite;
      var subTxt = card.kind === "holo_html"
        ? (lang === "zh" ? "✦ 3D 流麻 · 点击精赏" : "✦ 3D Live · Tap")
        : (lang === "zh" ? "✦ 3D 典藏 · 点击精赏" : "✦ 3D Memorial · Tap");
      var newTag = card._isNew ? '<span class="card-new-tag">NEW</span>' : "";
      if (card.layers && card.layers.bg && card.layers.mid && card.layers.fg) {
        return (
          '<div class="sar-aura"></div>' +
          '<div class="slab s1"></div>' +
          '<div class="slab s2"></div>' +
          '<div class="slab s3"></div>' +
          '<div class="slab s4"></div>' +
          '<div class="face">' +
            '<img class="sar-bg-layer" draggable="false" src="' + card.layers.bg + '" alt="" loading="eager">' +
            '<div class="sar-pop-shadow"></div>' +
            '<div class="holo"></div>' +
            '<div class="sar-sweep"></div>' +
            '<div class="glare"></div>' +
            '<div class="glaze"></div>' +
            '<div class="sar-rim"></div>' +
          '</div>' +
          '<div class="sar-layer-fg"><img draggable="false" src="' + card.layers.fg + '" alt="" loading="eager"></div>' +
          '<div class="sar-layer-mid"><img draggable="false" src="' + card.layers.mid + '" alt="' + title + '" loading="eager"></div>' +
          '<div class="sar-layer-fg-lip"><img draggable="false" src="' + card.layers.fg + '" alt="" loading="eager"></div>' +
          newTag +
          '<span class="sar-badge">' + (card.badge || "SAR") + '</span>' +
          '<div class="sar-footer">' +
            '<span class="sar-footer-title">' + title + '</span>' +
            '<span class="sar-footer-sub">' + subTxt + '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="sar-aura"></div>' +
        '<div class="slab s1"></div>' +
        '<div class="slab s2"></div>' +
        '<div class="slab s3"></div>' +
        '<div class="slab s4"></div>' +
        '<div class="face">' +
          '<img class="sar-art" draggable="false" src="' + imgSrc + '" alt="' + title + '" loading="eager">' +
          '<div class="holo"></div>' +
          '<div class="sar-sweep"></div>' +
          '<div class="glare"></div>' +
          '<div class="glaze"></div>' +
          '<div class="sar-rim"></div>' +
          newTag +
          '<span class="sar-badge">' + (card.badge || "SAR") + '</span>' +
          '<div class="sar-footer">' +
            '<span class="sar-footer-title">' + title + '</span>' +
            '<span class="sar-footer-sub">' + subTxt + '</span>' +
          '</div>' +
        '</div>'
      );
    }

    const winStyle = [
      card.winBg ? `background:${card.winBg}` : "",
      card.winSize ? `background-size:${card.winSize}` : "",
    ].filter(Boolean).join(";");
    const shortNo = shortCode(card);
    const fullNo = String(card.no || "001/026").replace(/^No\.\s*/i, "");
    const tierLabel = lang === "zh" ? "等级" : "Tier";
    const seriesLabel = lang === "zh" ? "系列" : "Series";
    const numLabel = lang === "zh" ? "编号" : "Index";

    let innerFace = "";
    if (card.rarity === "common") {
      innerFace = `
        ${commonFrameSvg(card.accentLine)}
        <div class="common-serial">${shortNo}</div>
        <div class="common-stamp">C</div>
        <div class="win-arch" style="${winStyle}"><div class="pop-shadow"></div></div>
        <div class="common-plate">${title}</div>
        <div class="card-meta-grid">
          <div class="meta-col"><span class="meta-k">${card.type || "SPECIMEN"}</span><span class="meta-v">${shortNo}</span></div>
          <div class="meta-col"><span class="meta-k">${seriesLabel}</span><span class="meta-v">${card.series || "Core"}</span></div>
          <div class="meta-col"><span class="meta-k">${tierLabel}</span><span class="meta-v">Common</span></div>
        </div>
      `;
    } else if (card.rarity === "rare") {
      const crestTxt = card.badge === "R+" || card.badge === "Holo Rare" ? "R+" : "R";
      innerFace = `
        ${rareFrameSvg(card.accentLine)}
        <div class="rare-crest"><span>${crestTxt}</span></div>
        <div class="win-hex" style="${winStyle}"><div class="pop-shadow"></div></div>
        <div class="rare-title">${title}</div>
        <div class="card-meta-grid">
          <div class="meta-col"><span class="meta-k">${card.type || "COSMIC"}</span><span class="meta-v">${card.series || "Core"}</span></div>
          <div class="meta-col"><span class="meta-k">${tierLabel}</span><span class="meta-v">${card.badge || "Rare"}</span></div>
          <div class="meta-col"><span class="meta-k">${numLabel}</span><span class="meta-v">${fullNo}</span></div>
        </div>
      `;
    } else {
      innerFace = `
        ${goldFrameSvg(card.accentLine)}
        <div class="gold-seal-tl">☽</div>
        <div class="gold-crest-tr">SR</div>
        <div class="win-sun" style="${winStyle}"><div class="pop-shadow"></div></div>
        <div class="ice-veins"></div>
        <div class="gold-plate">${title}</div>
        <div class="card-meta-grid">
          <div class="meta-col"><span class="meta-k">${tierLabel}</span><span class="meta-v">SR</span></div>
          <div class="meta-col"><span class="meta-k">${card.type || "ARTIFACT"}</span><span class="meta-v">${card.series || "Aurelia"}</span></div>
          <div class="meta-col"><span class="meta-k">${numLabel}</span><span class="meta-v">${fullNo}</span></div>
        </div>
      `;
    }

    var newTagSmall = card._isNew ? '<span class="card-new-tag">NEW</span>' : "";
    // IMPORTANT: .pop is rendered OUTSIDE .face so overflow:hidden never flattens CSS 3D translateZ!
    return `
      <div class="slab s1"></div>
      <div class="slab s2"></div>
      <div class="slab s3"></div>
      <div class="slab s4"></div>
      <div class="face">
        ${innerFace}
        ${newTagSmall}
        <div class="holo"></div>
        <div class="glare"></div>
        <div class="glaze"></div>
      </div>
      <div class="pop"><img draggable="false" src="${card.sprite || card.thumb}" alt="${title}"></div>
    `;
  }

  function createFanController(opts) {
    const fanEl = opts.fanEl;
    const sceneEl = opts.sceneEl;
    const modalBackdrop = opts.modalBackdrop;
    const inspectBody = opts.inspectBody;
    const inspectChip = opts.inspectChip;
    const inspectTitle = opts.inspectTitle;
    const inspectNo = opts.inspectNo;
    const btnPrev = opts.btnPrev;
    const btnNext = opts.btnNext;
    const btnClose = opts.btnClose;
    const getLang = opts.getLang;

    let currentCards = [];
    let cardStates = [];
    let inspectIdx = -1;
    let rafId = 0;
    let lastTs = performance.now();

    function computeSlotPose(idx, total, card, hasSarInPack) {
      const vw = global.innerWidth;
      const vh = global.innerHeight;
      const isMobile = vw <= 760;
      const isSar = Boolean(card && card.rarity === "sar");

      if (isMobile) {
        const cw = Math.min(420, vh * 0.58, vw * 1.2) * 0.69 * 0.84;
        const gapX = Math.max(78, Math.min(106, vw * 0.235));
        const rowY = Math.max(140, Math.min(194, vh * 0.225));
        const sc = Math.min(0.74, Math.max(0.56, (vw * 0.41) / cw));
        const slots = [
          { x: -gapX, y: -rowY, z: 0, rz: -4, zi: 1, s: sc },
          { x: gapX, y: -rowY, z: 0, rz: 4, zi: 2, s: sc },
          { x: 0, y: -12, z: 18, rz: 0, zi: 5, s: sc * 1.06 },
          { x: -gapX, y: rowY - 14, z: 0, rz: 3, zi: 3, s: sc },
          { x: gapX, y: rowY - 14, z: 0, rz: -3, zi: 4, s: sc },
        ];
        const base = Object.assign({}, slots[idx] || slots[2]);
        if (isSar) {
          base.y = -20;
          base.z = 36;
          base.rz = 0;
          base.zi = 12;
          base.s = sc * 1.16;
        } else if (hasSarInPack) {
          base.z = -12;
        }
        return base;
      }

      const cw = Math.min(420, vh * 0.58) * 0.69 * 0.84;
      const sc = Math.min(0.96, Math.max(0.62, (vw - 88) / (cw * 5.45)));
      const visW = cw * sc;
      const stepX = Math.min(visW * 1.12, (vw - visW - 56) / Math.max(1, total - 1));
      const mid = (total - 1) / 2;
      const d = idx - mid;
      const baseY = -24 + Math.pow(d, 2) * 4.8;
      return {
        x: d * stepX,
        y: isSar ? baseY - 20 : baseY,
        z: isSar ? 42 : (hasSarInPack ? -12 : 0),
        rz: isSar ? d * 0.55 : d * 2.0,
        zi: isSar ? 12 : idx + 1,
        s: isSar ? sc * 1.16 : sc,
      };
    }

    function applyCardVars(st) {
      const cardEl = st.el;
      const nextZi = String(st.dragging ? 40 : (st.hovered ? 20 : st.pose.zi));
      if (st._lastZi !== nextZi) {
        cardEl.style.zIndex = nextZi;
        st._lastZi = nextZi;
      }
      cardEl.style.transform =
        `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, ${st.z.toFixed(1)}px) ` +
        `rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg) rotateZ(${st.rz.toFixed(2)}deg) ` +
        `scale(${st.s.toFixed(3)})`;
      const pxStr = st.px.toFixed(1);
      if (st._lastPx !== pxStr) { cardEl.style.setProperty("--px", pxStr); st._lastPx = pxStr; }
      const pyStr = st.py.toFixed(1);
      if (st._lastPy !== pyStr) { cardEl.style.setProperty("--py", pyStr); st._lastPy = pyStr; }
      const hypStr = st.hyp.toFixed(3);
      if (st._lastHyp !== hypStr) { cardEl.style.setProperty("--hyp", hypStr); st._lastHyp = hypStr; }
      const sxStr = (st.ry * 0.5).toFixed(2);
      if (st._lastSx !== sxStr) { cardEl.style.setProperty("--sx", sxStr); st._lastSx = sxStr; }
      const syStr = (-st.rx * 0.5).toFixed(2);
      if (st._lastSy !== syStr) { cardEl.style.setProperty("--sy", syStr); st._lastSy = syStr; }
      const pullXStr = st.pullX.toFixed(3);
      if (st._lastPullX !== pullXStr) { cardEl.style.setProperty("--pull-x", pullXStr); st._lastPullX = pullXStr; }
      const pullYStr = st.pullY.toFixed(3);
      if (st._lastPullY !== pullYStr) { cardEl.style.setProperty("--pull-y", pullYStr); st._lastPullY = pullYStr; }
      const pullLiftStr = st.pullLift.toFixed(3);
      if (st._lastPullLift !== pullLiftStr) { cardEl.style.setProperty("--pull-lift", pullLiftStr); st._lastPullLift = pullLiftStr; }
    }

    const isLite = Boolean(global.__XHS_MINITOOL__ || HoloPack.isLite) ||
      Boolean(global.matchMedia && global.matchMedia("(pointer: coarse)").matches);

    function clampNum(v, lo, hi) {
      return v < lo ? lo : (v > hi ? hi : v);
    }

    function stepLoop(now) {
      rafId = 0;
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      let moving = false;

      const kCard = isLite ? 210 : 195;
      const cCard = isLite ? 25 : 18.5;
      const thresh = isLite ? 0.15 : 0.1;

      for (let i = 0; i < cardStates.length; i++) {
        const st = cardStates[i];
        const pose = st.pose;
        const tx = st.dragging
          ? pose.x + clampNum(st.dragDx * 0.08, -16, 16)
          : pose.x;
        const ty = st.dragging
          ? pose.y - 14 + clampNum(st.dragDy * 0.08, -14, 14)
          : (st.hovered ? pose.y - 12 : pose.y);
        const tz = st.dragging ? pose.z + 170 : (st.hovered ? pose.z + 138 : pose.z);
        const trz = st.dragging
          ? clampNum(st.targetPullX * 4.5, -5, 5)
          : (st.hovered ? 0 : pose.rz);
        const trx = st.dragging
          ? clampNum(-st.targetPullY * 22, -24, 24)
          : (st.hovered ? st.targetRx : (st.gyroRx || 0));
        const try_ = st.dragging
          ? clampNum(st.targetPullX * 28, -28, 28)
          : (st.hovered ? st.targetRy : (st.gyroRy || 0));
        const ts = st.dragging ? pose.s * 1.12 : (st.hovered ? pose.s * 1.09 : pose.s);

        const kPull = st.dragging ? 260 : 210;
        const cPull = st.dragging ? 18 : 13.5;

        if (!st.dragging) {
          st.targetPullX = 0;
          st.targetPullY = 0;
          st.targetPullLift = 0;
        }

        st.vPullX += ((st.targetPullX - st.pullX) * kPull - st.vPullX * cPull) * dt;
        st.vPullY += ((st.targetPullY - st.pullY) * kPull - st.vPullY * cPull) * dt;
        st.vPullLift += ((st.targetPullLift - st.pullLift) * kPull - st.vPullLift * cPull) * dt;
        st.pullX += st.vPullX * dt;
        st.pullY += st.vPullY * dt;
        st.pullLift = Math.max(0, st.pullLift + st.vPullLift * dt);

        if (st.pullSpring) {
          const pullSettled =
            !st.dragging &&
            Math.abs(st.pullX) < 0.004 &&
            Math.abs(st.pullY) < 0.004 &&
            Math.abs(st.pullLift) < 0.004 &&
            Math.abs(st.vPullX) < 0.015 &&
            Math.abs(st.vPullY) < 0.015 &&
            Math.abs(st.vPullLift) < 0.015;
          if (pullSettled) {
            st.pullSpring = false;
            st.pullX = 0;
            st.pullY = 0;
            st.pullLift = 0;
            st.vPullX = 0;
            st.vPullY = 0;
            st.vPullLift = 0;
            st.el.classList.remove("pull-spring");
          }
        }

        st.vx += ((tx - st.x) * kCard - st.vx * cCard) * dt;
        st.vy += ((ty - st.y) * kCard - st.vy * cCard) * dt;
        st.vz += ((tz - st.z) * kCard - st.vz * cCard) * dt;
        st.vrx += ((trx - st.rx) * kCard - st.vrx * cCard) * dt;
        st.vry += ((try_ - st.ry) * kCard - st.vry * cCard) * dt;
        st.vrz += ((trz - st.rz) * kCard - st.vrz * cCard) * dt;
        st.vs += ((ts - st.s) * kCard - st.vs * cCard) * dt;

        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.z += st.vz * dt;
        st.rx += st.vrx * dt;
        st.ry += st.vry * dt;
        st.rz += st.vrz * dt;
        st.s += st.vs * dt;

        st.px += (st.targetPx - st.px) * Math.min(1, dt * 14);
        st.py += (st.targetPy - st.py) * Math.min(1, dt * 14);
        st.hyp += (st.targetHyp - st.hyp) * Math.min(1, dt * 14);

        applyCardVars(st);

        if (
          st.dragging ||
          st.pullSpring ||
          Math.abs(tx - st.x) > thresh ||
          Math.abs(ty - st.y) > thresh ||
          Math.abs(tz - st.z) > thresh ||
          Math.abs(trx - st.rx) > 0.08 ||
          Math.abs(try_ - st.ry) > 0.08 ||
          Math.abs(st.vx) > 0.25 ||
          Math.abs(st.vy) > 0.25 ||
          Math.abs(st.vry) > 0.25 ||
          Math.abs(st.vrz) > 0.25
        ) {
          moving = true;
        }
      }

      if (moving) rafId = requestAnimationFrame(stepLoop);
    }

    function ensureLoop() {
      if (!rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(stepLoop);
      }
    }

    function deal(cards, dealOpts) {
      currentCards = cards.slice();
      cardStates = [];
      fanEl.innerHTML = "";
      var hasSar = currentCards.some(function (c) { return c.rarity === "sar"; });
      sceneEl.classList.add("flat");
      sceneEl.classList.toggle("has-sar-hit", hasSar);
      const lang = getLang();
      var onSarLand = dealOpts && typeof dealOpts.onSarLand === "function" ? dealOpts.onSarLand : null;
      var nonSarOrder = 0;
      var sarOrder = 0;

      currentCards.forEach((card, idx) => {
        const isSar = card.rarity === "sar";
        const el = document.createElement("div");
        el.className = `card ${card.rarity}`;
        el.tabIndex = 0;
        el.setAttribute("role", "button");
        el.setAttribute("aria-label", `${lang === "en" && card.nameEn ? card.nameEn : card.name} (${card.badge || card.rarity})`);
        el.innerHTML = buildCardHtml(card, lang);

        const pose = computeSlotPose(idx, currentCards.length, card, hasSar);
        const st = {
          card,
          el,
          idx,
          pose,
          hovered: false,
          x: 0,
          y: isSar ? pose.y - 30 : 26,
          z: isSar ? 110 : -60,
          rx: isSar ? -20 : -14,
          ry: 0,
          rz: 0,
          s: isSar ? pose.s * 1.32 : pose.s * 0.48,
          vx: 0, vy: 0, vz: 0, vrx: 0, vry: 0, vrz: 0, vs: 0,
          px: 50, py: 50, hyp: 0,
          targetPx: 50, targetPy: 50, targetHyp: 0,
          targetRx: 0, targetRy: 0,
          dragging: false, dragDx: 0, dragDy: 0,
          pullX: 0, pullY: 0, targetPullX: 0, targetPullY: 0,
          vPullX: 0, vPullY: 0, pullLift: 0, vPullLift: 0, targetPullLift: 0, pullSpring: false,
        };
        el.style.setProperty("--edge", card.edgeColor || "#14182a");
        el.style.setProperty("--frame", card.frameGrad || "linear-gradient(165deg,#f6f4ed,#e9e4d7)");
        el.style.setProperty("--text", card.textColor || "#1b1a17");
        if (card.accentLine) el.style.setProperty("--accent-line", card.accentLine);
        applyCardVars(st);
        fanEl.appendChild(el);
        cardStates.push(st);

        let cardRect = null;
        let downX = 0, downY = 0;
        let dragMoved = false;
        let suppressClickUntil = 0;

        el.addEventListener("pointerenter", () => {
          cardRect = el.getBoundingClientRect();
          st.hovered = true;
          el.classList.add("hovered");
          HoloPack.audio.playHover(card.rarity);
          ensureLoop();
        });

        el.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          e.preventDefault();
          cardRect = el.getBoundingClientRect();
          try { el.setPointerCapture(e.pointerId); } catch {}
          st.dragging = true;
          st.hovered = true;
          st.pullSpring = true;
          dragMoved = false;
          downX = e.clientX;
          downY = e.clientY;
          st.dragDx = 0;
          st.dragDy = 0;
          st.targetPullLift = 1;
          el.classList.add("hovered", "dragging", "pulling", "pull-spring");
          HoloPack.audio.playHover(card.rarity);
          ensureLoop();
        });

        el.addEventListener("pointermove", (e) => {
          if (st.dragging) {
            const dx = e.clientX - downX;
            const dy = e.clientY - downY;
            if (Math.hypot(dx, dy) > 7) dragMoved = true;
            st.dragDx = dx;
            st.dragDy = dy;
            st.targetPullX = Math.tanh(dx / 115) * 1.15;
            st.targetPullY = Math.tanh(dy / 115) * 1.15;
            st.targetPullLift = 1;
            const nx = clampNum(dx / 140, -1, 1);
            const ny = clampNum(dy / 140, -1, 1);
            st.targetPx = 50 + nx * 46;
            st.targetPy = 50 + ny * 46;
            st.targetHyp = 1;
            ensureLoop();
            return;
          }
          const rect = cardRect && cardRect.width ? cardRect : (cardRect = el.getBoundingClientRect());
          const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
          const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));
          st.hovered = true;
          st.targetRy = nx * 18;
          st.targetRx = -ny * 15;
          st.targetPx = 50 + nx * 46;
          st.targetPy = 50 + ny * 46;
          st.targetHyp = Math.min(1, Math.hypot(nx, ny));
          ensureLoop();
        });

        function endCardDrag(e) {
          if (!st.dragging) return;
          try { if (e && e.pointerId !== undefined) el.releasePointerCapture(e.pointerId); } catch {}
          st.dragging = false;
          el.classList.remove("dragging", "pulling");
          st.dragDx = 0;
          st.dragDy = 0;
          st.targetPullX = 0;
          st.targetPullY = 0;
          st.targetPullLift = 0;
          if (dragMoved) suppressClickUntil = Date.now() + 280;
          ensureLoop();
        }
        el.addEventListener("pointerup", endCardDrag);
        el.addEventListener("pointercancel", endCardDrag);

        el.addEventListener("pointerleave", () => {
          if (st.dragging) return;
          st.hovered = false;
          el.classList.remove("hovered");
          st.targetRx = 0;
          st.targetRy = 0;
          st.targetPx = 50;
          st.targetPy = 50;
          st.targetHyp = 0;
          ensureLoop();
        });

        el.addEventListener("click", () => {
          if (Date.now() < suppressClickUntil) return;
          openInspector(idx);
        });
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openInspector(idx);
          }
        });

        const delayMs = isSar ? (330 + sarOrder * 110) : (nonSarOrder * 65);
        if (isSar) sarOrder++; else nonSarOrder++;

        setTimeout(function () {
          el.classList.add("out");
          if (isSar) {
            el.classList.add("sar-arrive");
            if (typeof HoloPack.audio.playSarFanfare === "function") {
              HoloPack.audio.playSarFanfare();
            } else {
              HoloPack.audio.playCardDeal(idx, card.rarity);
            }
            if (typeof HoloPack.haptic === "function") {
              HoloPack.haptic("heavy");
              setTimeout(function () { HoloPack.haptic("medium"); }, 170);
            }
            if (onSarLand) onSarLand(card, el, idx);
          } else {
            HoloPack.audio.playCardDeal(idx, card.rarity);
            if (card.rarity === "gold" && typeof HoloPack.haptic === "function") {
              HoloPack.haptic("light");
            }
          }
          ensureLoop();
        }, delayMs);
      });

      let spreadGyroUnsub = null;
      let spreadGyroTimer = 0;

      function stopSpreadGyro() {
        if (spreadGyroTimer) {
          clearTimeout(spreadGyroTimer);
          spreadGyroTimer = 0;
        }
        if (spreadGyroUnsub) {
          spreadGyroUnsub();
          spreadGyroUnsub = null;
        }
      }

      if (HoloPack.gyro && typeof HoloPack.gyro.isSupported === "function" && HoloPack.gyro.isSupported()) {
        spreadGyroTimer = setTimeout(function () {
          spreadGyroTimer = 0;
          if (!cardStates.length) return;
          var heroSt = null;
          for (var si = 0; si < cardStates.length; si++) {
            if (cardStates[si].card && cardStates[si].card.rarity === "sar") {
              heroSt = cardStates[si];
              break;
            }
          }
          if (!heroSt) heroSt = cardStates[2] || cardStates[0];
          if (!heroSt) return;
          HoloPack.gyro.reset();
          spreadGyroUnsub = HoloPack.gyro.subscribe(function (g) {
            if (!heroSt || modalBackdrop.classList.contains("open")) return;
            for (var hj = 0; hj < cardStates.length; hj++) {
              if (cardStates[hj].hovered) return;
            }
            var mag = Math.hypot(g.nx, g.ny);
            if (mag < 0.035) {
              heroSt.gyroRx = 0;
              heroSt.gyroRy = 0;
              heroSt.targetPx = 50;
              heroSt.targetPy = 50;
              heroSt.targetHyp = 0;
            } else {
              heroSt.gyroRy = g.nx * 16;
              heroSt.gyroRx = -g.ny * 12;
              heroSt.targetPx = 50 + g.nx * 40;
              heroSt.targetPy = 50 + g.ny * 40;
              heroSt.targetHyp = Math.min(0.90, mag);
            }
            ensureLoop();
          });
        }, 580);
      }

      ensureLoop();
      ctx.stopSpreadGyro = stopSpreadGyro;
    }

    var ctx = { stopSpreadGyro: null };

    function clear() {
      if (ctx.stopSpreadGyro) { ctx.stopSpreadGyro(); ctx.stopSpreadGyro = null; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      currentCards = [];
      cardStates = [];
      fanEl.innerHTML = "";
      sceneEl.classList.remove("flat", "has-sar-hit");
    }

    function refreshLayout() {
      var hasSar = currentCards.some(function (c) { return c.rarity === "sar"; });
      cardStates.forEach((st, idx) => {
        st.pose = computeSlotPose(idx, cardStates.length, st.card, hasSar);
      });
      ensureLoop();
    }

    function refreshLabels() {
      const lang = getLang();
      cardStates.forEach((st) => {
        const title = lang === "en" && st.card.nameEn ? st.card.nameEn : st.card.name;
        const plate = st.el.querySelector(".common-plate, .rare-title, .gold-plate");
        if (plate) plate.textContent = title;
        const sarTitleEl = st.el.querySelector(".sar-footer-title");
        if (sarTitleEl) sarTitleEl.textContent = title;
        const sarSubEl = st.el.querySelector(".sar-footer-sub");
        if (sarSubEl) {
          sarSubEl.textContent = st.card.kind === "holo_html"
            ? (lang === "zh" ? "✦ 3D 流麻 · 点击精赏" : "✦ 3D Live · Tap")
            : (lang === "zh" ? "✦ 3D 典藏 · 点击精赏" : "✦ 3D Memorial · Tap");
        }
      });
    }

    let stageTiltCleanup = null;
    let inspectUseIframe = true;

    function openInspector(idx) {
      if (idx < 0 || idx >= currentCards.length) return;
      inspectIdx = idx;
      inspectUseIframe = true;
      renderInspectorBody();
    }

    function renderInspectorBody() {
      const idx = inspectIdx;
      const card = currentCards[idx];
      if (!card) return;
      const lang = getLang();
      const title = lang === "en" && card.nameEn ? card.nameEn : card.name;

      inspectChip.textContent = rarityDisplayLabel(card, lang);
      inspectTitle.textContent = title;
      inspectNo.textContent = card.no || "";
      btnPrev.style.display = currentCards.length > 1 ? "" : "none";
      btnNext.style.display = currentCards.length > 1 ? "" : "none";

      if (stageTiltCleanup) { stageTiltCleanup(); stageTiltCleanup = null; }
      inspectBody.innerHTML = "";
      inspectBody.classList.remove("bg-obsidian", "bg-gallery");

      var craftBar = document.getElementById("inspectCraftBar");
      var btnMode = document.getElementById("btnInspectMode");
      var canIframe = !global.__XHS_MINITOOL__ && card.kind === "holo_html" && (card._blobUrl || card.htmlUrl);
      var canPullOut = Boolean(card.layers && (card.layers.mid || card.layers.fg));

      if (btnMode) {
        if (canIframe && canPullOut) {
          btnMode.style.display = "";
          btnMode.textContent = inspectUseIframe
            ? (lang === "en" ? "Pull-Out 3D" : "拉出把玩")
            : (lang === "en" ? "Craft Studio" : "原版工坊");
          btnMode.onclick = function () {
            inspectUseIframe = !inspectUseIframe;
            renderInspectorBody();
          };
        } else {
          btnMode.style.display = "none";
          btnMode.onclick = null;
        }
      }

      if (canIframe && inspectUseIframe) {
        if (craftBar) craftBar.style.display = "none";
        var iframe = document.createElement("iframe");
        iframe.className = "inspect-iframe";
        iframe.title = title;
        iframe.src = card._blobUrl || card.htmlUrl;
        inspectBody.appendChild(iframe);
      } else {
        var glCtrl = null;
        if (card.layers && card.layers.map && card.layers.spec && HoloPack.sarWebGL && typeof HoloPack.sarWebGL.mount === "function") {
          glCtrl = HoloPack.sarWebGL.mount(inspectBody, card);
        }

        if (glCtrl) {
          if (craftBar) {
            craftBar.style.display = "flex";
            var chips = craftBar.querySelectorAll(".craft-chip");
            for (var ci = 0; ci < chips.length; ci++) {
              chips[ci].classList.toggle("active", chips[ci].getAttribute("data-craft") === "prism");
              chips[ci].onclick = (function (btn) {
                return function () {
                  var mode = btn.getAttribute("data-craft");
                  glCtrl.setCraft(mode);
                  for (var j = 0; j < chips.length; j++) {
                    chips[j].classList.toggle("active", chips[j] === btn);
                  }
                };
              })(chips[ci]);
            }
            var bgChips = craftBar.querySelectorAll(".bg-chip");
            for (var bi = 0; bi < bgChips.length; bi++) {
              bgChips[bi].classList.toggle("active", bgChips[bi].getAttribute("data-bg") === "0");
              bgChips[bi].onclick = (function (btn) {
                return function () {
                  var bgVal = Number(btn.getAttribute("data-bg")) || 0;
                  glCtrl.setBgMode(bgVal);
                  inspectBody.classList.toggle("bg-obsidian", bgVal === 1);
                  inspectBody.classList.toggle("bg-gallery", bgVal === 2);
                  for (var j = 0; j < bgChips.length; j++) {
                    bgChips[j].classList.toggle("active", bgChips[j] === btn);
                  }
                };
              })(bgChips[bi]);
            }
          }
          stageTiltCleanup = function () {
            glCtrl.destroy();
          };
        } else {
          if (craftBar) craftBar.style.display = "flex";
          var stage = document.createElement("div");
          stage.className = "inspect-card-stage";
          var cardEl = document.createElement("div");
          cardEl.className = "card " + card.rarity + " out hovered";
          cardEl.style.setProperty("--edge", card.edgeColor || "#14182a");
          cardEl.style.setProperty("--frame", card.frameGrad || "linear-gradient(165deg,#f6f4ed,#e9e4d7)");
          cardEl.style.setProperty("--text", card.textColor || "#1b1a17");
          if (card.accentLine) cardEl.style.setProperty("--accent-line", card.accentLine);
          cardEl.innerHTML = buildCardHtml(card, lang);
          stage.appendChild(cardEl);
          inspectBody.appendChild(stage);

          if (craftBar) {
            var cssChips = craftBar.querySelectorAll(".craft-chip");
            for (var cci = 0; cci < cssChips.length; cci++) {
              cssChips[cci].classList.toggle("active", cssChips[cci].getAttribute("data-craft") === "prism");
              cssChips[cci].onclick = (function (btn) {
                return function () {
                  var mode = btn.getAttribute("data-craft");
                  cardEl.setAttribute("data-craft", mode);
                  for (var j = 0; j < cssChips.length; j++) {
                    cssChips[j].classList.toggle("active", cssChips[j] === btn);
                  }
                };
              })(cssChips[cci]);
            }
            var cssBgChips = craftBar.querySelectorAll(".bg-chip");
            for (var cbi = 0; cbi < cssBgChips.length; cbi++) {
              cssBgChips[cbi].classList.toggle("active", cssBgChips[cbi].getAttribute("data-bg") === "0");
              cssBgChips[cbi].onclick = (function (btn) {
                return function () {
                  var bgVal = Number(btn.getAttribute("data-bg")) || 0;
                  inspectBody.classList.toggle("bg-obsidian", bgVal === 1);
                  inspectBody.classList.toggle("bg-gallery", bgVal === 2);
                  for (var j = 0; j < cssBgChips.length; j++) {
                    cssBgChips[j].classList.toggle("active", cssBgChips[j] === btn);
                  }
                };
              })(cssBgChips[cbi]);
            }
          }

          let curRx = 0, vRx = 0, tRx = 0;
          let curRy = 0, vRy = 0, tRy = 0;
          let curSc = 1, vSc = 0, tSc = 1;
          let curPx = 0, vPx = 0, tPx = 0;
          let curPy = 0, vPy = 0, tPy = 0;
          let sRaf = 0, sLastTs = performance.now();
          let dragging = false, downX = 0, downY = 0, downTs = 0, moved = false, lastTouchTs = 0, tapPulseTimer = 0;
          let cachedInspectRect = inspectBody.getBoundingClientRect();
          function refreshInspectRect() { cachedInspectRect = inspectBody.getBoundingClientRect(); }
          function animStage(now) {
            sRaf = 0;
            const dt = Math.min(0.038, Math.max(0.004, ((now || performance.now()) - sLastTs) / 1000));
            sLastTs = now || performance.now();
            vRx += ((tRx - curRx) * 200 - vRx * 17) * dt;
            vRy += ((tRy - curRy) * 200 - vRy * 17) * dt;
            vSc += ((tSc - curSc) * 210 - vSc * 17) * dt;
            vPx += ((tPx - curPx) * 210 - vPx * 16) * dt;
            vPy += ((tPy - curPy) * 210 - vPy * 16) * dt;
            curRx += vRx * dt;
            curRy += vRy * dt;
            curSc += vSc * dt;
            curPx += vPx * dt;
            curPy += vPy * dt;
            cardEl.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) scale(${curSc.toFixed(3)})`;
            cardEl.style.setProperty("--sx", (curRy * 0.5).toFixed(2));
            cardEl.style.setProperty("--sy", (-curRx * 0.5).toFixed(2));
            cardEl.style.setProperty("--pull-x", curPx.toFixed(3));
            cardEl.style.setProperty("--pull-y", curPy.toFixed(3));
            if (
              Math.abs(tRx - curRx) > 0.05 || Math.abs(tRy - curRy) > 0.05 ||
              Math.abs(vRx) > 0.2 || Math.abs(vRy) > 0.2 ||
              Math.abs(tSc - curSc) > 0.002 || Math.abs(vSc) > 0.01 ||
              Math.abs(tPx - curPx) > 0.01 || Math.abs(tPy - curPy) > 0.01
            ) {
              sRaf = requestAnimationFrame(animStage);
            }
          }
          function ensureStageLoop() {
            if (!sRaf) {
              sLastTs = performance.now();
              sRaf = requestAnimationFrame(animStage);
            }
          }
          function onDown(e) {
            refreshInspectRect();
            dragging = true;
            downX = e.clientX;
            downY = e.clientY;
            downTs = Date.now();
            moved = false;
            lastTouchTs = downTs;
            cardEl.classList.add("pulling");
            tSc = 1.045;
            if (typeof HoloPack.haptic === "function") HoloPack.haptic("light");
            onMove(e);
          }
          function onMove(e) {
            if (!dragging && e.pointerType === "touch") return;
            const r = cachedInspectRect && cachedInspectRect.width ? cachedInspectRect : inspectBody.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1));
            if (dragging && Math.hypot(e.clientX - downX, e.clientY - downY) > 7) moved = true;
            tRy = nx * 28;
            tRx = -ny * 20;
            if (dragging) {
              tPx = nx;
              tPy = ny;
              tSc = 1.045;
            } else {
              tPx = nx * 0.35;
              tPy = ny * 0.35;
              tSc = 1.015;
            }
            lastTouchTs = Date.now();
            cardEl.style.setProperty("--px", (50 + nx * 45).toFixed(1));
            cardEl.style.setProperty("--py", (50 + ny * 45).toFixed(1));
            cardEl.style.setProperty("--hyp", Math.min(1, Math.hypot(nx, ny)).toFixed(3));
            ensureStageLoop();
          }
          function onUp() {
            if (!dragging) return;
            const elapsed = Date.now() - downTs;
            dragging = false;
            lastTouchTs = Date.now();
            if (!moved && elapsed < 280) {
              vSc += 0.45;
              if (tapPulseTimer) clearTimeout(tapPulseTimer);
              tapPulseTimer = setTimeout(() => { cardEl.classList.remove("pulling"); }, 220);
            } else {
              cardEl.classList.remove("pulling");
            }
            tRx = 0; tRy = 0; tSc = 1; tPx = 0; tPy = 0;
            ensureStageLoop();
          }
          function onLeave() {
            dragging = false;
            cardEl.classList.remove("pulling");
            tRx = 0; tRy = 0; tSc = 1; tPx = 0; tPy = 0;
            cardEl.style.setProperty("--px", "50");
            cardEl.style.setProperty("--py", "50");
            cardEl.style.setProperty("--hyp", "0");
            ensureStageLoop();
          }
          inspectBody.addEventListener("pointerenter", refreshInspectRect);
          inspectBody.addEventListener("pointerdown", onDown);
          inspectBody.addEventListener("pointermove", onMove);
          inspectBody.addEventListener("pointerleave", onLeave);
          global.addEventListener("pointerup", onUp);
          global.addEventListener("pointercancel", onUp);

          let stageGyroUnsub = null;
          if (HoloPack.gyro && typeof HoloPack.gyro.subscribe === "function") {
            HoloPack.gyro.reset();
            stageGyroUnsub = HoloPack.gyro.subscribe(function (g) {
              if (dragging || (Date.now() - lastTouchTs < 750)) return;
              tRy = g.nx * 24;
              tRx = -g.ny * 18;
              tPx = g.nx * 0.45;
              tPy = g.ny * 0.35;
              cardEl.style.setProperty("--px", (50 + g.nx * 44).toFixed(1));
              cardEl.style.setProperty("--py", (50 + g.ny * 44).toFixed(1));
              cardEl.style.setProperty("--hyp", Math.min(1, Math.hypot(g.nx, g.ny)).toFixed(3));
              ensureStageLoop();
            });
          }

          stageTiltCleanup = () => {
            if (tapPulseTimer) clearTimeout(tapPulseTimer);
            if (stageGyroUnsub) { stageGyroUnsub(); stageGyroUnsub = null; }
            inspectBody.removeEventListener("pointerenter", refreshInspectRect);
            inspectBody.removeEventListener("pointerdown", onDown);
            inspectBody.removeEventListener("pointermove", onMove);
            inspectBody.removeEventListener("pointerleave", onLeave);
            global.removeEventListener("pointerup", onUp);
            global.removeEventListener("pointercancel", onUp);
            if (sRaf) cancelAnimationFrame(sRaf);
          };
        }
      }

      modalBackdrop.classList.add("open");
    }

    function openSingleCard(card) {
      currentCards = [card];
      openInspector(0);
    }

    function closeInspector() {
      modalBackdrop.classList.remove("open");
      if (stageTiltCleanup) { stageTiltCleanup(); stageTiltCleanup = null; }
      const ifr = inspectBody.querySelector("iframe");
      if (ifr) ifr.src = "about:blank";
      setTimeout(() => {
        if (!modalBackdrop.classList.contains("open")) inspectBody.innerHTML = "";
      }, 220);
    }

    btnPrev.addEventListener("click", () => {
      if (currentCards.length > 1) openInspector((inspectIdx - 1 + currentCards.length) % currentCards.length);
    });
    btnNext.addEventListener("click", () => {
      if (currentCards.length > 1) openInspector((inspectIdx + 1) % currentCards.length);
    });
    btnClose.addEventListener("click", closeInspector);
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeInspector();
    });
    global.addEventListener("keydown", (e) => {
      if (!modalBackdrop.classList.contains("open")) return;
      if (e.key === "Escape") closeInspector();
      if (e.key === "ArrowLeft" && currentCards.length > 1) btnPrev.click();
      if (e.key === "ArrowRight" && currentCards.length > 1) btnNext.click();
    });
    global.addEventListener("resize", refreshLayout);

    return {
      deal,
      clear,
      refreshLayout,
      refreshLabels,
      openInspector,
      openSingleCard,
      closeInspector,
      rarityRank,
      getCardCount: () => currentCards.length,
      isModalOpen: () => modalBackdrop.classList.contains("open"),
    };
  }

  HoloPack.cards = { createFanController, rarityRank, rarityDisplayLabel };
})(window);
