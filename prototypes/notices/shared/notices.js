/*
  Shared notice engine for the five notice prototypes.

  Accessibility:
  - Two live regions exist from page load: a polite one for info, success and
    warning, and an assertive one for failures. The spoken text names the tone
    ("Error:", "Warning:"...), so colour is never the only signal.
  - Notices never take focus. Each has a dismiss button named after it.
    Escape dismisses the notice that holds focus.
  - Failures stay until dismissed (WCAG 2.2.1). Other tones time out, and the
    timer pauses while the notice is hovered or focused.
  - Reduced motion: notices appear and leave without movement.

  The page provides:
  - [data-notices] the region; data-max caps how many show at once.
  - <template id="notice-template"> with slots [data-title], [data-body],
    [data-dismiss], and optionally [data-rope] (an SVG outline sized here).
  - buttons with data-show="failed|warning|info|success".
*/
(() => {
  "use strict";

  const region = document.querySelector("[data-notices]");
  const template = document.getElementById("notice-template");
  if (!region || !(template instanceof HTMLTemplateElement)) return;

  const polite = document.querySelector('[data-live="polite"]');
  const assertive = document.querySelector('[data-live="assertive"]');
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const max = Number(region.dataset.max) || 3;
  const leaveMs = Number(region.dataset.leave) || 380;

  const SPOKEN = { failed: "Error", warning: "Warning", info: "Info", success: "Done" };
  const LIFE = { failed: 0, warning: 9000, info: 7000, success: 6000 };
  const SCENARIOS = {
    failed: {
      title: "Couldn’t join the lobby",
      body: "No lobby uses code QX7R2K. Check the code with the owner who created it, then try again.",
    },
    warning: {
      title: "One franchise left",
      body: "Nine of ten franchises in Sunday League have owners. Join now to claim the last one.",
    },
    info: {
      title: "Auction starts in 2 minutes",
      body: "Owners can still join Sunday League until the first player goes under the hammer.",
    },
    success: {
      title: "You joined Sunday League",
      body: "Pick a franchise before the auction opens. The other owners can see you now.",
    },
  };

  const announce = (tone, text) => {
    const live = tone === "failed" ? assertive : polite;
    if (!live) return;
    live.textContent = "";
    window.setTimeout(() => {
      live.textContent = text;
    }, 60);
  };

  function sizeRope(notice) {
    const svg = notice.querySelector("[data-rope]");
    if (!svg) return;
    const rects = svg.querySelectorAll("rect");
    const fit = () => {
      const { width, height } = notice.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      const radius = Number.parseFloat(getComputedStyle(notice).borderTopLeftRadius) || 0;
      for (const rect of rects) {
        rect.setAttribute("x", "1");
        rect.setAttribute("y", "1");
        rect.setAttribute("width", String(Math.max(0, width - 2)));
        rect.setAttribute("height", String(Math.max(0, height - 2)));
        rect.setAttribute("rx", String(Math.max(0, radius - 1)));
      }
    };
    fit();
    new ResizeObserver(fit).observe(notice);
  }

  function dismiss(notice) {
    if (notice.dataset.state === "leave") return;
    window.clearTimeout(Number(notice.dataset.timer));
    const hadFocus = notice.contains(document.activeElement);
    notice.dataset.state = "leave";
    const remove = () => {
      notice.remove();
      if (hadFocus) {
        const next = region.querySelector('[data-state="live"] [data-dismiss]');
        (next ?? document.querySelector(`[data-show="${notice.dataset.tone}"]`))?.focus();
      }
    };
    if (reduce.matches) remove();
    else window.setTimeout(remove, leaveMs);
  }

  function startTimer(notice, ms) {
    let remaining = ms;
    let started = 0;
    const run = () => {
      started = performance.now();
      notice.dataset.timer = String(window.setTimeout(() => dismiss(notice), remaining));
    };
    const pause = () => {
      if (notice.dataset.paused === "true") return;
      notice.dataset.paused = "true";
      window.clearTimeout(Number(notice.dataset.timer));
      remaining -= performance.now() - started;
    };
    const resume = () => {
      if (notice.matches(":hover") || notice.contains(document.activeElement)) return;
      if (notice.dataset.paused !== "true" || notice.dataset.state === "leave") return;
      notice.dataset.paused = "false";
      run();
    };
    notice.addEventListener("pointerenter", pause);
    notice.addEventListener("focusin", pause);
    notice.addEventListener("pointerleave", resume);
    notice.addEventListener("focusout", () => window.setTimeout(resume, 0));
    run();
  }

  function show(tone) {
    const scenario = SCENARIOS[tone];
    if (!scenario) return;
    const notice = template.content.firstElementChild.cloneNode(true);
    notice.dataset.tone = tone;
    notice.dataset.state = "live";
    notice.dataset.paused = "false";

    const title = notice.querySelector("[data-title]");
    if (title) {
      if (title.hasAttribute("data-split")) {
        const words = document.createElement("span");
        words.setAttribute("aria-hidden", "true");
        Array.from(scenario.title).forEach((char, index) => {
          const letter = document.createElement("span");
          letter.className = "char";
          letter.style.setProperty("--c", String(index));
          letter.textContent = char;
          words.append(letter);
        });
        const spoken = document.createElement("span");
        spoken.className = "visually-hidden";
        spoken.textContent = scenario.title;
        title.replaceChildren(words, spoken);
      } else {
        title.textContent = scenario.title;
      }
    }
    const body = notice.querySelector("[data-body]");
    if (body) body.textContent = scenario.body;

    const close = notice.querySelector("[data-dismiss]");
    close?.setAttribute("aria-label", `Dismiss: ${scenario.title}`);
    close?.addEventListener("click", () => dismiss(notice));
    notice.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        dismiss(notice);
      }
    });

    const life = LIFE[tone];
    notice.style.setProperty("--life", `${life}ms`);
    notice.toggleAttribute("data-sticky", life === 0);

    if (region.dataset.order === "top") region.prepend(notice);
    else region.append(notice);
    sizeRope(notice);

    const live = Array.from(region.querySelectorAll('[data-state="live"]'));
    const extra = live.length - max;
    if (extra > 0) {
      const oldest = region.dataset.order === "top" ? live.slice(-extra) : live.slice(0, extra);
      oldest.forEach(dismiss);
    }

    announce(tone, `${SPOKEN[tone]}: ${scenario.title}. ${scenario.body}`);
    if (life > 0) startTimer(notice, life);
  }

  document.querySelectorAll("[data-show]").forEach((button) => {
    button.addEventListener("click", () => show(button.dataset.show));
  });
})();
