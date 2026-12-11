/*
  Floodlight beams that follow the visitor.

  Targets, in order of what happened last:
  - a fine pointer moving (mouse, trackpad, pen hover)
  - a tap or click anywhere
  - keyboard or screen-reader focus landing on a control (the beams find it)
  - nothing for a few seconds: the beams ease back to the card.

  Each beam eases toward the target at a slightly different pace, so two beams
  cross where the visitor is rather than moving in lockstep.

  The pool of light follows the same point but never rises above the bottom of
  the intro copy (elements marked data-pool-floor above the card), so it lights
  the ground and never sits under text.

  Layout is measured on load and resize only, never inside the animation frame.
  The loop stops once everything has settled and pauses while the tab is hidden.
  Reduced motion: the beams aim at the card once and stay still.
*/
(() => {
  "use strict";

  const scene = document.querySelector("[data-spotlights]");
  if (!scene) return;

  const rigs = Array.from(scene.querySelectorAll("[data-rig]"));
  const pool = scene.querySelector("[data-pool]");
  const card = document.getElementById("lobby");
  const floors = Array.from(document.querySelectorAll("[data-pool-floor]"));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const point = { ...target };
  const home = { ...target };
  const angles = rigs.map(() => 0);
  let origins = [];
  let floorY = 0;
  let poolHalf = 0;
  let frame = 0;
  let lastInput = performance.now();
  let resting = false;

  const LIMIT = 75;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function measure() {
    origins = rigs.map((rig) => {
      const box = rig.getBoundingClientRect();
      return { x: box.left, y: box.top };
    });
    const cardBox = card?.getBoundingClientRect();
    if (cardBox) {
      home.x = cardBox.left + cardBox.width / 2;
      home.y = clamp(cardBox.top + cardBox.height * 0.35, 0, window.innerHeight * 0.6);
    }
    poolHalf = pool ? pool.offsetHeight / 2 : 0;
    floorY = 0;
    for (const el of floors) {
      const box = el.getBoundingClientRect();
      if (!cardBox || box.top < cardBox.top) floorY = Math.max(floorY, box.bottom);
    }
  }

  function aim(index, at) {
    const origin = origins[index];
    if (!origin) return 0;
    const degrees = Math.atan2(-(at.x - origin.x), at.y - origin.y) * (180 / Math.PI);
    return clamp(degrees, -LIMIT, LIMIT);
  }

  function paint() {
    rigs.forEach((rig, index) => rig.style.setProperty("--aim", angles[index].toFixed(2)));
    if (pool) {
      const y = Math.max(point.y, floorY + poolHalf);
      pool.style.transform = `translate3d(${point.x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }

  function settle() {
    point.x = target.x = home.x;
    point.y = target.y = home.y;
    rigs.forEach((_, index) => {
      angles[index] = aim(index, point);
    });
    paint();
  }

  function step() {
    point.x += (target.x - point.x) * 0.075;
    point.y += (target.y - point.y) * 0.075;
    let moving = Math.abs(target.x - point.x) + Math.abs(target.y - point.y) > 0.5;

    rigs.forEach((_, index) => {
      const goal = aim(index, point);
      angles[index] += (goal - angles[index]) * (0.1 + index * 0.025);
      if (Math.abs(goal - angles[index]) > 0.05) moving = true;
    });

    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  }

  function kick() {
    if (reduce.matches || document.hidden) return;
    if (!frame) frame = requestAnimationFrame(step);
  }

  function follow(x, y) {
    target.x = x;
    target.y = y;
    lastInput = performance.now();
    resting = false;
    kick();
  }

  window.addEventListener("pointermove", (event) => {
    if (finePointer.matches && event.pointerType !== "touch") follow(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener("pointerdown", (event) => follow(event.clientX, event.clientY), { passive: true });

  document.addEventListener("focusin", (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement) || el === document.body) return;
    const box = el.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) return;
    follow(box.left + box.width / 2, box.top + box.height / 2);
  });

  document.documentElement.addEventListener("pointerleave", () => follow(home.x, home.y));

  // After a quiet spell, ease back to the card.
  window.setInterval(() => {
    if (resting || performance.now() - lastInput < 4500) return;
    resting = true;
    target.x = home.x;
    target.y = home.y;
    kick();
  }, 1000);

  window.addEventListener("resize", () => {
    measure();
    if (reduce.matches) settle();
    else kick();
  });

  // Scrolling moves the copy under the fixed scene, so the pool's floor moves too.
  window.addEventListener("scroll", () => {
    measure();
    if (reduce.matches) paint();
    else kick();
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      kick();
    }
  });

  reduce.addEventListener("change", () => {
    measure();
    settle();
  });

  measure();
  settle();
  // The card rises in on load; measure again once it has landed.
  window.setTimeout(() => {
    measure();
    if (reduce.matches) settle();
    else {
      target.x = home.x;
      target.y = home.y;
      kick();
    }
  }, 1600);
})();
