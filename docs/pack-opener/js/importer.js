/* In-browser .html & .webp/.png/.jpg importer + IndexedDB persistence. */
(function (global) {
  "use strict";

  const HoloPack = (global.HoloPack = global.HoloPack || {});

  const DB_NAME = "holo_pack_opener_db";
  const DB_VER = 1;
  const STORE_NAME = "custom_cards";

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGetAll() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function idbPut(record) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function idbDelete(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function isAnimatedWebp(bytes) {
    if (bytes.length < 24) return false;
    // Look for 'ANIM' or 'ANMF' chunk header inside first 512 bytes
    const limit = Math.min(bytes.length - 4, 512);
    for (let i = 12; i < limit; i++) {
      if (
        bytes[i] === 0x41 &&
        bytes[i + 1] === 0x4e &&
        bytes[i + 2] === 0x49 &&
        bytes[i + 3] === 0x4d
      ) {
        return true;
      }
    }
    return false;
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error("Image decode failed"));
      im.src = src;
    });
  }

  async function compositeHtmlThumb(assets) {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0e121e";
    ctx.fillRect(0, 0, 480, 640);

    const layers = [assets.bg, assets.mid, assets.fg].filter(Boolean);
    for (const uri of layers) {
      try {
        const im = await loadImg(uri);
        ctx.drawImage(im, 0, 0, 480, 640);
      } catch {}
    }
    return canvas.toDataURL("image/webp", 0.9);
  }

  async function makeCoverThumbFromBlob(blob) {
    const url = URL.createObjectURL(blob);
    try {
      const im = await loadImg(url);
      const iw = im.naturalWidth || 480;
      const ih = im.naturalHeight || 640;

      // Detect opaque alpha bounding box so transparent WebP cards crop tightly without outer margin
      const probe = document.createElement("canvas");
      probe.width = iw;
      probe.height = ih;
      const pctx = probe.getContext("2d");
      pctx.drawImage(im, 0, 0, iw, ih);
      const data = pctx.getImageData(0, 0, iw, ih).data;
      let minX = iw, minY = ih, maxX = -1, maxY = -1;
      for (let y = 0; y < ih; y += 2) {
        const row = y * iw * 4;
        for (let x = 0; x < iw; x += 2) {
          if (data[row + x * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) {
        minX = 0; minY = 0; maxX = iw - 1; maxY = ih - 1;
      }

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      const targetRatio = 3 / 4;
      const curRatio = bw / bh;
      let sx = minX, sy = minY, sw = bw, sh = bh;
      if (curRatio > targetRatio) {
        sw = bh * targetRatio;
        sx = minX + (bw - sw) * 0.5;
      } else if (curRatio < targetRatio) {
        sh = bw / targetRatio;
        sy = minY + (bh - sh) * 0.5;
      }

      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 640;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(probe, sx, sy, sw, sh, 0, 0, 480, 640);
      return canvas.toDataURL("image/webp", 0.9);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function extractJsonLiteral(text, varName) {
    const re = new RegExp(`const\\s+${varName}\\s*=\\s*(\\{[\\s\\S]*?\\});`);
    const m = text.match(re);
    if (!m) return null;
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  }

  function hydrateRecord(rec) {
    const out = Object.assign({}, rec, { custom: true });
    if (rec.htmlText) {
      out._blobUrl = URL.createObjectURL(new Blob([rec.htmlText], { type: "text/html" }));
    }
    if (rec.mediaBlob) {
      out.mediaUrl = URL.createObjectURL(rec.mediaBlob);
    }
    return out;
  }

  async function loadAllCustomCards() {
    const raw = await idbGetAll();
    const kept = [];
    for (const rec of raw) {
      if (rec && rec.kind === "image_card" && /^(bg|mid|fg|map|spec)$/i.test(String(rec.name || "").trim())) {
        try { await idbDelete(rec.id); } catch {}
        continue;
      }
      kept.push(hydrateRecord(rec));
    }
    return kept;
  }

  const HOLO_PATTERN_IDS = { starburst: 0, prism_grid: 1, cosmos_waves: 2, cracked_ice: 3, diagonal_foil: 4, diamond_lattice: 5 };
  const MATERIAL_PRESET_IDS = { sar_quicksand: 0, acrylic_brick: 1, cracked_ice: 2, etched_foil: 3, matte_spot_uv: 4, clean_tcg: 5 };
  const LIGHTING_PRESET_IDS = { gallery_neutral: 0, dramatic_rim: 1, golden_hour: 2, moonlit_prism: 3, soft_pastel: 4 };

  async function renderLayerDataUrl(uri, w, h, fillBg, q) {
    if (!uri) return null;
    try {
      const im = await loadImg(uri);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (fillBg) {
        ctx.fillStyle = fillBg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(im, 0, 0, w, h);
      return c.toDataURL("image/webp", q);
    } catch {
      return null;
    }
  }

  async function buildHtmlLayersAndShader(assets, meta) {
    const [bg, mid, fg] = await Promise.all([
      renderLayerDataUrl(assets.bg, 480, 640, "#0e121e", 0.84),
      renderLayerDataUrl(assets.mid, 480, 640, null, 0.84),
      renderLayerDataUrl(assets.fg, 480, 640, null, 0.86),
    ]);
    if (!bg && !mid && !fg) return {};

    const layers = { bg: bg || undefined, mid: mid || undefined, fg: fg || undefined };
    const breakoutEnabled = Boolean(meta && meta.breakout && meta.breakout.enabled);

    if (assets.depthNorm && assets.aux && bg && mid && fg) {
      try {
        const mw = 240, mh = 320;
        const readRgba = async (uri) => {
          if (!uri) return null;
          const im = await loadImg(uri);
          const c = document.createElement("canvas");
          c.width = mw;
          c.height = mh;
          const ctx = c.getContext("2d");
          ctx.drawImage(im, 0, 0, mw, mh);
          return ctx.getImageData(0, 0, mw, mh).data;
        };
        const [dn, ax, pm, fb] = await Promise.all([
          readRgba(assets.depthNorm),
          readRgba(assets.aux),
          breakoutEnabled ? readRgba(assets.propMask) : Promise.resolve(null),
          readRgba(assets.fgBevel),
        ]);
        if (dn && ax) {
          const packCanvas = document.createElement("canvas");
          packCanvas.width = mw;
          packCanvas.height = mh;
          const pctx = packCanvas.getContext("2d");
          const mapImg = pctx.createImageData(mw, mh);
          const specImg = pctx.createImageData(mw, mh);
          const len = mw * mh * 4;
          for (let i = 0; i < len; i += 4) {
            mapImg.data[i] = dn[i];
            mapImg.data[i + 1] = pm ? pm[i + 1] : 0;
            mapImg.data[i + 2] = ax[i];
            mapImg.data[i + 3] = ax[i + 3];
            specImg.data[i] = fb ? fb[i] : 128;
            specImg.data[i + 1] = fb ? fb[i + 1] : 128;
            specImg.data[i + 2] = fb ? fb[i + 2] : 128;
            specImg.data[i + 3] = ax[i + 1];
          }
          pctx.putImageData(mapImg, 0, 0);
          layers.map = packCanvas.toDataURL("image/webp", 0.84);
          pctx.putImageData(specImg, 0, 0);
          layers.spec = packCanvas.toDataURL("image/webp", 0.80);
        }
      } catch {}
    }

    const pal = (meta && meta.palette) || {};
    const studioRgb = (meta && meta.studio_color_rgb) || [16, 20, 32];
    const seqs = Array.isArray(pal.sequins) && pal.sequins.length
      ? pal.sequins.slice(0, 4)
      : [[1.0, 0.85, 0.48], [0.55, 0.90, 1.0], [0.95, 0.95, 1.0], [0.82, 0.70, 1.0]];
    while (seqs.length < 4) seqs.push(seqs[seqs.length - 1]);
    const motifRaw = (meta && meta.motion_motif) || {};
    const propRaw = (meta && meta.prop_fx) || {};

    return {
      layers,
      shader: {
        breakout: breakoutEnabled,
        holoPattern: HOLO_PATTERN_IDS[meta && meta.holo_pattern] ?? 0,
        materialPreset: MATERIAL_PRESET_IDS[meta && meta.material_preset] ?? 0,
        lightingPreset: LIGHTING_PRESET_IDS[meta && meta.lighting_preset] ?? 0,
        studioCol: [studioRgb[0] / 255, studioRgb[1] / 255, studioRgb[2] / 255],
        astroCenter: (meta && meta.astrolabe_center) || [0.5, 0.42],
        faceBox: (meta && meta.face_box) || [0.34, 0.12, 0.66, 0.38],
        edgeBase: pal.edge_base || [0.52, 0.42, 0.28],
        edgeSpec: pal.edge_spec || [1.0, 0.90, 0.72],
        metalTint: pal.metal_tint || [1.0, 0.86, 0.62],
        aura: pal.aura || [0.55, 0.75, 0.95],
        sand1: pal.sand1 || [1.0, 0.85, 0.48],
        sand2: pal.sand2 || [0.55, 0.90, 1.0],
        sequins: seqs,
        glints: ((meta && meta.glints) || []).slice(0, 15),
        motif: {
          kind: typeof motifRaw.kind_id === "number" ? motifRaw.kind_id : -1,
          col1: motifRaw.color1 || pal.part1 || pal.sand1 || [1.0, 0.85, 0.48],
          col2: motifRaw.color2 || pal.part2 || pal.sand2 || [0.55, 0.90, 1.0],
        },
        prop: {
          enabled: Boolean(propRaw.enabled),
          tip: propRaw.tip_uv || [0.5, 0.25],
          tint: propRaw.tint || pal.edge_spec || [1.0, 0.92, 0.78],
          gain: typeof propRaw.gain === "number" ? propRaw.gain : 0.9,
        },
      },
    };
  }

  async function buildCardRecordFromHtml(htmlText, nameHint, uid) {
    const meta = extractJsonLiteral(htmlText, "META");
    const assets = extractJsonLiteral(htmlText, "ASSETS");
    if (!meta || !assets) {
      throw new Error(`无法识别的 HTML（缺少 META / ASSETS）: ${nameHint}`);
    }
    const [thumbDataUrl, packed] = await Promise.all([
      compositeHtmlThumb(assets),
      buildHtmlLayersAndShader(assets, meta),
    ]);
    const badgeRaw = String(meta.badge || "SAR").split("/")[0].trim() || "SAR";
    return {
      id: uid,
      kind: "holo_html",
      name: meta.title || nameHint.replace(/\.html?$/i, ""),
      nameEn: meta.titleEn || meta.title || nameHint.replace(/\.html?$/i, ""),
      type: "HOLO 3D",
      rarity: "sar",
      badge: badgeRaw,
      series: "Custom",
      thumb: thumbDataUrl,
      layers: packed.layers || null,
      shader: packed.shader || null,
      htmlText,
      createdAt: Date.now(),
    };
  }

  async function importFile(file) {
    const lower = file.name.toLowerCase();
    const uid = "usr_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);

    if (lower.endsWith(".html") || lower.endsWith(".htm")) {
      const htmlText = await file.text();
      const rec = await buildCardRecordFromHtml(htmlText, file.name, uid);
      await idbPut(rec);
      return hydrateRecord(rec);
    }

    if (/\.(webp|png|jpe?g)$/i.test(lower)) {
      const buf = new Uint8Array(await file.arrayBuffer());
      const animated = lower.endsWith(".webp") && isAnimatedWebp(buf);
      const blob = new Blob([buf], { type: file.type || (lower.endsWith(".webp") ? "image/webp" : "image/png") });
      const thumbDataUrl = await makeCoverThumbFromBlob(blob);
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      const rec = {
        id: uid,
        kind: animated ? "webp_anim" : "image_card",
        name: cleanName,
        nameEn: cleanName,
        type: animated ? "ANIMATED" : "ART",
        rarity: "sar",
        badge: animated ? "UR" : "SAR",
        series: "Custom",
        thumb: thumbDataUrl,
        mediaBlob: blob,
        createdAt: Date.now(),
      };
      await idbPut(rec);
      return hydrateRecord(rec);
    }

    throw new Error(`不支持的文件格式: ${file.name}`);
  }

  async function updateCustomCard(id, patch) {
    const all = await idbGetAll();
    const target = all.find((c) => c.id === id);
    if (!target) return null;
    Object.assign(target, patch);
    if (patch.name) target.nameEn = patch.name;
    await idbPut(target);
    return hydrateRecord(target);
  }

  async function importFromUrl(url, filename, customId) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
    const lower = (filename || url).toLowerCase();
    const uid = customId || ("local_" + lower.replace(/[^a-z0-9]+/g, "_").slice(0, 32));
    if (lower.endsWith(".html") || lower.endsWith(".htm")) {
      const htmlText = await res.text();
      const rec = await buildCardRecordFromHtml(htmlText, filename || "local_card.html", uid);
      return Object.assign(hydrateRecord(rec), { localServed: true });
    }
    const blob = await res.blob();
    const buf = new Uint8Array(await blob.arrayBuffer());
    const animated = lower.endsWith(".webp") && isAnimatedWebp(buf);
    const thumbDataUrl = await makeCoverThumbFromBlob(blob);
    const cleanName = (filename || "Local Card").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    const rec = {
      id: uid,
      kind: animated ? "webp_anim" : "image_card",
      name: cleanName,
      nameEn: cleanName,
      type: animated ? "ANIMATED" : "ART",
      rarity: "sar",
      badge: animated ? "UR" : "SAR",
      series: "Local",
      thumb: thumbDataUrl,
      mediaBlob: blob,
      localServed: true,
      createdAt: Date.now(),
    };
    return hydrateRecord(rec);
  }

  async function removeCustomCard(id) {
    await idbDelete(id);
  }

  HoloPack.importer = {
    loadAllCustomCards,
    importFile,
    importFromUrl,
    updateCustomCard,
    removeCustomCard,
  };
})(window);
