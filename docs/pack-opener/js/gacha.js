/* Structured TCG Gacha Engine (ES2017): Memorial (SAR/UR) zero-duplicate knockout + Soft/Hard Pity + History. */
(function (global) {
  "use strict";

  var HoloPack = (global.HoloPack = global.HoloPack || {});

  var PITY_SR_LIMIT = 3;   // Every 3rd pack guarantees Gold SR or Memorial SAR
  var PITY_SAR_SOFT = 3;   // Pack 4 (packsSinceSar === 3) boosts SAR rate
  var PITY_SAR_HARD = 5;   // Every 5th pack (packsSinceSar >= 4) guarantees Memorial SAR

  function createEmptyState() {
    return {
      totalPacks: 0,
      packsSinceSr: 0,
      packsSinceSar: 0,
      ownedCounts: {},
      history: [],
    };
  }

  function sanitizeState(raw) {
    var base = createEmptyState();
    if (!raw || typeof raw !== "object") return base;
    base.totalPacks = Number(raw.totalPacks) || 0;
    base.packsSinceSr = Number(raw.packsSinceSr) || 0;
    base.packsSinceSar = Number(raw.packsSinceSar) || 0;
    if (raw.ownedCounts && typeof raw.ownedCounts === "object") {
      base.ownedCounts = Object.assign({}, raw.ownedCounts);
    }
    if (Array.isArray(raw.history)) {
      base.history = raw.history.slice(0, 30);
    }
    return base;
  }

  function createGachaEngine(getAllCards) {
    var state = createEmptyState();

    function load() {
      return HoloPack.storage.getItem(HoloPack.storage.STORAGE_KEY).then(function (raw) {
        state = sanitizeState(raw);
        return state;
      });
    }

    function save() {
      return HoloPack.storage.setItem(HoloPack.storage.STORAGE_KEY, state);
    }

    function resetState() {
      state = createEmptyState();
      return save().then(function () { return state; });
    }

    function getMemorialStats() {
      var cards = getAllCards();
      var sars = cards.filter(function (c) { return c.rarity === "sar"; });
      var owned = 0;
      for (var i = 0; i < sars.length; i++) {
        if ((state.ownedCounts[sars[i].id] || 0) > 0) owned++;
      }
      return {
        owned: owned,
        total: sars.length,
        complete: sars.length > 0 && owned >= sars.length,
      };
    }

    function pickWeightedFrom(pool, usedIds, customBoost) {
      var avail = pool.filter(function (c) { return !usedIds[c.id]; });
      var list = avail.length ? avail : pool;
      if (!list.length) return null;

      var weighted = [];
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var owned = state.ownedCounts[c.id] || 0;
        var w = owned === 0 ? 2 : 1;
        if (customBoost && c.custom) w += 2;
        for (var k = 0; k < w; k++) weighted.push(c);
      }
      var chosen = weighted[Math.floor(Math.random() * weighted.length)];
      usedIds[chosen.id] = true;
      return chosen;
    }

    function pickMemorialSar(allSars, usedIds, featuredCard) {
      if (featuredCard && featuredCard.rarity === "sar" && !usedIds[featuredCard.id]) {
        usedIds[featuredCard.id] = true;
        return featuredCard;
      }
      // Knockout rule: NEVER repeat a Memorial SAR card until every single Memorial card is collected!
      var unowned = allSars.filter(function (c) {
        return !(state.ownedCounts[c.id] > 0) && !usedIds[c.id];
      });
      if (unowned.length > 0) {
        var idx = Math.floor(Math.random() * unowned.length);
        var chosen = unowned[idx];
        usedIds[chosen.id] = true;
        return chosen;
      }
      return pickWeightedFrom(allSars, usedIds, true);
    }

    function rollPack(featuredCard) {
      var pool = getAllCards();
      var commons = pool.filter(function (c) { return c.rarity === "common"; });
      var rares = pool.filter(function (c) { return c.rarity === "rare"; });
      var golds = pool.filter(function (c) { return c.rarity === "gold"; });
      var sars = pool.filter(function (c) { return c.rarity === "sar"; });

      var used = {};
      var picked = [];
      var pityTag = "normal";

      if (featuredCard) {
        used[featuredCard.id] = true;
      }

      // Slot 1 & 2: Guaranteed Common
      for (var i = 0; i < 2; i++) {
        var cm = pickWeightedFrom(commons.length ? commons : pool, used, false);
        if (cm) picked.push(cm);
      }

      // Slot 3: 72% Common / 28% Rare
      var s3Pool = (Math.random() < 0.72 && commons.length) ? commons : (rares.length ? rares : pool);
      var c3 = pickWeightedFrom(s3Pool, used, false);
      if (c3) picked.push(c3);

      // Slot 4: 68% Rare / 24% Gold SR / 8% SAR
      var r4 = Math.random();
      var c4 = null;
      if (r4 > 0.92 && sars.length) {
        c4 = pickMemorialSar(sars, used, null);
      } else if (r4 > 0.68 && golds.length) {
        c4 = pickWeightedFrom(golds, used, false);
      } else {
        c4 = pickWeightedFrom(rares.length ? rares : pool, used, false);
      }
      if (c4) picked.push(c4);

      // Slot 5: Featured imported card OR Pity-governed Hit Slot
      var c5 = null;
      if (featuredCard) {
        used[featuredCard.id] = true;
        c5 = featuredCard;
        pityTag = "featured";
      } else if (state.packsSinceSar >= PITY_SAR_HARD - 1 && sars.length) {
        c5 = pickMemorialSar(sars, used, null);
        pityTag = "hard_sar";
      } else if (state.packsSinceSar === PITY_SAR_SOFT && sars.length) {
        var rSoft = Math.random();
        if (rSoft < 0.42) {
          c5 = pickMemorialSar(sars, used, null);
        } else if (rSoft < 0.77 && golds.length) {
          c5 = pickWeightedFrom(golds, used, false);
        } else {
          c5 = pickWeightedFrom(rares.length ? rares : pool, used, false);
        }
        if (c5 && c5.rarity === "sar") pityTag = "soft_sar";
      } else if (state.packsSinceSr >= PITY_SR_LIMIT - 1 && (golds.length || sars.length)) {
        if (Math.random() < 0.30 && sars.length) {
          c5 = pickMemorialSar(sars, used, null);
        } else {
          c5 = pickWeightedFrom(golds.length ? golds : sars, used, false);
        }
        pityTag = "soft_sr";
      } else {
        var r5 = Math.random();
        if (r5 < 0.16 && sars.length) {
          c5 = pickMemorialSar(sars, used, null);
        } else if (r5 < 0.46 && golds.length) {
          c5 = pickWeightedFrom(golds, used, false);
        } else {
          c5 = pickWeightedFrom(rares.length ? rares : pool, used, false);
        }
      }
      if (c5) picked.push(c5);

      // Sort by rarity rank & arrange symmetrically [0, 2, 4(HIT), 1, 3]
      picked.sort(function (a, b) {
        return HoloPack.cards.rarityRank(a.rarity) - HoloPack.cards.rarityRank(b.rarity);
      });
      var arranged = picked.length === 5
        ? [picked[0], picked[2], picked[4], picked[1], picked[3]]
        : picked.slice();

      // Tag _isNew BEFORE committing
      var result = arranged.map(function (c) {
        var copy = Object.assign({}, c);
        copy._isNew = !(state.ownedCounts[c.id] > 0);
        return copy;
      });

      return {
        cards: result,
        pityTag: pityTag,
      };
    }

    function commitRoll(rollResult) {
      var cards = rollResult.cards || [];
      var hasSrOrSar = false;
      var hasSar = false;
      var historyCards = [];

      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var prev = state.ownedCounts[c.id] || 0;
        var isNew = prev === 0;
        state.ownedCounts[c.id] = prev + 1;
        if (c.rarity === "gold" || c.rarity === "sar") hasSrOrSar = true;
        if (c.rarity === "sar") hasSar = true;
        historyCards.push({
          id: c.id,
          name: c.name,
          nameEn: c.nameEn || c.name,
          rarity: c.rarity,
          badge: c.badge || c.rarity.toUpperCase(),
          isNew: isNew,
        });
      }

      state.totalPacks += 1;
      state.packsSinceSr = hasSrOrSar ? 0 : (state.packsSinceSr + 1);
      state.packsSinceSar = hasSar ? 0 : (state.packsSinceSar + 1);

      state.history.unshift({
        packNo: state.totalPacks,
        ts: Date.now(),
        pityTag: rollResult.pityTag,
        cards: historyCards,
      });
      if (state.history.length > 30) state.history.length = 30;

      save();
      return state;
    }

    return {
      load: load,
      save: save,
      resetState: resetState,
      rollPack: rollPack,
      commitRoll: commitRoll,
      getState: function () { return state; },
      getMemorialStats: getMemorialStats,
      PITY_SR_LIMIT: PITY_SR_LIMIT,
      PITY_SAR_HARD: PITY_SAR_HARD,
    };
  }

  HoloPack.gacha = {
    createGachaEngine: createGachaEngine,
    PITY_SR_LIMIT: PITY_SR_LIMIT,
    PITY_SAR_HARD: PITY_SAR_HARD,
  };
})(window);
