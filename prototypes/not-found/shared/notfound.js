/*
  Shared behaviour for the five not-found prototypes.
  The page ships in one of two states, "missing" (no lobby has the code) or
  "expired" (the lobby has closed). The demo button switches between them so
  both can be reviewed. The switch writes to a polite live region.
  No optional chaining on calls and no modern-only APIs.
*/
(() => {
  "use strict";
  const COPY = {
    missing: {
      title: "No lobby has this code",
      body: "We couldn’t find a lobby for this code. Check it with the owner who shared it, or start a lobby of your own.",
      tiles: ["4", "0", "4"],
      label: "Not found",
    },
    expired: {
      title: "This lobby has expired",
      body: "This lobby is no longer open. Ask the owner for a fresh code, or start a lobby of your own.",
      tiles: ["E", "N", "D"],
      label: "Expired",
    },
  };
  const $$ = (s) => Array.prototype.slice.call(document.querySelectorAll(s));
  const live = document.querySelector("[data-live]");
  let kind = "missing";

  function apply(next, speak) {
    kind = next;
    const c = COPY[kind];
    document.body.setAttribute("data-kind", kind);
    $$("[data-title]").forEach((el) => { el.textContent = c.title; });
    $$("[data-body]").forEach((el) => { el.textContent = c.body; });
    $$("[data-kind-label]").forEach((el) => { el.textContent = c.label; });
    $$("[data-tile]").forEach((el, i) => { el.textContent = c.tiles[i] || ""; });
    document.title = c.title + " · Lobby prototype";
    $$("[data-code-spoken]").forEach((el) => { el.textContent = "QX7R2K".split("").join(" "); });
    if (speak && live) {
      live.textContent = "";
      window.setTimeout(() => { live.textContent = c.title + ". " + c.body; }, 60);
    }
  }

  $$("[data-demo-kind]").forEach((button) => {
    button.addEventListener("click", () => {
      apply(kind === "missing" ? "expired" : "missing", true);
    });
  });
  apply("missing", false);
})();
