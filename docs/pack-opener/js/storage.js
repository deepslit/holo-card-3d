/* Dual-mode storage adapter (ES2017): XHS MiniTool Storage API in minitool mode, localStorage in standalone web mode. */
(function (global) {
  "use strict";

  var HoloPack = (global.HoloPack = global.HoloPack || {});
  var STORAGE_KEY = "prisma_gacha_state_v2";
  var STORAGE_MIN_CLIENT_VERSION = 9460;
  var memoryFallback = {};

  function isMinitool() {
    return Boolean(global.__XHS_MINITOOL__);
  }

  function readBuildVersion(launchOptions) {
    var env = launchOptions && launchOptions.miniToolEnv;
    return Number(env && env.buildVersion) || 0;
  }

  function getBuildVersion() {
    var xhs = global.xhs;
    var syncVer = readBuildVersion(xhs && xhs.launchOptions);
    if (syncVer) return Promise.resolve(syncVer);
    var miniTool = xhs && xhs.miniTool;
    if (!miniTool || typeof miniTool.getLaunchOptions !== "function") {
      return Promise.resolve(0);
    }
    return miniTool.getLaunchOptions().then(
      function (opts) { return readBuildVersion(opts); },
      function () { return 0; }
    );
  }

  function isClientVersionAtLeast(buildVersion, minVer) {
    return Math.floor((Number(buildVersion) || 0) / 1000) >= minVer;
  }

  function getItem(key) {
    var k = key || STORAGE_KEY;
    if (isMinitool()) {
      return getBuildVersion().then(function (ver) {
        var miniTool = global.xhs && global.xhs.miniTool;
        if (!isClientVersionAtLeast(ver, STORAGE_MIN_CLIENT_VERSION) || !miniTool || typeof miniTool.getStorage !== "function") {
          return memoryFallback[k] || null;
        }
        return miniTool.getStorage({ key: k }).then(
          function (res) {
            if (res && typeof res.data === "string" && res.data.length > 0) {
              try { return JSON.parse(res.data); } catch (e) { return null; }
            }
            return memoryFallback[k] || null;
          },
          function () { return memoryFallback[k] || null; }
        );
      });
    }

    try {
      var raw = global.localStorage && global.localStorage.getItem(k);
      return Promise.resolve(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return Promise.resolve(memoryFallback[k] || null);
    }
  }

  function setItem(key, val) {
    var k = key || STORAGE_KEY;
    memoryFallback[k] = val;
    var serialized;
    try {
      serialized = JSON.stringify(val);
    } catch (e) {
      return Promise.resolve(false);
    }

    if (isMinitool()) {
      return getBuildVersion().then(function (ver) {
        var miniTool = global.xhs && global.xhs.miniTool;
        if (!isClientVersionAtLeast(ver, STORAGE_MIN_CLIENT_VERSION) || !miniTool || typeof miniTool.setStorage !== "function") {
          return false;
        }
        return miniTool.setStorage({ key: k, data: serialized }).then(
          function (res) { return Boolean(res && res.errMsg === "setStorage:ok"); },
          function () { return false; }
        );
      });
    }

    try {
      if (global.localStorage) global.localStorage.setItem(k, serialized);
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  HoloPack.storage = {
    STORAGE_KEY: STORAGE_KEY,
    getItem: getItem,
    setItem: setItem,
  };
})(window);
