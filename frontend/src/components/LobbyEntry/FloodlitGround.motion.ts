import { type RefObject, useEffect } from "react";

/** How far a beam may swing from straight down, in degrees. */
const AIM_LIMIT = 75;

/** How much of the remaining distance the target point closes each frame. */
const POINT_EASE = 0.075;

/** How much of the remaining angle the first beam closes each frame. Each further beam is a little quicker. */
const BEAM_EASE = 0.1;

/** The extra ease each further beam gets, so the beams cross rather than move in step. */
const BEAM_EASE_STEP = 0.025;

/** After this long without input, the beams ease back to the card. */
const IDLE_MS = 4500;

/** The card rises in on load; the layout is measured again once it has landed. */
const SETTLE_MS = 1600;

/**
 * Points the floodlight beams in `scene` at whatever the visitor is doing: a
 * fine pointer moving, a tap or click, or keyboard and screen-reader focus
 * landing on a control. After a quiet spell the beams ease back to `home`.
 *
 * The scene marks each light with `data-rig` and the light pool with
 * `data-pool`. The hook writes the angle to each rig's `--aim` property and
 * moves the pool with a transform. Copy over the scene marks itself with
 * `data-pool-floor`, and the pool never rises above it, so light never sits
 * under text.
 *
 * Layout is read on load, resize and scroll, never inside the animation frame.
 * The loop stops once the beams settle and pauses while the tab is hidden.
 * Under reduced motion the beams aim at `home` once and stay still.
 *
 * @param scene - The scene that holds the rigs and the pool.
 * @param home - Where the beams rest: the lobby card.
 */
export function useFollowingFloodlights(
  scene: RefObject<HTMLElement | null>,
  home: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const root = scene.current;
    if (!root) return;

    const rigs = Array.from(root.querySelectorAll<HTMLElement>("[data-rig]"));
    const pool = root.querySelector<HTMLElement>("[data-pool]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const point = { ...target };
    const rest = { ...target };
    const angles = rigs.map(() => 0);
    let origins: { x: number; y: number }[] = [];
    let floorY = 0;
    let poolHalf = 0;
    let frame = 0;
    let lastInput = performance.now();
    let resting = false;

    const clamp = (value: number, min: number, max: number) =>
      Math.min(max, Math.max(min, value));

    const measure = () => {
      origins = rigs.map((rig) => {
        const box = rig.getBoundingClientRect();
        return { x: box.left, y: box.top };
      });
      const card = home.current?.getBoundingClientRect();
      if (card) {
        rest.x = card.left + card.width / 2;
        rest.y = clamp(
          card.top + card.height * 0.35,
          0,
          window.innerHeight * 0.6,
        );
      }
      poolHalf = pool ? pool.offsetHeight / 2 : 0;
      floorY = 0;
      for (const copy of document.querySelectorAll("[data-pool-floor]")) {
        const box = copy.getBoundingClientRect();
        if (!card || box.top < card.top) floorY = Math.max(floorY, box.bottom);
      }
    };

    const aim = (index: number, at: { x: number; y: number }) => {
      const origin = origins[index];
      if (!origin) return 0;
      const degrees =
        Math.atan2(-(at.x - origin.x), at.y - origin.y) * (180 / Math.PI);
      return clamp(degrees, -AIM_LIMIT, AIM_LIMIT);
    };

    const paint = () => {
      rigs.forEach((rig, index) => {
        rig.style.setProperty("--aim", (angles[index] ?? 0).toFixed(2));
      });
      if (pool) {
        const y = Math.max(point.y, floorY + poolHalf);
        pool.style.transform = `translate3d(${point.x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    };

    const settle = () => {
      point.x = target.x = rest.x;
      point.y = target.y = rest.y;
      rigs.forEach((_, index) => {
        angles[index] = aim(index, point);
      });
      paint();
    };

    const step = () => {
      point.x += (target.x - point.x) * POINT_EASE;
      point.y += (target.y - point.y) * POINT_EASE;
      let moving =
        Math.abs(target.x - point.x) + Math.abs(target.y - point.y) > 0.5;
      rigs.forEach((_, index) => {
        const goal = aim(index, point);
        const current = angles[index] ?? 0;
        angles[index] =
          current + (goal - current) * (BEAM_EASE + index * BEAM_EASE_STEP);
        if (Math.abs(goal - (angles[index] ?? 0)) > 0.05) moving = true;
      });
      paint();
      frame = moving ? requestAnimationFrame(step) : 0;
    };

    const kick = () => {
      if (reduce.matches || document.hidden) return;
      if (!frame) frame = requestAnimationFrame(step);
    };

    const follow = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      lastInput = performance.now();
      resting = false;
      kick();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (finePointer.matches && event.pointerType !== "touch") {
        follow(event.clientX, event.clientY);
      }
    };
    const onPointerDown = (event: PointerEvent) =>
      follow(event.clientX, event.clientY);
    const onFocusIn = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || el === document.body) return;
      const box = el.getBoundingClientRect();
      if (box.width === 0 && box.height === 0) return;
      follow(box.left + box.width / 2, box.top + box.height / 2);
    };
    const onLeave = () => follow(rest.x, rest.y);
    const onResize = () => {
      measure();
      if (reduce.matches) settle();
      else kick();
    };
    // Scrolling moves the copy under the fixed scene, so the pool's floor moves too.
    const onScroll = () => {
      measure();
      if (reduce.matches) paint();
      else kick();
    };
    const onVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        kick();
      }
    };
    const onReduceChange = () => {
      measure();
      settle();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onReduceChange);

    // After a quiet spell, ease back to the card.
    const idle = window.setInterval(() => {
      if (resting || performance.now() - lastInput < IDLE_MS) return;
      resting = true;
      target.x = rest.x;
      target.y = rest.y;
      kick();
    }, 1000);

    const landed = window.setTimeout(() => {
      measure();
      if (reduce.matches) {
        settle();
      } else {
        target.x = rest.x;
        target.y = rest.y;
        kick();
      }
    }, SETTLE_MS);

    measure();
    settle();

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(idle);
      window.clearTimeout(landed);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduceChange);
    };
  }, [scene, home]);
}
