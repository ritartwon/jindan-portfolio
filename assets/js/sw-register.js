/*
 * Register the same-origin service worker after the page has finished loading
 * and warm its cache with resources that were already fetched for this page.
 */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script || !("serviceWorker" in navigator)) return;

  var swUrl;
  var scope;
  try {
    swUrl = new URL("../../sw.js", script.src).href;
    scope = new URL("../../", script.src).href;
  } catch (_) {
    return;
  }

  function warm(registration) {
    if (!registration || !registration.active) return;
    var seen = {};
    var urls = [];

    function add(rawUrl) {
      try {
        var url = new URL(rawUrl, location.href);
        if (url.origin !== location.origin) return;
        if (url.href.indexOf(scope) !== 0) return;
        if (/\.(?:mp4|webm|mov|m4v|mp3|m4a|ogg|wav|flac)$/i.test(url.pathname)) return;
        url.hash = "";
        if (seen[url.href]) return;
        seen[url.href] = 1;
        urls.push(url.href);
      } catch (_) {
        /* ignore malformed resource URLs */
      }
    }

    add(location.href);
    if (window.performance && performance.getEntriesByType) {
      performance.getEntriesByType("resource").forEach(function (entry) {
        add(entry.name);
      });
    }
    if (urls.length) registration.active.postMessage({ type: "WARM", urls: urls });
  }

  function register() {
    navigator.serviceWorker
      .register(swUrl)
      .then(function () {
        return navigator.serviceWorker.ready;
      })
      .then(function (registration) {
        warm(registration);
      })
      .catch(function () {
        /* Service workers are an enhancement; the site works without them. */
      });
  }

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
})();
