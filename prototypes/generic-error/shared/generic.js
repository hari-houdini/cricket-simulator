/*
  Shared behaviour for the five generic error prototypes.
  Two states: "missing" (404, the page does not exist) and "error" (something
  went wrong while the page ran). The demo button switches between them, and
  writes the new state to a polite live region. "Try again" is shown only for
  the error state, since retrying a missing page cannot help. No optional
  chaining on calls, no modern-only APIs.
*/
(() => {
  "use strict";
  const COPY = {
    missing: {
      title: "Page not found",
      body: "We couldn’t find that page. It may have moved, or the link may be wrong.",
      tiles: ["4", "0", "4"],
      label: "Not found",
    },
    error: {
      title: "Something went wrong",
      body: "That didn’t work on our side. Try again, or head back home.",
      tiles: ["5", "0", "0"],
      label: "Error",
    },
  };
  const $$ = (s) => Array.prototype.slice.call(document.querySelectorAll(s));
  const live = document.querySelector("[data-live]");
  const home = document.querySelector("[data-home]");
  let kind = "missing";

  function say(text) {
    if (!live) return;
    live.textContent = "";
    window.setTimeout(() => { live.textContent = text; }, 60);
  }

  function apply(next, speak) {
    kind = next;
    const c = COPY[kind];
    document.body.setAttribute("data-kind", kind);
    $$("[data-title]").forEach((el) => { el.textContent = c.title; });
    $$("[data-body]").forEach((el) => { el.textContent = c.body; });
    $$("[data-kind-label]").forEach((el) => { el.textContent = c.label; });
    $$("[data-tile]").forEach((el, i) => { el.textContent = c.tiles[i] || ""; });
    $$("[data-retry]").forEach((el) => { el.hidden = kind !== "error"; });
    if (home) home.className = kind === "error" ? "btn" : "btn btn-primary";
    document.title = c.title + " · Prototype";
    if (speak) say(c.title + ". " + c.body);
  }

  $$("[data-demo-kind]").forEach((b) => {
    b.addEventListener("click", () => apply(kind === "missing" ? "error" : "missing", true));
  });
  $$("[data-retry]").forEach((b) => {
    b.addEventListener("click", () => say("Trying again. In the app, this reloads the page."));
  });
  apply("missing", false);
})();
