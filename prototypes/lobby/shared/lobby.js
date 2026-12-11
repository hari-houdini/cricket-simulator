/*
  Shared lobby engine for the five lobby prototypes. Nothing is sent anywhere.

  What it does
  - Shows the lobby name, the owner count, the code, the owners (with the admin
    and the current user marked in words) and the ten franchises.
  - A franchise is a radio in a group. Choosing one is a pick, and a pick can
    change. Locking claims it: nobody else can pick or lock it until it is
    unlocked, and its radio is disabled for everyone else.
  - Copy puts the code on the clipboard (with a fallback for older browsers).
    Share opens the phone's share sheet where there is one, and copies the
    invite where there is not.

  Accessibility
  - Two live regions exist from page load: polite for ordinary changes and
    assertive for a lost pick. Nothing takes focus on its own.
  - Radios give arrow-key movement. Every state is written in words as well as
    shown, so colour is never the only signal.
  - Browsers: no optional chaining on calls that old engines lack, no
    structuredClone, no Array.at.

  Markup hooks (see each page):
    [data-lobby-name] [data-count-text] [data-seats] [data-code-visual]
    [data-code-spoken] [data-copy] [data-copy-label] [data-share]
    [data-owners] + <template id="owner-template">
    [data-franchise="id"] > input[type=radio] + [data-franchise-status]
    [data-lock] [data-lock-label] [data-my-status]
    [data-start] [data-start-note] [data-you-name] [data-admin-name]
    [data-you-role] [data-demo="join|steal|view"]
*/
(() => {
  "use strict";

  const FRANCHISES = [
    { id: "csk", name: "Chennai Super Kings", abbr: "CSK" },
    { id: "mi", name: "Mumbai Indians", abbr: "MI" },
    { id: "rcb", name: "Royal Challengers Bengaluru", abbr: "RCB" },
    { id: "kkr", name: "Kolkata Knight Riders", abbr: "KKR" },
    { id: "dc", name: "Delhi Capitals", abbr: "DC" },
    { id: "rr", name: "Rajasthan Royals", abbr: "RR" },
    { id: "srh", name: "Sunrisers Hyderabad", abbr: "SRH" },
    { id: "lsg", name: "Lucknow Super Giants", abbr: "LSG" },
    { id: "gt", name: "Gujarat Titans", abbr: "GT" },
    { id: "pbks", name: "Punjab Kings", abbr: "PBKS" },
  ];
  const byId = {};
  FRANCHISES.forEach((f) => { byId[f.id] = f; });

  const state = {
    name: "Sunday League",
    code: "QX7R2K",
    capacity: 10,
    youId: "ravi",
    owners: [
      { id: "asha", name: "Asha", admin: true, pick: "mi", locked: true },
      { id: "meera", name: "Meera", admin: false, pick: "csk", locked: true },
      { id: "dev", name: "Dev", admin: false, pick: "kkr", locked: false },
      { id: "ravi", name: "Ravi", admin: false, pick: null, locked: false },
    ],
    queue: ["Kabir", "Nisha", "Imran", "Tara", "Zoya", "Neel"],
  };

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.prototype.slice.call((root || document).querySelectorAll(selector));
  const polite = $('[data-live="polite"]');
  const assertive = $('[data-live="assertive"]');

  const ICON_CROWN =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z"/></svg>';
  const ICON_LOCK =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  function announce(message, urgent) {
    const live = urgent ? assertive : polite;
    if (!live) return;
    live.textContent = "";
    window.setTimeout(() => { live.textContent = message; }, 60);
  }

  const you = () => state.owners.filter((o) => o.id === state.youId)[0];
  const admin = () => state.owners.filter((o) => o.admin)[0];
  const holder = (fid) => state.owners.filter((o) => o.locked && o.pick === fid)[0];
  const considering = (fid) => state.owners.filter((o) => !o.locked && o.pick === fid && o.id !== state.youId);
  const lockedCount = () => state.owners.filter((o) => o.locked).length;

  // ------------------------------------------------------------------ render

  function renderHeader() {
    $$("[data-lobby-name]").forEach((el) => { el.textContent = state.name; });
    const n = state.owners.length;
    $$("[data-count-text]").forEach((el) => { el.textContent = n + " of " + state.capacity + " owners joined"; });
    $$("[data-count]").forEach((el) => { el.textContent = String(n); });
    $$("[data-capacity]").forEach((el) => { el.textContent = String(state.capacity); });
    $$("[data-seats]").forEach((seats) => {
      while (seats.children.length < state.capacity) {
        const dot = document.createElement("span");
        dot.style.setProperty("--i", String(seats.children.length));
        seats.appendChild(dot);
      }
      $$("span", seats).forEach((dot, i) => { dot.setAttribute("data-filled", String(i < n)); });
    });
    $$("[data-code-visual]").forEach((el) => { el.textContent = state.code; });
    $$("[data-code-spoken]").forEach((el) => { el.textContent = state.code.split("").join(" "); });
    const me = you();
    const boss = admin();
    $$("[data-you-name]").forEach((el) => { el.textContent = me.name; });
    $$("[data-you-role]").forEach((el) => { el.textContent = me.admin ? "Admin" : "Owner"; });
    $$("[data-admin-name]").forEach((el) => { el.textContent = boss.name + (boss.id === me.id ? " (you)" : ""); });
  }

  function renderOwners() {
    const list = $("[data-owners]");
    const template = $("#owner-template");
    if (!list || !template) return;
    const present = {};
    $$("[data-owner-id]", list).forEach((li) => { present[li.getAttribute("data-owner-id")] = li; });

    state.owners.forEach((owner, index) => {
      let li = present[owner.id];
      if (!li) {
        li = template.content.firstElementChild.cloneNode(true);
        li.setAttribute("data-owner-id", owner.id);
        li.setAttribute("data-new", "true");
        $("[data-owner-name]", li).textContent = owner.name;
        const avatar = $(".avatar", li);
        if (avatar) avatar.textContent = owner.name.charAt(0);
        window.setTimeout(() => li.removeAttribute("data-new"), 1400);
      } else {
        delete present[owner.id];
      }
      if (list.children[index] !== li) list.insertBefore(li, list.children[index] || null);

      li.setAttribute("data-you", String(owner.id === state.youId));
      li.setAttribute("data-admin", String(Boolean(owner.admin)));
      li.setAttribute("data-lock-state", owner.pick ? (owner.locked ? "locked" : "picked") : "none");
      li.style.setProperty("--i", String(index));

      const badges = $("[data-owner-badges]", li);
      if (badges) {
        badges.innerHTML =
          (owner.admin ? '<span class="badge badge-admin">' + ICON_CROWN + "Admin</span>" : "") +
          (owner.id === state.youId ? '<span class="badge badge-you">You</span>' : "");
      }
      const text = $("[data-owner-franchise]", li);
      if (text) {
        if (!owner.pick) text.textContent = "No franchise yet";
        else if (owner.locked) text.innerHTML = ICON_LOCK + "<span>Locked " + byId[owner.pick].abbr + "</span>";
        else text.textContent = "Choosing " + byId[owner.pick].abbr;
      }
    });
    Object.keys(present).forEach((id) => present[id].remove());
  }

  function renderFranchises() {
    const me = you();
    $$("[data-franchise]").forEach((el) => {
      const id = el.getAttribute("data-franchise");
      const h = holder(id);
      let tone;
      let status;
      if (h && h.id === me.id) { tone = "mine-locked"; status = "Locked by you"; }
      else if (h) { tone = "taken"; status = "Locked by " + h.name; }
      else if (me.pick === id) { tone = "mine-picked"; status = "Your pick"; }
      else {
        const others = considering(id);
        tone = others.length ? "considered" : "open";
        status = others.length ? others[0].name + " is considering" : "Open";
      }
      el.setAttribute("data-state", tone);
      const label = $("[data-franchise-status]", el);
      if (label) label.textContent = status;
      const input = $("input", el);
      if (input) {
        input.checked = me.pick === id;
        input.disabled = tone === "taken" || me.locked;
      }
    });

    const lock = $("[data-lock]");
    const lockLabel = $("[data-lock-label]");
    const status = $("[data-my-status]");
    if (lock && lockLabel) {
      if (!me.pick) {
        lockLabel.textContent = "Pick a franchise";
        lock.setAttribute("aria-disabled", "true");
        lock.setAttribute("data-locked", "false");
      } else {
        const f = byId[me.pick];
        lockLabel.textContent = (me.locked ? "Unlock " : "Lock ") + f.abbr;
        lock.removeAttribute("aria-disabled");
        lock.setAttribute("data-locked", String(me.locked));
      }
    }
    $$("[data-my-status]").forEach((el) => {
      if (!me.pick) el.textContent = "You haven’t chosen a franchise yet.";
      else if (!me.locked) el.textContent = "Your pick: " + byId[me.pick].name + ". Lock it so nobody else can take it.";
      else el.textContent = byId[me.pick].name + " is locked. Nobody else can pick it.";
    });
    $$("[data-my-franchise]").forEach((el) => {
      el.textContent = me.pick ? byId[me.pick].name : "No franchise yet";
    });
    if (status) status.setAttribute("data-locked", String(Boolean(me.locked)));
  }

  function renderStart() {
    const start = $("[data-start]");
    const note = $("[data-start-note]");
    if (!start) return;
    const me = you();
    const boss = admin();
    const locked = lockedCount();
    let enabled = false;
    let text;
    if (!me.admin) text = "Only " + boss.name + ", the admin, can start the auction.";
    else if (locked < 2) text = "At least 2 owners must lock a franchise. " + locked + " locked so far.";
    else { enabled = true; text = locked + " franchises are locked. The rest get system squads."; }
    if (enabled) start.removeAttribute("aria-disabled");
    else start.setAttribute("aria-disabled", "true");
    if (note) note.textContent = text;
  }

  function render() {
    renderHeader();
    renderOwners();
    renderFranchises();
    renderStart();
  }

  // ----------------------------------------------------------------- actions

  function pick(id) {
    const me = you();
    if (me.locked) return;
    me.pick = id;
    announce("You picked " + byId[id].name + ". Lock it so nobody else can take it.");
    render();
  }

  function toggleLock() {
    const me = you();
    if (!me.pick) { announce("Pick a franchise first."); return; }
    if (me.locked) {
      me.locked = false;
      announce("Unlocked " + byId[me.pick].name + ". Others can pick it again.");
    } else {
      const h = holder(me.pick);
      if (h && h.id !== me.id) {
        const lost = byId[me.pick].name;
        me.pick = null;
        announce(lost + " was just locked by " + h.name + ". Choose another franchise.", true);
      } else {
        me.locked = true;
        announce("Locked " + byId[me.pick].name + ". Nobody else can pick it now.");
      }
    }
    render();
  }

  function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  let copiedTimer = 0;
  function flashCopied(button, label) {
    window.clearTimeout(copiedTimer);
    button.setAttribute("data-copied", "true");
    const text = $("[data-copy-label]", button);
    if (text) text.textContent = label;
    copiedTimer = window.setTimeout(() => {
      button.setAttribute("data-copied", "false");
      if (text) text.textContent = "Copy code";
    }, 2200);
  }

  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", () => {
      writeClipboard(state.code).then((ok) => {
        if (ok) { flashCopied(button, "Copied"); announce("Code " + state.code.split("").join(" ") + " copied."); }
        else announce("Copy didn’t work here. The code is " + state.code.split("").join(" ") + ".");
      });
    });
  });

  const inviteText = () => "Join “" + state.name + "” on IPL Cricket Simulator with code " + state.code + ".";
  $$("[data-share]").forEach((button) => {
    button.addEventListener("click", () => {
      if (navigator.share) {
        navigator
          .share({ title: state.name, text: inviteText(), url: window.location.href })
          .then(() => announce("Invite shared."), () => {});
        return;
      }
      writeClipboard(inviteText() + " " + window.location.href).then((ok) => {
        announce(ok ? "Sharing isn’t available here, so the invite was copied instead." : "Sharing isn’t available here.");
      });
    });
  });

  $$("[data-franchise] input").forEach((input) => {
    input.addEventListener("change", () => pick(input.value));
  });

  $$("[data-lock]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true" && !you().pick) { announce("Pick a franchise first."); return; }
      toggleLock();
    });
  });

  $$("[data-start]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      announce("Prototype: the auction would start now.");
    });
  });

  // Demo controls: stand in for other owners acting in real time.
  $$("[data-demo]").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.getAttribute("data-demo");
      if (kind === "join") {
        if (state.owners.length >= state.capacity) { announce("The lobby is full."); return; }
        const name = state.queue.shift();
        if (!name) { announce("No more demo owners."); return; }
        state.owners.push({ id: name.toLowerCase(), name, admin: false, pick: null, locked: false });
        announce(name + " joined. " + state.owners.length + " of " + state.capacity + " owners.");
        render();
      } else if (kind === "steal") {
        const me = you();
        const others = state.owners.filter((o) => o.id !== me.id && !o.locked);
        if (!others.length) { announce("Every other owner has already locked a franchise."); return; }
        const taker = others[0];
        let target = me.pick && !me.locked && !holder(me.pick) ? me.pick : null;
        if (!target) {
          const open = FRANCHISES.filter((f) => !holder(f.id) && f.id !== me.pick);
          if (!open.length) { announce("No open franchises are left."); return; }
          target = open[0].id;
        }
        taker.pick = target;
        taker.locked = true;
        if (me.pick === target) {
          me.pick = null;
          announce(byId[target].name + " was just locked by " + taker.name + ". Choose another franchise.", true);
        } else {
          announce(taker.name + " locked " + byId[target].name + ".");
        }
        render();
      } else if (kind === "view") {
        const boss = admin();
        state.youId = state.youId === boss.id ? "ravi" : boss.id;
        const me = you();
        announce("Now viewing as " + me.name + ", " + (me.admin ? "the admin" : "an owner") + ".");
        render();
      }
    });
  });

  render();
})();
