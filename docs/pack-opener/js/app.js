/* Main state orchestration (ES2017): Gacha pity engine, Memorial no-dup collection, drawers, i18n. */
(function (global) {
  "use strict";

  var HoloPack = (global.HoloPack = global.HoloPack || {});

  var I18N = {
    zh: {
      tearHere: "沿此撕开 ✂",
      fiveCollectible: "5 COLLECTIBLE CARDS",
      packBlurb: "每包 5 张典藏卡<br>必含保底机制与纪念防重",
      packAria: "PRISMA 全息卡包，含 5 张卡片。沿顶部拖拽可半撕开或撕到底，也可点击直接拆包。",
      hintPack: "沿顶部拖拽撕开 · 点击或按 Space 直接开包",
      hintHalfTear: "已撕开一半 · 继续向右撕或按 Space 完成开包",
      hintFan: "自由拖拽把玩卡片 · 点击或按 1–5 进入 3D 精赏 · Space / R 再拆一包",
      craftPrism: "原版流麻",
      craftStarburst: "放射星芒",
      craftCracked: "碎冰晶面",
      craftGold: "鎏金浮雕",
      bgStudio: "深邃绒黑",
      bgObsidian: "极夜曜石",
      bgGallery: "白昼展馆",
      openAnother: "再拆一包",
      openFeatured: "拆含新导入卡的包",
      collTitle: "图鉴收藏",
      gachaTitle: "抽卡机制与保底记录",
      impTitle: "导入卡片 (.html / .webp)",
      dropHeadline: "拖拽或点击选择卡片文件",
      dropSub: "支持 holo-card-3d 导出的 .html（可进入完整 WebGL2 交互）、动态 .webp 或静图 .png/.jpg",
      globalDropTitle: "松开即可导入卡片到卡池",
      globalDropSub: "自动识别 .html 全息卡与 .webp 动态卡",
      filterAll: "全部",
      filterSar: "纪念 SAR",
      filterGold: "金卡 SR",
      filterRare: "稀有",
      filterCommon: "普通",
      emptyImports: "暂未在浏览器中导入自定义卡片（内置 32 张卡已可直接抽取）。",
      delBtn: "删除",
      collTip: "图鉴",
      gachaTip: "抽卡保底与记录",
      impTip: "导入卡片",
      muteTip: "静音 / 开启音效",
      langBtn: "EN",
      memorialTitle: "纪念典藏（集齐前绝不重复）",
      allCatalogTitle: "全系列图鉴",
      pityHardReady: "下包必出纪念卡 ★",
      pityLabel: "纪念保底",
      pityComplete: "纪念已集齐",
      resetBtn: "重置抽卡存档",
      resetConfirm: "确定清空全部已收集图鉴、保底计数和开包记录吗？",
      noHistory: "尚未拆过卡包，拆开第一包后即可查看记录！",
      sarBannerTag: "纪念典藏",
      sarBannerTap: "点击 3D 精赏 ›",
      sarPityBadge: "大保底",
    },
    en: {
      tearHere: "TEAR ✂",
      fiveCollectible: "5 COLLECTIBLE CARDS",
      packBlurb: "5 collectible cards<br>Pity + Memorial knockout",
      packAria: "PRISMA card pack, 5 cards. Drag across the top to tear open or click to open.",
      hintPack: "Drag top to tear · Click or press Space to open pack",
      hintHalfTear: "Half-torn! Drag further or press Space to reveal cards",
      hintFan: "Drag cards freely to play · Click or press 1–5 to inspect · Space / R next pack",
      craftPrism: "Prism Sand",
      craftStarburst: "Starburst",
      craftCracked: "Cracked Ice",
      craftGold: "Gold Emboss",
      bgStudio: "Dark Velvet",
      bgObsidian: "Obsidian",
      bgGallery: "Gallery White",
      openAnother: "Open another pack",
      openFeatured: "Open pack with imported card",
      collTitle: "Collection",
      gachaTitle: "Gacha Rules & Pity Log",
      impTitle: "Import Cards (.html / .webp)",
      dropHeadline: "Drop or click to import card files",
      dropSub: "Auto-detects holo-card-3d .html (full live WebGL2), animated .webp, or .png/.jpg",
      globalDropTitle: "Drop to add cards to your pack pool",
      globalDropSub: "Auto-detects .html 3D cards & .webp animated cards",
      filterAll: "All",
      filterSar: "Memorial SAR",
      filterGold: "Gold SR",
      filterRare: "Rare",
      filterCommon: "Common",
      emptyImports: "No browser-imported cards yet (all 32 built-in cards are ready to pull).",
      delBtn: "Delete",
      collTip: "Collection",
      gachaTip: "Pity & Pull History",
      impTip: "Import cards",
      muteTip: "Toggle sound",
      langBtn: "中文",
      memorialTitle: "Memorial Archive (Zero Duplicates Until Complete)",
      allCatalogTitle: "Full Catalog",
      pityHardReady: "Next Pack: Memorial ★",
      pityLabel: "Memorial Pity",
      pityComplete: "Memorial Complete",
      resetBtn: "Reset Save Data",
      resetConfirm: "Reset all collected cards, pity counters, and pack history?",
      noHistory: "No packs opened yet. Tear your first pack to record pulls!",
      sarBannerTag: "MEMORIAL HIT",
      sarBannerTap: "3D View ›",
      sarPityBadge: "PITY",
    },
  };

  function resolveInitialLang() {
    try {
      if (!global.__XHS_MINITOOL__ && global.localStorage) {
        var saved = global.localStorage.getItem("holo_pack_lang");
        if (saved === "zh" || saved === "en") return saved;
      }
    } catch (e) {}
    return String(navigator.language || "zh").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }

  var curLang = resolveInitialLang();
  function T() {
    return I18N[curLang] || I18N.zh;
  }

  var catalog = global.PACK_CATALOG || { mascot: "assets/mascot/pack_prism.webp", packThemes: [], cards: [] };
  var customCards = [];

  function allCards() {
    return catalog.cards.concat(customCards);
  }

  var gacha = HoloPack.gacha.createGachaEngine(allCards);

  // DOM refs
  var sceneEl = document.getElementById("scene");
  var packEl = document.getElementById("pack");
  var groundEl = document.getElementById("ground");
  var fanEl = document.getElementById("cardsFan");
  var fxCanvas = document.getElementById("fx");
  var sarFlashEl = document.getElementById("sarFlash");
  var sarBannerEl = document.getElementById("sarBanner");
  var stageHint = document.getElementById("stageHint");
  var againWrap = document.getElementById("againWrap");
  var btnAgain = document.getElementById("btnAgain");
  var btnAgainFeatured = document.getElementById("btnAgainFeatured");

  var btnGacha = document.getElementById("btnGacha");
  var pityPillText = document.getElementById("pityPillText");
  var gachaDrawer = document.getElementById("gachaDrawer");
  var gachaDrawerBody = document.getElementById("gachaDrawerBody");
  var btnGachaClose = document.getElementById("btnGachaClose");

  var btnMute = document.getElementById("btnMute");
  var iconVolOn = document.getElementById("iconVolOn");
  var iconVolOff = document.getElementById("iconVolOff");
  var btnLang = document.getElementById("btnLang");
  var btnColl = document.getElementById("btnColl");
  var collCount = document.getElementById("collCount");
  var btnImport = document.getElementById("btnImport");

  var modalBackdrop = document.getElementById("inspectModal");
  var inspectBody = document.getElementById("inspectBody");
  var inspectChip = document.getElementById("inspectChip");
  var inspectTitle = document.getElementById("inspectTitle");
  var inspectNo = document.getElementById("inspectNo");
  var btnPrev = document.getElementById("btnInspectPrev");
  var btnNext = document.getElementById("btnInspectNext");
  var btnCloseInspect = document.getElementById("btnInspectClose");

  var collDrawer = document.getElementById("collDrawer");
  var collContent = document.getElementById("collContent");
  var collFilters = document.getElementById("collFilters");
  var btnCollClose = document.getElementById("btnCollClose");

  var impDrawer = document.getElementById("impDrawer");
  var impDropzone = document.getElementById("impDropzone");
  var impFileInput = document.getElementById("impFileInput");
  var impList = document.getElementById("impList");
  var btnImpClose = document.getElementById("btnImpClose");
  var globalDrop = document.getElementById("globalDrop");

  var pendingRoll = { cards: [], pityTag: "normal" };
  var preloadedImgs = [];
  var packThemeIdx = 0;
  var lastImportedCard = null;
  var collFilter = "all";
  var activeSarHighlight = null;

  function showSarBanner(card, idx) {
    if (!sarBannerEl || !card) return;
    activeSarHighlight = { card: card, idx: idx };
    var tr = T();
    var title = curLang === "en" && card.nameEn ? card.nameEn : card.name;
    var flagHtml = "";
    if (card._isNew) {
      flagHtml = '<span class="sar-banner-flag">NEW</span>';
    } else if (pendingRoll.pityTag === "hard_sar") {
      flagHtml = '<span class="sar-banner-flag pity">' + tr.sarPityBadge + '</span>';
    }
    sarBannerEl.innerHTML =
      '<span class="sar-banner-badge">' + (card.badge || "SAR") + '</span>' +
      '<span class="sar-banner-title">' + title + '</span>' +
      flagHtml +
      '<span class="sar-banner-cta">' + tr.sarBannerTap + '</span>';
    sarBannerEl.style.display = "inline-flex";
    sarBannerEl.onclick = function () { fanCtrl.openInspector(idx); };
    void sarBannerEl.offsetWidth;
    sarBannerEl.classList.add("show");
  }

  function hideSarBanner() {
    activeSarHighlight = null;
    if (sarBannerEl) {
      sarBannerEl.classList.remove("show");
      sarBannerEl.style.display = "none";
      sarBannerEl.onclick = null;
    }
    if (sarFlashEl) {
      sarFlashEl.classList.remove("active");
    }
  }

  var fanCtrl = HoloPack.cards.createFanController({
    fanEl: fanEl,
    sceneEl: sceneEl,
    modalBackdrop: modalBackdrop,
    inspectBody: inspectBody,
    inspectChip: inspectChip,
    inspectTitle: inspectTitle,
    inspectNo: inspectNo,
    btnPrev: btnPrev,
    btnNext: btnNext,
    btnClose: btnCloseInspect,
    getLang: function () { return curLang; },
  });

  var packCtrl = HoloPack.pack.createPackController({
    packEl: packEl,
    groundEl: groundEl,
    fxCanvas: fxCanvas,
    mascotUrl: catalog.mascot || "assets/mascot/pack_prism.webp",
    getText: T,
    onHalfTear: function () {
      stageHint.textContent = T().hintHalfTear;
      stageHint.classList.remove("hidden", "above-again");
    },
    onOpen: function () {
      gacha.commitRoll(pendingRoll);
      updateHudCounters();

      stageHint.textContent = T().hintFan;
      stageHint.classList.add("above-again");
      stageHint.classList.remove("hidden");

      var sarCount = 0;
      fanCtrl.deal(pendingRoll.cards, {
        onSarLand: function (card, cardEl, idx) {
          var rect = cardEl ? cardEl.getBoundingClientRect() : null;
          var cx = rect && rect.width ? (rect.left + rect.width * 0.5) : (global.innerWidth * 0.5);
          var cy = rect && rect.height ? (rect.top + rect.height * 0.5) : (global.innerHeight * 0.46);
          if (typeof packCtrl.celebrateMemorial === "function") {
            packCtrl.celebrateMemorial(cx, cy);
          }
          if (sarFlashEl && sarCount === 0) {
            sarFlashEl.classList.remove("active");
            void sarFlashEl.offsetWidth;
            sarFlashEl.classList.add("active");
          }
          if (sarCount === 0) {
            showSarBanner(card, idx);
          }
          sarCount += 1;
        },
      });

      var hasSarInRoll = (pendingRoll.cards || []).some(function (c) { return c.rarity === "sar"; });
      setTimeout(function () {
        againWrap.classList.add("show");
        if (btnAgainFeatured) {
          btnAgainFeatured.style.display = lastImportedCard ? "" : "none";
        }
      }, hasSarInRoll ? 700 : 420);
      setTimeout(function () {
        if (fanEl.children.length) stageHint.classList.add("hidden");
      }, 5200);
    },
  });

  function spawnNextPack(featuredCard) {
    fanCtrl.clear();
    hideSarBanner();
    againWrap.classList.remove("show");
    stageHint.textContent = T().hintPack;
    stageHint.classList.remove("above-again", "hidden");

    pendingRoll = gacha.rollPack(featuredCard || null);
    var cards = pendingRoll.cards || [];
    preloadedImgs = [];
    cards.forEach(function (c) {
      var urls = [];
      if (c.layers) {
        if (c.layers.bg) urls.push(c.layers.bg);
        if (c.layers.mid) urls.push(c.layers.mid);
        if (c.layers.fg) urls.push(c.layers.fg);
      } else {
        var src = c.mediaUrl || c.thumb || c.sprite;
        if (src) urls.push(src);
      }
      urls.forEach(function (u) {
        var im = new Image();
        im.src = u;
        if (typeof im.decode === "function") im.decode().catch(function () {});
        preloadedImgs.push(im);
      });
    });
    var hasBigHit = cards.some(function (c) { return c.rarity === "sar" || c.rarity === "gold"; });
    var hasSar = cards.some(function (c) { return c.rarity === "sar"; });
    var bigCount = cards.filter(function (c) { return c.rarity === "sar" || c.rarity === "gold"; }).length;

    var regularThemes = (catalog.packThemes || []).filter(function (t) { return !t.special; });
    var goldTheme = (catalog.packThemes || []).find(function (t) { return t.special; });
    var theme = regularThemes[packThemeIdx % Math.max(1, regularThemes.length)] || {
      key: "OBSIDIAN", seriesLabel: "VOL. 01–02", color: "#1e273b", accent: "#9ec5ff"
    };
    if ((pendingRoll.pityTag === "hard_sar" || bigCount >= 2) && goldTheme) {
      theme = goldTheme;
    } else {
      packThemeIdx += 1;
    }
    packCtrl.reset(theme, hasBigHit, hasSar);
  }

  function updateMuteUi() {
    var m = HoloPack.audio.isMuted();
    btnMute.setAttribute("aria-pressed", m ? "true" : "false");
    iconVolOn.style.display = m ? "none" : "";
    iconVolOff.style.display = m ? "" : "none";
  }

  function updateHudCounters() {
    var cards = allCards();
    var st = gacha.getState();
    var owned = 0;
    for (var i = 0; i < cards.length; i++) {
      if ((st.ownedCounts[cards[i].id] || 0) > 0) owned++;
    }
    collCount.textContent = owned + "/" + cards.length;

    if (pityPillText && btnGacha) {
      var mem = gacha.getMemorialStats();
      var tr = T();
      var hardReady = st.packsSinceSar >= (gacha.PITY_SAR_HARD - 1);
      btnGacha.classList.toggle("pity-ready", hardReady);
      if (hardReady) {
        pityPillText.textContent = tr.pityHardReady;
      } else if (mem.complete) {
        pityPillText.textContent = tr.pityComplete + " " + mem.owned + "/" + mem.total;
      } else {
        pityPillText.textContent = tr.pityLabel + " " + st.packsSinceSar + "/" + gacha.PITY_SAR_HARD;
      }
    }
  }

  function buildTile(c, st) {
    var count = st.ownedCounts[c.id] || 0;
    var owned = count > 0 || c.custom;
    var tile = document.createElement("button");
    tile.type = "button";
    var isSprite = c.kind === "sprite";
    tile.className = "coll-tile " + (isSprite ? "sprite-tile " : "") + (owned ? "" : "locked");
    if (isSprite && c.frameGrad) tile.style.background = c.frameGrad;

    var title = curLang === "en" && c.nameEn ? c.nameEn : c.name;
    var imgSrc = c.thumb || c.mediaUrl || c.sprite;
    var countTag = count > 1 ? '<span class="coll-cnt">×' + count + '</span>' : "";
    tile.innerHTML =
      '<img src="' + imgSrc + '" alt="' + title + '" loading="lazy">' +
      '<span class="coll-rar">' + (c.badge || c.rarity.toUpperCase()) + '</span>' +
      countTag +
      '<span class="coll-label">' + (owned ? title : "???") + '</span>';
    if (owned) {
      tile.addEventListener("click", function () {
        collDrawer.classList.remove("open");
        fanCtrl.openSingleCard(c);
      });
    }
    return tile;
  }

  function renderCollectionGrid() {
    var st = gacha.getState();
    var cards = allCards();
    var mem = gacha.getMemorialStats();
    var tr = T();
    collContent.innerHTML = "";

    // Show Memorial Archive highlight section when viewing All or SAR
    if (collFilter === "all" || collFilter === "sar") {
      var memTitle = document.createElement("div");
      memTitle.className = "coll-section-title";
      memTitle.textContent = tr.memorialTitle + " (" + mem.owned + "/" + mem.total + ")";
      collContent.appendChild(memTitle);

      var memGrid = document.createElement("div");
      memGrid.className = "coll-grid";
      var sars = cards.filter(function (c) { return c.rarity === "sar"; });
      for (var i = 0; i < sars.length; i++) {
        memGrid.appendChild(buildTile(sars[i], st));
      }
      collContent.appendChild(memGrid);
    }

    if (collFilter !== "sar") {
      var secTitle = document.createElement("div");
      secTitle.className = "coll-section-title";
      secTitle.textContent = tr.allCatalogTitle;
      collContent.appendChild(secTitle);

      var mainGrid = document.createElement("div");
      mainGrid.className = "coll-grid";
      var filtered = cards.filter(function (c) {
        if (collFilter === "all") return c.rarity !== "sar";
        return c.rarity === collFilter;
      });
      for (var j = 0; j < filtered.length; j++) {
        mainGrid.appendChild(buildTile(filtered[j], st));
      }
      collContent.appendChild(mainGrid);
    }
  }

  function renderGachaDrawer() {
    var st = gacha.getState();
    var mem = gacha.getMemorialStats();
    var tr = T();
    var isEn = curLang === "en";
    var srPct = Math.min(100, Math.round((st.packsSinceSr / gacha.PITY_SR_LIMIT) * 100));
    var sarPct = Math.min(100, Math.round((st.packsSinceSar / gacha.PITY_SAR_HARD) * 100));
    var memPct = mem.total ? Math.round((mem.owned / mem.total) * 100) : 0;

    var pityLabels = {
      hard_sar: isEn ? "Hard Pity" : "大保底出货",
      soft_sar: isEn ? "Soft Pity" : "概率提升",
      soft_sr: isEn ? "SR Pity" : "SR 保底",
      featured: isEn ? "Imported" : "定向包",
      normal: isEn ? "Standard" : "常规",
    };

    var histHtml = "";
    if (!st.history.length) {
      histHtml = '<p class="gacha-empty">' + tr.noHistory + '</p>';
    } else {
      for (var i = 0; i < st.history.length; i++) {
        var h = st.history[i];
        var chips = "";
        for (var j = 0; j < h.cards.length; j++) {
          var hc = h.cards[j];
          var cname = isEn && hc.nameEn ? hc.nameEn : hc.name;
          chips += '<span class="hist-chip r-' + hc.rarity + '">' + cname + (hc.isNew ? " <em>NEW</em>" : "") + '</span>';
        }
        histHtml +=
          '<div class="hist-row">' +
            '<div class="hist-head"><strong>#' + h.packNo + '</strong><span class="hist-tag">' + (pityLabels[h.pityTag] || pityLabels.normal) + '</span></div>' +
            '<div class="hist-cards">' + chips + '</div>' +
          '</div>';
      }
    }

    gachaDrawerBody.innerHTML =
      '<div class="gacha-bars">' +
        '<div class="gacha-meter">' +
          '<div class="meter-row"><span>' + (isEn ? "SR+ Small Pity (Guaranteed every 3 packs)" : "SR+ 小保底（每 3 包必出金卡 SR 或纪念卡）") + '</span><strong>' + st.packsSinceSr + ' / ' + gacha.PITY_SR_LIMIT + '</strong></div>' +
          '<div class="meter-track"><div class="meter-fill gold" style="width:' + srPct + '%"></div></div>' +
        '</div>' +
        '<div class="gacha-meter">' +
          '<div class="meter-row"><span>' + (isEn ? "Memorial Hard Pity (Guaranteed every 5 packs)" : "纪念卡大保底（每 5 包必出 3D 纪念卡）") + '</span><strong>' + st.packsSinceSar + ' / ' + gacha.PITY_SAR_HARD + '</strong></div>' +
          '<div class="meter-track"><div class="meter-fill sar" style="width:' + sarPct + '%"></div></div>' +
        '</div>' +
        '<div class="gacha-meter">' +
          '<div class="meter-row"><span>' + (isEn ? "Memorial Knockout (No duplicates until 8/8)" : "纪念卡防重进度（集齐前绝不重复）") + '</span><strong>' + mem.owned + ' / ' + mem.total + '</strong></div>' +
          '<div class="meter-track"><div class="meter-fill mem" style="width:' + memPct + '%"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="gacha-rules-box">' +
        (isEn
          ? '<div><strong>Pack Odds (5 Cards/Pack)</strong>: Slots 1–2 Common · Slot 3 72% Common / 28% Rare · Slot 4 68% Rare / 24% Gold SR / 8% Memorial · Slot 5 Hit Slot (55% Rare / 30% Gold SR / 15% Memorial; Pack 4 boosts Memorial to 42%; Pack 5 guarantees Memorial).</div>'
          : '<div><strong>每包 5 张概率与规则</strong>：1–2 号位必为普通卡；3 号位 72% 普通 / 28% 稀有；4 号位 68% 稀有 / 24% 金卡 / 8% 纪念卡；5 号保底位常规 55% 稀有 / 30% 金卡 / 15% 纪念卡，第 4 包起纪念卡概率升至 42%，第 5 包必出纪念卡。<strong>已开启总包数：' + st.totalPacks + '</strong></div>') +
      '</div>' +
      '<div class="gacha-hist-head"><strong>' + (isEn ? "Pull History (Last 30)" : "最近抽卡记录（最多 30 包）") + '</strong>' +
        '<button class="reset-save-btn" id="btnResetGacha" type="button">' + tr.resetBtn + '</button>' +
      '</div>' +
      '<div class="hist-list">' + histHtml + '</div>';

    var btnReset = document.getElementById("btnResetGacha");
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        if (!global.confirm || global.confirm(T().resetConfirm)) {
          gacha.resetState().then(function () {
            updateHudCounters();
            renderGachaDrawer();
          });
        }
      });
    }
  }

  function renderImportList() {
    if (!impList) return;
    if (!customCards.length) {
      impList.innerHTML = '<p style="margin:0;font-size:13px;color:var(--muted);text-align:center;">' + T().emptyImports + '</p>';
      return;
    }
    impList.innerHTML = "";
    customCards.forEach(function (c) {
      var row = document.createElement("div");
      row.className = "imp-item";
      row.innerHTML =
        '<img class="imp-thumb" src="' + (c.thumb || c.mediaUrl) + '" alt="">' +
        '<div class="imp-info">' +
          '<input class="imp-name-input" type="text" value="' + c.name.replace(/"/g, "&quot;") + '">' +
          '<span class="imp-sub">' + c.kind + ' · ' + c.badge + '</span>' +
        '</div>' +
        '<select class="imp-select">' +
          '<option value="sar" ' + (c.rarity === "sar" ? "selected" : "") + '>SAR / UR</option>' +
          '<option value="gold" ' + (c.rarity === "gold" ? "selected" : "") + '>Gold SR</option>' +
          '<option value="rare" ' + (c.rarity === "rare" ? "selected" : "") + '>Rare</option>' +
          '<option value="common" ' + (c.rarity === "common" ? "selected" : "") + '>Common</option>' +
        '</select>' +
        '<button class="imp-del" type="button">' + T().delBtn + '</button>';

      var nameIn = row.querySelector(".imp-name-input");
      var sel = row.querySelector(".imp-select");
      var del = row.querySelector(".imp-del");

      nameIn.addEventListener("change", function () {
        HoloPack.importer.updateCustomCard(c.id, { name: nameIn.value.trim() || c.name }).then(function (updated) {
          if (updated) {
            c.name = updated.name;
            c.nameEn = updated.nameEn;
          }
        });
      });
      sel.addEventListener("change", function () {
        var badgeMap = { sar: "SAR", gold: "SR", rare: "R", common: "C" };
        HoloPack.importer.updateCustomCard(c.id, { rarity: sel.value, badge: badgeMap[sel.value] }).then(function (updated) {
          if (updated) {
            c.rarity = updated.rarity;
            c.badge = updated.badge;
          }
        });
      });
      del.addEventListener("click", function () {
        HoloPack.importer.removeCustomCard(c.id).then(function () {
          customCards = customCards.filter(function (x) { return x.id !== c.id; });
          if (lastImportedCard && lastImportedCard.id === c.id) {
            lastImportedCard = customCards[customCards.length - 1] || null;
          }
          updateHudCounters();
          renderImportList();
        });
      });
      impList.appendChild(row);
    });
  }

  function handleFiles(fileList) {
    if (!HoloPack.importer) return Promise.resolve();
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return Promise.resolve();
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        return HoloPack.importer.importFile(f).then(
          function (card) {
            customCards.push(card);
            gacha.getState().ownedCounts[card.id] = (gacha.getState().ownedCounts[card.id] || 0) + 1;
            lastImportedCard = card;
          },
          function (err) {
            alert(err && err.message ? err.message : String(err));
          }
        );
      });
    });
    return chain.then(function () {
      gacha.save();
      updateHudCounters();
      renderImportList();
      if (btnAgainFeatured) btnAgainFeatured.style.display = lastImportedCard ? "" : "none";
    });
  }

  function applyI18n() {
    var tr = T();
    document.documentElement.lang = curLang === "zh" ? "zh-CN" : "en";
    btnLang.textContent = tr.langBtn;
    btnColl.title = tr.collTip;
    if (btnGacha) btnGacha.title = tr.gachaTip;
    if (btnImport) btnImport.title = tr.impTip;
    btnMute.title = tr.muteTip;
    btnAgain.textContent = tr.openAnother;
    if (btnAgainFeatured) btnAgainFeatured.textContent = tr.openFeatured;

    document.querySelectorAll("[data-ui-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-ui-i18n");
      if (tr[k] !== undefined) el.textContent = tr[k];
    });

    if (fanEl.children.length) {
      stageHint.textContent = tr.hintFan;
    } else if (packCtrl.getTearProgress() >= 0.1) {
      stageHint.textContent = tr.hintHalfTear;
    } else {
      stageHint.textContent = tr.hintPack;
    }
    packCtrl.applyI18n();
    fanCtrl.refreshLabels();
    if (activeSarHighlight) showSarBanner(activeSarHighlight.card, activeSarHighlight.idx);
    updateHudCounters();
    if (fanCtrl.isModalOpen && fanCtrl.isModalOpen()) {
      var bm = document.getElementById("btnInspectMode");
      if (bm && bm.style.display !== "none") {
        bm.textContent = bm.textContent === "Pull-Out 3D" || bm.textContent === "拉出把玩"
          ? (curLang === "en" ? "Pull-Out 3D" : "拉出把玩")
          : (curLang === "en" ? "Craft Studio" : "原版工坊");
      }
    }
    if (impDrawer && impDrawer.classList.contains("open")) renderImportList();
    if (collDrawer.classList.contains("open")) renderCollectionGrid();
    if (gachaDrawer && gachaDrawer.classList.contains("open")) renderGachaDrawer();
  }

  function anyDrawerOpen() {
    return (
      (gachaDrawer && gachaDrawer.classList.contains("open")) ||
      (collDrawer && collDrawer.classList.contains("open")) ||
      (impDrawer && impDrawer.classList.contains("open"))
    );
  }

  function closeAllDrawers() {
    [gachaDrawer, collDrawer, impDrawer].forEach(function (d) {
      if (d) d.classList.remove("open");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    if (e.key === "Escape") {
      if (anyDrawerOpen()) {
        closeAllDrawers();
        e.preventDefault();
      }
      return;
    }

    if (fanCtrl.isModalOpen && fanCtrl.isModalOpen()) return;

    var keyLower = (e.key || "").toLowerCase();
    if (keyLower === "c") {
      if (collDrawer.classList.contains("open")) closeAllDrawers();
      else btnColl.click();
      return;
    }
    if (keyLower === "i" && btnImport) {
      if (impDrawer.classList.contains("open")) closeAllDrawers();
      else btnImport.click();
      return;
    }
    if (keyLower === "m") {
      btnMute.click();
      return;
    }

    if (anyDrawerOpen()) return;

    if (e.key >= "1" && e.key <= "5") {
      var cardIdx = Number(e.key) - 1;
      if (fanCtrl.getCardCount() > cardIdx) {
        e.preventDefault();
        fanCtrl.openInspector(cardIdx);
      }
      return;
    }

    if (keyLower === "r") {
      if (fanCtrl.getCardCount() > 0) {
        e.preventDefault();
        HoloPack.audio.ensureCtx();
        spawnNextPack(lastImportedCard && btnAgainFeatured && btnAgainFeatured.style.display !== "none" ? lastImportedCard : null);
      }
      return;
    }

    if (e.key === " " || e.key === "Enter") {
      if (tag === "a" || (tag === "button" && e.target && e.target.id !== "packHit")) return;
      if (fanCtrl.getCardCount() === 0 && packCtrl.openNow && !packCtrl.isOpened()) {
        e.preventDefault();
        packCtrl.openNow();
      } else if (fanCtrl.getCardCount() > 0 && againWrap && againWrap.classList.contains("show")) {
        e.preventDefault();
        HoloPack.audio.ensureCtx();
        spawnNextPack(null);
      }
    }
  });

  btnMute.addEventListener("click", function () {
    HoloPack.audio.setMuted(!HoloPack.audio.isMuted());
    updateMuteUi();
  });

  btnLang.addEventListener("click", function () {
    curLang = curLang === "zh" ? "en" : "zh";
    try {
      if (!global.__XHS_MINITOOL__ && global.localStorage) {
        global.localStorage.setItem("holo_pack_lang", curLang);
      }
    } catch (e) {}
    applyI18n();
  });

  btnAgain.addEventListener("click", function () {
    HoloPack.audio.ensureCtx();
    spawnNextPack(null);
  });

  if (btnAgainFeatured) {
    btnAgainFeatured.addEventListener("click", function () {
      HoloPack.audio.ensureCtx();
      spawnNextPack(lastImportedCard);
    });
  }

  if (btnGacha && gachaDrawer) {
    btnGacha.addEventListener("click", function () {
      renderGachaDrawer();
      gachaDrawer.classList.add("open");
    });
    btnGachaClose.addEventListener("click", function () { gachaDrawer.classList.remove("open"); });
    gachaDrawer.addEventListener("click", function (e) {
      if (e.target === gachaDrawer) gachaDrawer.classList.remove("open");
    });
  }

  btnColl.addEventListener("click", function () {
    renderCollectionGrid();
    collDrawer.classList.add("open");
  });
  btnCollClose.addEventListener("click", function () { collDrawer.classList.remove("open"); });
  collDrawer.addEventListener("click", function (e) {
    if (e.target === collDrawer) collDrawer.classList.remove("open");
  });
  collFilters.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".filter-chip") : null;
    if (!btn) return;
    collFilter = btn.getAttribute("data-filter") || "all";
    collFilters.querySelectorAll(".filter-chip").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
    renderCollectionGrid();
  });

  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });

  function isExternalFileDrag(dt) {
    if (!dt || !dt.types) return false;
    var types = Array.prototype.slice.call(dt.types);
    if (types.indexOf("Files") < 0) return false;
    if (types.indexOf("text/html") >= 0 || types.indexOf("text/uri-list") >= 0) return false;
    return true;
  }

  if (btnImport && impDrawer) {
    btnImport.addEventListener("click", function () {
      renderImportList();
      impDrawer.classList.add("open");
    });
    btnImpClose.addEventListener("click", function () { impDrawer.classList.remove("open"); });
    impDrawer.addEventListener("click", function (e) {
      if (e.target === impDrawer) impDrawer.classList.remove("open");
    });
    impDropzone.addEventListener("click", function () { impFileInput.click(); });
    impFileInput.addEventListener("change", function () {
      handleFiles(impFileInput.files);
      impFileInput.value = "";
    });
    impDropzone.addEventListener("dragover", function (e) {
      e.preventDefault();
      if (isExternalFileDrag(e.dataTransfer)) impDropzone.classList.add("drag");
    });
    impDropzone.addEventListener("dragleave", function () { impDropzone.classList.remove("drag"); });
    impDropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      impDropzone.classList.remove("drag");
      if (isExternalFileDrag(e.dataTransfer)) handleFiles(e.dataTransfer.files);
    });

    var dragDepth = 0;
    window.addEventListener("dragenter", function (e) {
      if (isExternalFileDrag(e.dataTransfer)) {
        dragDepth++;
        globalDrop.classList.add("active");
      }
    });
    window.addEventListener("dragleave", function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) globalDrop.classList.remove("active");
    });
    window.addEventListener("dragover", function (e) { e.preventDefault(); });
    window.addEventListener("drop", function (e) {
      e.preventDefault();
      dragDepth = 0;
      globalDrop.classList.remove("active");
      if (isExternalFileDrag(e.dataTransfer) && e.dataTransfer.files && e.dataTransfer.files.length) {
        handleFiles(e.dataTransfer.files).then(function () {
          impDrawer.classList.add("open");
        });
      }
    });
  }

  // Expose debug/QA handle cleanly
  HoloPack.gachaEngine = gacha;
  HoloPack.openNextPack = spawnNextPack;

  // Boot sequence: load gacha state (and custom cards on desktop) BEFORE rolling the first pack
  updateMuteUi();
  applyI18n();
  var bootP = gacha.load();
  var featuredLocalCard = null;
  if (!global.__XHS_MINITOOL__ && HoloPack.importer) {
    bootP = bootP.then(function () {
      return HoloPack.importer.loadAllCustomCards().then(function (loaded) {
        if (loaded.length) {
          customCards = loaded;
          lastImportedCard = loaded[loaded.length - 1];
        }
        var st = gacha.getState();
        var validCustom = {};
        for (var ci = 0; ci < loaded.length; ci++) validCustom[loaded[ci].id] = true;
        var pruned = false;
        Object.keys(st.ownedCounts || {}).forEach(function (k) {
          if (k.indexOf("usr_") === 0 && !validCustom[k]) {
            delete st.ownedCounts[k];
            pruned = true;
          }
        });
        if (pruned) gacha.save();
      });
    });
    if (global.__HOLO_LOCAL_SERVER__ || /[?&]local=1\b/.test(global.location.search)) {
      bootP = bootP.then(function () {
        return fetch("./api/local-cards", { cache: "no-store" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (payload) {
            var items = payload && Array.isArray(payload.cards) ? payload.cards : [];
            var seq = Promise.resolve();
            items.forEach(function (item) {
              seq = seq.then(function () {
                return HoloPack.importer.importFromUrl(item.url, item.filename, item.id).then(function (card) {
                  customCards = customCards.filter(function (x) { return x.id !== card.id; });
                  customCards.push(card);
                  gacha.getState().ownedCounts[card.id] = (gacha.getState().ownedCounts[card.id] || 0) + 1;
                  lastImportedCard = card;
                  if (item.feature !== false && !featuredLocalCard) featuredLocalCard = card;
                }).catch(function () {});
              });
            });
            return seq;
          })
          .catch(function () {});
      });
    }
  }
  bootP.then(function () {
    updateHudCounters();
    if (btnAgainFeatured) btnAgainFeatured.style.display = lastImportedCard ? "" : "none";
    spawnNextPack(featuredLocalCard);
  });
})(window);
