/* Resizes TestiFlow Wall of Love iframes to fit their content.
 * Pasted into customers' sites: keep it dependency-free and backwards compatible.
 * Message types mirror lib/wall-of-love-embed.ts. */
(function () {
  var script = document.currentScript;
  if (!script || window.__testiflowWallEmbed) return;
  window.__testiflowWallEmbed = true;

  var origin = new URL(script.src).origin;

  function frames() {
    return Array.prototype.slice.call(
      document.querySelectorAll("iframe[data-testiflow-wall]"),
    );
  }

  window.addEventListener("message", function (event) {
    var data = event.data;
    if (
      event.origin !== origin ||
      !data ||
      data.type !== "testiflow:wall-height" ||
      typeof data.height !== "number" ||
      !(data.height > 0)
    ) {
      return;
    }
    frames().forEach(function (frame) {
      if (frame.contentWindow === event.source) {
        frame.style.height = Math.ceil(data.height) + "px";
      }
    });
  });

  // A wall that loaded before this script has already sent its height, so ask again.
  // "*" is safe: the ping carries no data, and a frame may not have navigated yet.
  function ping() {
    frames().forEach(function (frame) {
      if (frame.contentWindow) {
        frame.contentWindow.postMessage({ type: "testiflow:wall-ping" }, "*");
      }
    });
  }

  ping();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ping);
  }
})();
