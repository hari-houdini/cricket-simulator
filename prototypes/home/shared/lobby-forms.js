/*
  Shared behaviour for the five home-page prototypes.

  - A tablist switches between the Create and Join forms; only one form is
    visible. Arrow keys, Home and End move between tabs (automatic activation).
  - Inline "Join a lobby" / "Create a lobby" buttons switch and move focus
    to the first field of the form that opens.
  - The leaving panel is made inert at once and hidden after the variation's
    --leave-ms, so its exit animation can play. Under reduced motion it hides
    immediately.
  - Submitting validates, then simulates the request. Nothing is sent anywhere.
    Join with code 000000 to see the server-error state.

  State lives on <body>: data-mode="create|join" and data-phase="|loading|success|error".
*/
(() => {
  "use strict";

  const root = document.querySelector("[data-lobby]");
  if (!root) return;

  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
  const status = root.querySelector("[data-status]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let leaveTimer = 0;

  const leaveMs = () => {
    if (reduce.matches) return 0;
    const value = Number.parseFloat(getComputedStyle(root).getPropertyValue("--leave-ms"));
    return Number.isFinite(value) ? value : 0;
  };

  const announce = (message) => {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(() => {
      status.textContent = message;
    }, 60);
  };

  const panelFor = (mode) => panels.find((panel) => panel.dataset.mode === mode);

  const focusFirstField = (mode) => {
    panelFor(mode)?.querySelector("input")?.focus();
  };

  function select(mode, options = {}) {
    if (root.dataset.mode === mode) {
      if (options.focusField) focusFirstField(mode);
      return;
    }
    window.clearTimeout(leaveTimer);
    root.dataset.mode = mode;
    root.dataset.phase = "";
    if (status) status.textContent = "";

    for (const tab of tabs) {
      const on = tab.dataset.mode === mode;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    }

    for (const panel of panels) {
      if (panel.dataset.mode === mode) {
        panel.hidden = false;
        panel.inert = false;
        panel.dataset.state = "active";
      } else if (!panel.hidden) {
        panel.inert = true;
        panel.dataset.state = "leaving";
      }
    }

    const finish = () => {
      for (const panel of panels) {
        if (panel.dataset.mode !== mode) {
          panel.hidden = true;
          panel.inert = false;
          panel.dataset.state = "idle";
        }
      }
    };
    const ms = leaveMs();
    if (ms > 0) leaveTimer = window.setTimeout(finish, ms);
    else finish();

    if (options.focusTab) tabs.find((tab) => tab.dataset.mode === mode)?.focus();
    if (options.focusField) focusFirstField(mode);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab.dataset.mode));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        select(next.dataset.mode, { focusTab: true });
      }
    });
  });

  root.querySelectorAll("[data-switch-to]").forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.switchTo, { focusField: true }));
  });

  // Validation ---------------------------------------------------------------

  const rules = {
    lobbyName(value) {
      if (!value) return "Enter a name for the lobby.";
      if (value.length < 3) return "Use at least 3 characters for the lobby name.";
      return "";
    },
    displayName(value) {
      if (!value) return "Enter your name.";
      if (value.length < 2) return "Use at least 2 characters for your name.";
      return "";
    },
    code(value) {
      if (!value) return "Enter the lobby code.";
      if (!/^[A-Z0-9]{6}$/.test(value)) return "A lobby code is 6 letters or numbers. Check it with the owner who created the lobby.";
      return "";
    },
  };

  const validate = (input) => rules[input.name]?.(input.value) ?? "";

  const setError = (input, message) => {
    const error = document.getElementById(`${input.id}-error`);
    if (error) error.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    input.closest(".field")?.toggleAttribute("data-invalid", Boolean(message));
  };

  const makeCode = () => {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  };

  function simulate(form) {
    const mode = form.dataset.form;
    const button = form.querySelector('[type="submit"]');
    const label = button.querySelector("[data-label]") ?? button;
    const idleLabel = label.textContent;
    const data = new FormData(form);

    form.dataset.busy = "true";
    button.setAttribute("aria-disabled", "true");
    label.textContent = mode === "create" ? "Creating lobby…" : "Joining lobby…";
    root.dataset.phase = "loading";
    announce(label.textContent);

    window.setTimeout(() => {
      form.dataset.busy = "false";
      button.removeAttribute("aria-disabled");
      label.textContent = idleLabel;

      if (mode === "join" && data.get("code") === "000000") {
        const code = form.querySelector('[name="code"]');
        setError(code, "No lobby uses code 000000. Check the code with the owner who created the lobby.");
        root.dataset.phase = "error";
        announce("");
        code.focus();
        return;
      }

      root.dataset.phase = "success";
      const name = String(data.get("displayName"));
      announce(
        mode === "create"
          ? `Lobby “${data.get("lobbyName")}” is ready, ${name}. Share code ${makeCode()} with your friends. (Prototype: nothing was saved.)`
          : `Welcome, ${name}. You joined lobby ${data.get("code")}. (Prototype: nothing was saved.)`,
      );
    }, reduce.matches ? 700 : 2000);
  }

  root.querySelectorAll("form[data-form]").forEach((form) => {
    form.addEventListener("input", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      if (input.name === "code") {
        const cleaned = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
        if (cleaned !== input.value) input.value = cleaned;
      }
      if (input.getAttribute("aria-invalid") === "true") setError(input, validate(input));
      if (root.dataset.phase === "error" || root.dataset.phase === "success") root.dataset.phase = "";
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (form.dataset.busy === "true") return;
      let firstInvalid = null;
      for (const input of form.querySelectorAll("input[name]")) {
        if (input.name !== "code") input.value = input.value.replace(/\s+/g, " ").trim();
        const message = validate(input);
        setError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      }
      if (firstInvalid) {
        root.dataset.phase = "error";
        firstInvalid.focus();
        return;
      }
      simulate(form);
    });
  });

  // Optional six-cell code display (variation 4). The real input sits on top,
  // transparent; the cells mirror it for sighted users only.
  root.querySelectorAll("[data-code-cells]").forEach((wrap) => {
    const input = wrap.querySelector("input");
    const cells = Array.from(wrap.querySelectorAll("[data-cell]"));
    const paint = () => {
      const value = input.value;
      const focused = document.activeElement === input;
      cells.forEach((cell, index) => {
        cell.textContent = value[index] ?? "";
        cell.toggleAttribute("data-current", focused && index === Math.min(value.length, cells.length - 1));
      });
    };
    for (const type of ["input", "focus", "blur"]) input.addEventListener(type, paint);
    paint();
  });
})();
