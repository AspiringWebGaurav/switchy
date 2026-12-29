/**
 * Lightweight, Hobby-safe Switchy runtime snippet (`switchy.js`).
 *
 * Fetches `/api/v1/decide` once per session-cache TTL (5 min) and avoids
 * aggressive `setInterval` polling or forced auto-SSE reconnect storms.
 * Live SSE streaming is opt-in via `?live=1` on the script URL or
 * `data-live="true"` on the <script> element.
 */
export const switchyTemplate = `(function () {
  "use strict";

  var script = document.currentScript;
  if (!script) {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var s = scripts[i];
      if (s.src && s.src.indexOf("switchy.js") !== -1 && s.src.indexOf("project=") !== -1) {
        script = s;
        break;
      }
    }
  }
  if (!script) return;

  var src = script.getAttribute("src") || "";
  var url = new URL(src, window.location.origin);
  var params = url.searchParams;
  var key = params.get("key");
  var projectId = params.get("project");
  var optInLive = params.get("live") === "1" || script.getAttribute("data-live") === "true";

  if (!key || !projectId) {
    console.error("[Switchy] Missing key or project parameter in script tag.");
    return;
  }

  var origin = url.origin;
  var decideEndpoint =
    origin + "/api/v1/decide?projectId=" + encodeURIComponent(projectId) + "&key=" + encodeURIComponent(key);
  var eventsEndpoint =
    origin + "/api/v1/events/" + encodeURIComponent(projectId) + "?key=" + encodeURIComponent(key);

  var lastVersion = 0;
  var currentMode = null;
  var evtSource = null;
  var _removeTimer = null;
  var _pendingTimer = null;
  var _pendingChecks = 0;
  var _PENDING_MAX_CHECKS = 20;
  var _PENDING_INTERVAL_MS = 15000;
  var _escListener = null;
  var _visibilityConfig = null;
  var CACHE_KEY = "switchy_config_" + projectId;
  var DISMISS_KEY = "switchy_pending_dismissed_" + projectId;
  var CACHE_TTL = 5 * 60 * 1000;
  var layoutCache = {};
  var DEFAULT_LAYOUT = "glass";

  function isDevEnvironment(hostname) {
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      /^192\\.168\\.\\d+\\.\\d+$/.test(hostname) ||
      /^10\\.\\d+\\.\\d+\\.\\d+$/.test(hostname) ||
      /^172\\.(1[6-9]|2\\d|3[01])\\.\\d+\\.\\d+$/.test(hostname) ||
      hostname.slice(-6) === ".local" ||
      hostname.slice(-10) === ".localhost"
    );
  }

  function matchDomain(hostname, pattern) {
    if (pattern.indexOf("*.") === 0) {
      var suffix = pattern.slice(1);
      return hostname.slice(-suffix.length) === suffix || hostname === pattern.slice(2);
    }
    return hostname === pattern;
  }

  function matchDevUrl(hostname, portStr, pattern) {
    var lastColon = pattern.lastIndexOf(":");
    if (lastColon > 0) {
      var tail = pattern.slice(lastColon + 1);
      if (/^\\d+$/.test(tail)) {
        return matchDomain(hostname, pattern.slice(0, lastColon)) && portStr === tail;
      }
    }
    return matchDomain(hostname, pattern);
  }

  function shouldRenderOverlay(config) {
    if (config && config.pending) return true;
    var hostname = window.location.hostname;
    var port = window.location.port;
    var isDev = isDevEnvironment(hostname);
    var visibility = (config && config.visibility) || _visibilityConfig || {};
    var devBlocklist = visibility.devBlocklist || [];
    var allowlist = visibility.domainAllowlist || [];
    var blocklist = visibility.domainBlocklist || [];

    if (isDev) {
      for (var i = 0; i < devBlocklist.length; i++) {
        if (matchDevUrl(hostname, port, devBlocklist[i])) return false;
      }
      if (visibility.devOverlayEnabled === false) return false;
      return true;
    }

    for (var j = 0; j < blocklist.length; j++) {
      if (matchDomain(hostname, blocklist[j])) return false;
    }
    if (allowlist.length > 0) {
      for (var k = 0; k < allowlist.length; k++) {
        if (matchDomain(hostname, allowlist[k])) return true;
      }
      return false;
    }
    return true;
  }

  function getCachedConfig() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var cached = JSON.parse(raw);
      if (Date.now() - cached.ts > CACHE_TTL) {
        sessionStorage.removeItem(CACHE_KEY);
        return null;
      }
      return cached.data;
    } catch (e) {
      return null;
    }
  }

  function setCachedConfig(data) {
    try {
      if (data && data.pending) {
        sessionStorage.removeItem(CACHE_KEY);
        return;
      }
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
    } catch (e) {}
  }

  function isPendingDismissed() {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setPendingDismissed(dismissed) {
    try {
      if (dismissed) {
        sessionStorage.setItem(DISMISS_KEY, "1");
      } else {
        sessionStorage.removeItem(DISMISS_KEY);
      }
    } catch (e) {}
  }

  function stopPendingLifecycle() {
    if (_pendingTimer) {
      clearInterval(_pendingTimer);
      _pendingTimer = null;
    }
    _pendingChecks = 0;
    if (_escListener) {
      document.removeEventListener("keydown", _escListener);
      _escListener = null;
    }
  }

  function dismissPending() {
    setPendingDismissed(true);
    stopPendingLifecycle();
    var existing = document.getElementById("switchy-overlay");
    if (existing) {
      fadeOutOverlay(existing);
    } else {
      removeEarlyLock();
    }
  }

  function startPendingLifecycle() {
    stopPendingLifecycle();
    _escListener = function (e) {
      if (e.key === "Escape" && currentMode === "pending") {
        dismissPending();
      }
    };
    document.addEventListener("keydown", _escListener);
    _pendingTimer = setInterval(function () {
      if (currentMode !== "pending") {
        stopPendingLifecycle();
        return;
      }
      if (document.visibilityState === "hidden") return;
      _pendingChecks += 1;
      if (_pendingChecks > _PENDING_MAX_CHECKS) {
        stopPendingLifecycle();
        return;
      }
      fetchDecision();
    }, _PENDING_INTERVAL_MS);
  }

  function injectStyles() {
    if (document.getElementById("switchy-styles")) return;
    var s = document.createElement("style");
    s.id = "switchy-styles";
    s.textContent =
      ".switchy-lock{overflow:hidden!important;touch-action:none!important;overscroll-behavior:none!important;}" +
      "#switchy-overlay{transition:opacity 0.3s cubic-bezier(0.16,1,0.3,1)}";
    (document.head || document.documentElement).appendChild(s);
  }

  function removeEarlyLock() {
    var lock = document.getElementById("switchy-early-lock");
    if (lock && lock.parentNode) lock.parentNode.removeChild(lock);
  }

  function fadeOutOverlay(el) {
    if (!el) return;
    el.style.opacity = "0";
    _removeTimer = setTimeout(function () {
      _removeTimer = null;
      if (el.parentNode) el.parentNode.removeChild(el);
      if (document.documentElement) document.documentElement.classList.remove("switchy-lock");
      if (document.body) document.body.classList.remove("switchy-lock");
      removeEarlyLock();
    }, 220);
  }

  function showOverlay(el) {
    if (!el) return;
    el.style.opacity = "0";
    document.body.appendChild(el);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.style.opacity = "1";
        removeEarlyLock();
      });
    });
  }

  function loadLayout(name, callback) {
    if (layoutCache[name]) return callback(layoutCache[name]);
    if (window.SwitchyLayouts && window.SwitchyLayouts[name]) {
      layoutCache[name] = window.SwitchyLayouts[name];
      return callback(layoutCache[name]);
    }
    var s = document.createElement("script");
    s.src = origin + "/switchy_layouts/" + name + ".js";
    s.onload = function () {
      if (window.SwitchyLayouts && window.SwitchyLayouts[name]) {
        layoutCache[name] = window.SwitchyLayouts[name];
        callback(layoutCache[name]);
      } else {
        callback(null);
      }
    };
    s.onerror = function () {
      removeEarlyLock();
      callback(null);
    };
    document.head.appendChild(s);
  }

  var ctx = { origin: origin, dismissPending: dismissPending };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(value) {
    if (!value) return "#";
    try {
      var parsed = new URL(String(value), window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:"
        ? parsed.href
        : "#";
    } catch (e) {
      return "#";
    }
  }

  function renderCustomTemplate(data) {
    var t = data.template;
    if (!t || !t.html || !t.css) return null;
    var overlay = document.createElement("div");
    overlay.id = "switchy-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;overflow:hidden;";
    var html = t.html
      .replace(/\\{\\{MESSAGE\\}\\}/g, escapeHtml(data.message || ""))
      .replace(/\\{\\{MODE_LABEL\\}\\}/g, escapeHtml(String(data.mode || "").replace(/-/g, " ")));
    if (data.buttonText && data.redirect) {
      html = html
        .replace(/\\{\\{#BUTTON\\}\\}/g, "")
        .replace(/\\{\\{\\/BUTTON\\}\\}/g, "")
        .replace(/\\{\\{BUTTON_TEXT\\}\\}/g, escapeHtml(data.buttonText))
        .replace(/\\{\\{REDIRECT\\}\\}/g, escapeHtml(safeUrl(data.redirect)));
    } else {
      html = html.replace(/\\{\\{#BUTTON\\}\\}[\\s\\S]*?\\{\\{\\/BUTTON\\}\\}/g, "");
    }
    var style = document.createElement("style");
    style.textContent = String(t.css).replace(/<\\/style/gi, "");
    overlay.appendChild(style);
    var content = document.createElement("div");
    content.innerHTML = html;
    while (content.firstChild) overlay.appendChild(content.firstChild);
    return overlay;
  }

  function applyMode(data) {
    if (!data) return;
    var effectiveVersion =
      (typeof data.version === "number" ? data.version : 0) ||
      (typeof data.timestamp === "number" ? data.timestamp : 0);
    var modeChanged = data.mode !== currentMode || Boolean(data.pending) !== (currentMode === "pending");
    if (!modeChanged && effectiveVersion > 0 && effectiveVersion <= lastVersion) return;
    if (effectiveVersion > lastVersion) lastVersion = effectiveVersion;
    if (_removeTimer) {
      clearTimeout(_removeTimer);
      _removeTimer = null;
    }

    var existing = document.getElementById("switchy-overlay");
    var layoutName = data.layout || DEFAULT_LAYOUT;

    if (data.pending) {
      currentMode = "pending";
      if (isPendingDismissed()) {
        if (existing) fadeOutOverlay(existing);
        removeEarlyLock();
        return;
      }
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      loadLayout(layoutName, function (layout) {
        if (currentMode !== "pending" || isPendingDismissed()) return;
        if (layout && layout.renderPending) {
          showOverlay(layout.renderPending(ctx));
          startPendingLifecycle();
        }
      });
      return;
    }

    // Project is no longer pending: clear any pending lifecycle / dismiss state
    stopPendingLifecycle();
    setPendingDismissed(false);

    if (data.mode === "live") {
      currentMode = "live";
      if (existing) fadeOutOverlay(existing);
      removeEarlyLock();
      return;
    }

    currentMode = data.mode;
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (data.template && data.template.html && data.template.css) {
      var custom = renderCustomTemplate(data);
      if (custom) return showOverlay(custom);
    }
    loadLayout(layoutName, function (layout) {
      if (layout && layout.renderMode) showOverlay(layout.renderMode(data, ctx));
    });
  }

  function applyModeIfAllowed(data) {
    if (!data) return;
    if (data.visibility) _visibilityConfig = data.visibility;
    if (!shouldRenderOverlay(data)) {
      if (data.mode === "live") {
        currentMode = "live";
        var existing = document.getElementById("switchy-overlay");
        if (existing) fadeOutOverlay(existing);
      }
      return;
    }
    applyMode(data);
  }

  function fetchDecision() {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 5000) : null;
    fetch(decideEndpoint, {
      cache: "no-store",
      signal: controller ? controller.signal : undefined,
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        if (json.data) {
          setCachedConfig(json.data);
          applyModeIfAllowed(json.data);
        } else {
          removeEarlyLock();
        }
      })
      .catch(function () {
        removeEarlyLock();
      })
      .finally(function () {
        if (timeoutId) clearTimeout(timeoutId);
      });
  }

  function connectOptInSSE() {
    if (!optInLive || evtSource) return;
    try {
      evtSource = new EventSource(eventsEndpoint);
      evtSource.addEventListener("mode", function (e) {
        try {
          var data = JSON.parse(e.data);
          applyModeIfAllowed(data);
        } catch (err) {}
      });
      evtSource.onerror = function () {
        if (evtSource) {
          evtSource.close();
          evtSource = null;
        }
      };
      evtSource.addEventListener("end", function () {
        if (evtSource) {
          evtSource.close();
          evtSource = null;
        }
      });
    } catch (e) {}
  }

  function init() {
    injectStyles();
    if (window.__SWITCHY_PRELOAD) {
      setCachedConfig(window.__SWITCHY_PRELOAD);
      applyModeIfAllowed(window.__SWITCHY_PRELOAD);
      connectOptInSSE();
      return;
    }
    var cached = getCachedConfig();
    if (cached) {
      applyModeIfAllowed(cached);
      connectOptInSSE();
      return;
    }
    fetchDecision();
    connectOptInSSE();
  }

  // Pause opt-in SSE when hidden (zero background Fluid burn) and re-check once on return ONLY if session cache expired or pending
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (evtSource) {
        evtSource.close();
        evtSource = null;
      }
      return;
    }
    if (document.visibilityState === "visible" && (currentMode === "pending" || !getCachedConfig())) {
      fetchDecision();
    }
  });

  window.addEventListener("focus", function () {
    if (currentMode === "pending") {
      fetchDecision();
    }
  });

  if (document.body) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
`;
